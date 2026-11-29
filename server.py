#!/usr/bin/env python3
"""GoPlan server: the website plus its SQLite database, through a small JSON API. Python 3 standard library only.

    python server.py                                # http://127.0.0.1:8420/
    python server.py --host 0.0.0.0 --port 8420     # reachable from other machines
    python server.py --db data/goplan.db            # where the database file lives (created if missing)

The first start creates the database from data/schema.sql and data/seed.sql. Delete the .db file to start over.

API (JSON; the session is an HttpOnly cookie set at sign-in):
    GET  /api/catalog.js          catalogs, minors, exchange partners, accounts, and the signed-in user's plans,
                                  as a script that defines window.GP_DB (db.js puts it where the app expects it)
    POST /api/login   {email}     sign in (test accounts: no password)        POST /api/logout
    PUT  /api/me      {major, minor}             a student changes major or minor
    PUT  /api/plan    {major, state}             a student's plan is saved (also as rows in plan_courses/plan_terms)
    POST /api/plan/reset {major}                 back to the seeded record
    GET  /api/university?major=all|BSCSC...&a=F27&b=S28
                                  course demand and semester-away rates counted from every student's plan:
                                  faculty and admin only (403 for students)
"""
import argparse
import json
import os
import secrets
import sqlite3
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
PLAN_KEYS = ("done", "inprog", "plan", "slots", "track", "off", "away", "host", "inters", "accountId")
AWAY_KINDS = ("intern", "bilateral", "isep", "pel")
COOKIE = "gp_session"
MAX_BODY = 512 * 1024
HIDDEN = ("data", "tools")            # never served as files
HIDDEN_EXT = (".py", ".db", ".sql", ".db-wal", ".db-shm", ".tmp")


# ---------- database ----------
def connect(path):
    conn = sqlite3.connect(path, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def create_db(path):
    """Build the database from data/schema.sql + data/seed.sql (atomically: a half-built file never replaces nothing)."""
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    tmp = path + ".tmp"
    if os.path.exists(tmp):
        os.remove(tmp)
    conn = connect(tmp)
    with open(os.path.join(ROOT, "data", "schema.sql"), encoding="utf-8") as f:
        conn.executescript(f.read())
    with open(os.path.join(ROOT, "data", "seed.sql"), encoding="utf-8") as f:
        conn.executescript(f.read())
    for email, program, state in conn.execute("SELECT email, program_id, state FROM plans").fetchall():
        index_plan(conn, email, program, json.loads(state))
    conn.commit()
    conn.close()
    os.replace(tmp, path)


def current_term(conn):
    row = conn.execute("SELECT id FROM terms WHERE is_current = 1").fetchone()
    return row[0] if row else None


def index_plan(conn, email, program, state):
    """Keep plan_courses and plan_terms (the plan as rows) in step with plans.state."""
    terms = {r[0] for r in conn.execute("SELECT id FROM terms")}
    cur = current_term(conn)
    conn.execute("DELETE FROM plan_courses WHERE email = ? AND program_id = ?", (email, program))
    conn.execute("DELETE FROM plan_terms WHERE email = ? AND program_id = ?", (email, program))
    rows = {}
    for code, term in (state.get("done") or {}).items():
        rows[code] = (term if term in terms else None, "done")
    for code in state.get("inprog") or []:
        rows.setdefault(code, (cur, "now"))
    for term, codes in (state.get("plan") or {}).items():
        if term in terms:
            for code in codes or []:
                rows.setdefault(code, (term, "planned"))
    conn.executemany("INSERT INTO plan_courses (email, program_id, code, term, status) VALUES (?, ?, ?, ?, ?)",
                     [(email, program, code, term, status) for code, (term, status) in rows.items()])
    away, host = state.get("away") or {}, state.get("host") or {}
    conn.executemany("INSERT OR REPLACE INTO plan_terms (email, program_id, term, kind, partner_id) VALUES (?, ?, ?, ?, ?)",
                     [(email, program, t, away.get(t) if away.get(t) in AWAY_KINDS else "off", host.get(t))
                      for t in (state.get("off") or []) if t in terms])


def staff_name(email, name):
    """"h.chakiri@aui.ma" -> "H. Chakiri"; "ah.mohammed@aui.ma" -> "A.H. Mohammed" (unless the staff row has a name)."""
    if name:
        return name
    local = email.split("@")[0]
    if "." not in local:
        return local.capitalize()
    ini, fam = local.split(".", 1)
    return ".".join(ini.upper()) + ". " + fam.capitalize()


def user(conn, email):
    email = (email or "").strip().lower()
    row = conn.execute("SELECT email, name, role FROM staff WHERE email = ?", (email,)).fetchone()
    if row:
        return {"email": row["email"], "name": staff_name(row["email"], row["name"]), "role": row["role"]}
    row = conn.execute("SELECT email, name, program_id, minor_id, year, created_at FROM students WHERE email = ?", (email,)).fetchone()
    if row:
        return {"email": row["email"], "name": row["name"], "role": "student", "major": row["program_id"],
                "minor": row["minor_id"], "year": row["year"], "created": row["created_at"]}
    return None


def loads(text, default=None):
    return json.loads(text) if text else default


def catalog(conn, me):
    """Everything the app reads at start, in the shapes its JavaScript uses (data.js, programs/*.js, minors.js, exchange.js...)."""
    out = {"source": "sqlite", "programs": {}, "majors": [], "terms": [], "minors": [], "exchange": {"programs": {}},
           "students": [], "staff": [], "me": me, "plans": {}}
    for p in conn.execute("SELECT * FROM programs ORDER BY position"):
        pid = p["id"]
        req, labels = {}, {}
        for r in conn.execute("SELECT * FROM requirements WHERE program_id = ? ORDER BY position", (pid,)):
            req[r["category"]] = r["sch"]
            if r["label_en"]:
                labels[r["category"]] = {"en": r["label_en"], "fr": r["label_fr"] or r["label_en"], "ar": r["label_ar"] or r["label_en"]}
        courses = []
        for c in conn.execute("SELECT * FROM courses WHERE program_id = ? ORDER BY position", (pid,)):
            course = {"code": c["code"], "title": c["title"], "cr": c["credits"], "cat": c["category"]}
            if c["offered"]:
                course["offered"] = c["offered"]
            if c["placeholder"]:
                course["placeholder"] = True
            for key in ("req", "coreq", "rules"):
                if c[key]:
                    course[key] = json.loads(c[key])
            courses.append(course)
        out["programs"][pid] = {
            "programLabel": {"en": p["label_en"], "fr": p["label_fr"] or p["label_en"], "ar": p["label_ar"] or p["label_en"]} if p["label_en"] else None,
            "catalog": p["catalog"], "maxClass": p["max_class"], "minClass": p["min_class"], "juniorSCH": p["junior_sch"],
            "requirements": req, "catLabels": labels, "courses": courses,
            "aliases": {a["old_code"]: a["code"] for a in conn.execute("SELECT * FROM aliases WHERE program_id = ?", (pid,))}}
        out["majors"].append({"id": pid, "short": p["short"], "degree": p["degree"],
                              "name": {"en": p["name_en"], "fr": p["name_fr"] or p["name_en"], "ar": p["name_ar"] or p["name_en"]}})
    for t in conn.execute("SELECT * FROM terms ORDER BY position"):
        term = {"id": t["id"], "season": t["season"], "year": t["year"]}
        if t["part"]:
            term["part"] = t["part"]
        if t["is_current"]:
            term["current"] = True
        out["terms"].append(term)
    for m in conn.execute("SELECT * FROM minors ORDER BY position"):
        out["minors"].append({
            "id": m["id"], "sch": m["sch"], "school": m["school"],
            "name": {"en": m["name_en"], "fr": m["name_fr"] or m["name_en"], "ar": m["name_ar"] or m["name_en"]},
            "notFor": [r["program_id"] for r in conn.execute("SELECT program_id FROM minor_exclusions WHERE minor_id = ?", (m["id"],))],
            "courses": [dict({"code": c["code"], "title": c["title"], "cr": c["credits"]}, **({"req": json.loads(c["req"])} if c["req"] else {}))
                        for c in conn.execute("SELECT * FROM minor_courses WHERE minor_id = ? ORDER BY position", (m["id"],))]})
    for x in conn.execute("SELECT * FROM exchange_partners ORDER BY position"):
        out["exchange"]["programs"].setdefault(x["program"], []).append({
            "id": x["id"], "name": x["name"], "city": x["city"], "country": x["country"], "lang": x["lang"],
            "courses": [{"code": a["code"], "host": a["host_course"]}
                        for a in conn.execute("SELECT * FROM approved_courses WHERE partner_id = ? ORDER BY position", (x["id"],))]})
    out["students"] = [{"email": s["email"], "name": s["name"], "major": s["program_id"], "minor": s["minor_id"], "year": s["year"], "listed": s["listed"]}
                       for s in conn.execute("SELECT * FROM students ORDER BY listed DESC, email")]
    out["staff"] = [{"email": s["email"], "role": s["role"], "name": staff_name(s["email"], s["name"])}
                    for s in conn.execute("SELECT * FROM staff ORDER BY role DESC, email")]
    if me and me["role"] == "student":
        out["plans"] = {r["program_id"]: json.loads(r["state"])
                        for r in conn.execute("SELECT program_id, state FROM plans WHERE email = ?", (me["email"],))}
    out["counts"] = {k: conn.execute(f"SELECT COUNT(*) FROM {k}").fetchone()[0]
                     for k in ("students", "courses", "plans", "plan_courses", "exchange_partners")}
    return out


def university(conn, major, a, b):
    """Course demand in terms a and b, and the share of students away, counted from every student's saved plan."""
    where, args = ("", []) if major == "all" else (" AND s.program_id = ?", [major])
    students = conn.execute("SELECT COUNT(*) FROM students s WHERE 1 = 1" + where, args).fetchone()[0]
    demand = conn.execute(f"""
        SELECT pc.code AS code, MIN(c.title) AS title,
               SUM(pc.term = ?) AS a, SUM(pc.term = ?) AS b
        FROM plan_courses pc
        JOIN students s ON s.email = pc.email AND s.program_id = pc.program_id
        LEFT JOIN courses c ON c.program_id = pc.program_id AND c.code = pc.code
        WHERE pc.status = 'planned' AND pc.term IN (?, ?) {where}
        GROUP BY pc.code""", [a, b, a, b] + args).fetchall()
    away = {a: {}, b: {}}
    for r in conn.execute(f"""
        SELECT pt.term AS term, pt.kind AS kind, COUNT(*) AS n
        FROM plan_terms pt JOIN students s ON s.email = pt.email AND s.program_id = pt.program_id
        WHERE pt.term IN (?, ?) {where} GROUP BY pt.term, pt.kind""", [a, b] + args):
        away[r["term"]][r["kind"]] = r["n"]
    min_class = conn.execute("SELECT MIN(min_class) FROM programs").fetchone()[0] or 15
    return {"major": major, "a": a, "b": b, "students": students, "minClass": min_class,
            "demand": [{"code": r["code"], "title": r["title"] or r["code"], "a": r["a"] or 0, "b": r["b"] or 0} for r in demand],
            "away": away}


def clean_state(state):
    """Only the planner's own keys, with the expected types (the rest of the browser state stays in the browser)."""
    if not isinstance(state, dict):
        raise ValueError("state")
    out = {k: state[k] for k in PLAN_KEYS if k in state}
    types = {"done": dict, "inprog": list, "plan": dict, "slots": dict, "off": list, "away": dict, "host": dict, "inters": list}
    for k, t in types.items():
        if k in out and not isinstance(out[k], t):
            raise ValueError(k)
    return out


# ---------- HTTP ----------
class Handler(SimpleHTTPRequestHandler):
    server_version = "GoPlan"
    db_path = None

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    # Static files: never the database, the server or hidden files
    def send_head(self):
        path = urllib.parse.urlsplit(self.path).path
        parts = [p for p in urllib.parse.unquote(path).split("/") if p]
        if parts and (parts[0] in HIDDEN or any(p.startswith(".") for p in parts) or parts[-1].lower().endswith(HIDDEN_EXT)):
            self.send_error(404)
            return None
        return super().send_head()

    def reply(self, status, body, ctype="application/json; charset=utf-8", cookie=None):
        data = body if isinstance(body, bytes) else (body if isinstance(body, str) else json.dumps(body, ensure_ascii=False)).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        if cookie is not None:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(data)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise ValueError("too large")
        return json.loads(self.rfile.read(n) or b"{}") if n else {}

    def session(self, conn):
        raw = self.headers.get("Cookie") or ""
        for part in raw.split(";"):
            k, _, v = part.strip().partition("=")
            if k == COOKIE and v:
                row = conn.execute("SELECT email FROM sessions WHERE token = ?", (v,)).fetchone()
                return (v, user(conn, row["email"])) if row else (None, None)
        return None, None

    def api(self, method):
        path = urllib.parse.urlsplit(self.path)
        q = dict(urllib.parse.parse_qsl(path.query))
        conn = connect(self.db_path)
        try:
            token, me = self.session(conn)
            if method == "GET" and path.path.endswith("/api/catalog.js"):
                return self.reply(200, "window.GP_DB = " + json.dumps(catalog(conn, me), ensure_ascii=False, separators=(",", ":")) + ";\n",
                                  "text/javascript; charset=utf-8")
            if method == "POST" and path.path.endswith("/api/login"):
                u = user(conn, self.body().get("email"))
                if not u:
                    return self.reply(404, {"error": "unknown"})
                tok = secrets.token_urlsafe(24)
                conn.execute("INSERT INTO sessions (token, email) VALUES (?, ?)", (tok, u["email"]))
                conn.commit()
                return self.reply(200, {"me": u}, cookie=f"{COOKIE}={tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000")
            if method == "POST" and path.path.endswith("/api/logout"):
                if token:
                    conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                    conn.commit()
                return self.reply(200, {"ok": True}, cookie=f"{COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0")
            if not me:
                return self.reply(401, {"error": "signin"})
            if method == "GET" and path.path.endswith("/api/university"):
                if me["role"] not in ("faculty", "admin"):
                    return self.reply(403, {"error": "faculty only"})
                major = q.get("major", "all")
                if major != "all" and not conn.execute("SELECT 1 FROM programs WHERE id = ?", (major,)).fetchone():
                    return self.reply(400, {"error": "major"})
                return self.reply(200, university(conn, major, q.get("a", "F27"), q.get("b", "S28")))
            if me["role"] != "student":
                return self.reply(403, {"error": "students only"})
            data = self.body() if method in ("PUT", "POST") else {}
            if method == "PUT" and path.path.endswith("/api/plan"):
                major = data.get("major")
                if not conn.execute("SELECT 1 FROM programs WHERE id = ?", (major,)).fetchone():
                    return self.reply(400, {"error": "major"})
                state = clean_state(data.get("state"))
                conn.execute("INSERT INTO plans (email, program_id, state, updated_at) VALUES (?, ?, ?, datetime('now')) "
                             "ON CONFLICT (email, program_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at",
                             (me["email"], major, json.dumps(state, ensure_ascii=False)))
                index_plan(conn, me["email"], major, state)
                conn.commit()
                return self.reply(200, {"ok": True})
            if method == "POST" and path.path.endswith("/api/plan/reset"):
                row = conn.execute("SELECT state FROM seed_plans WHERE email = ? AND program_id = ?", (me["email"], data.get("major"))).fetchone()
                if not row:
                    return self.reply(404, {"error": "no seed"})
                state = json.loads(row["state"])
                conn.execute("INSERT INTO plans (email, program_id, state, updated_at) VALUES (?, ?, ?, datetime('now')) "
                             "ON CONFLICT (email, program_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at",
                             (me["email"], data.get("major"), row["state"]))
                index_plan(conn, me["email"], data.get("major"), state)
                conn.commit()
                return self.reply(200, {"state": state})
            if method == "PUT" and path.path.endswith("/api/me"):
                major, minor = data.get("major"), data.get("minor")
                if not conn.execute("SELECT 1 FROM programs WHERE id = ?", (major,)).fetchone():
                    return self.reply(400, {"error": "major"})
                if minor is not None and (not conn.execute("SELECT 1 FROM minors WHERE id = ?", (minor,)).fetchone()
                                          or conn.execute("SELECT 1 FROM minor_exclusions WHERE minor_id = ? AND program_id = ?", (minor, major)).fetchone()):
                    return self.reply(400, {"error": "minor"})
                conn.execute("UPDATE students SET program_id = ?, minor_id = ? WHERE email = ?", (major, minor, me["email"]))
                conn.commit()
                return self.reply(200, {"me": user(conn, me["email"])})
            return self.reply(404, {"error": "not found"})
        except (ValueError, json.JSONDecodeError) as e:
            return self.reply(400, {"error": str(e)})
        finally:
            conn.close()

    def do_GET(self):
        if "/api/" in urllib.parse.urlsplit(self.path).path:
            return self.api("GET")
        return super().do_GET()

    def do_HEAD(self):
        if "/api/" in urllib.parse.urlsplit(self.path).path:
            return self.send_error(405)
        return super().do_HEAD()

    def do_POST(self):
        return self.api("POST") if "/api/" in self.path else self.send_error(405)

    def do_PUT(self):
        return self.api("PUT") if "/api/" in self.path else self.send_error(405)


def main():
    ap = argparse.ArgumentParser(description="GoPlan website + database")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8420)
    ap.add_argument("--db", default=os.path.join(ROOT, "data", "goplan.db"))
    args = ap.parse_args()
    if not os.path.exists(args.db):
        print("Creating the database", args.db)
        create_db(args.db)
    with connect(args.db) as conn:
        conn.execute("PRAGMA journal_mode = WAL")
        counts = {k: conn.execute(f"SELECT COUNT(*) FROM {k}").fetchone()[0] for k in ("students", "staff", "courses", "plans", "plan_courses")}
    Handler.db_path = args.db
    print(f"GoPlan is running at http://{args.host}:{args.port}/  (database {args.db}: {counts})", flush=True)
    ThreadingHTTPServer((args.host, args.port), Handler).serve_forever()


if __name__ == "__main__":
    main()
