#!/usr/bin/env python3
"""The database for Cloudflare D1: dist-d1/schema.sql and dist-d1/seed.sql (plus drop.sql, for a reset), made from
data/schema.sql and data/seed.sql, then checked against the database server.py builds. Python 3 standard library only.

    python tools/d1_sql.py              # write dist-d1/ and check it
    python tools/d1_sql.py --no-check   # write only

Why two files of their own: D1 runs an imported file in its own transaction and refuses BEGIN/COMMIT in it, and it
enforces foreign keys itself (a PRAGMA can't turn that on or off), so those lines are left out. And server.py fills
plan_courses and plan_terms (every plan as rows) while it creates the database; for D1 those rows are computed here
with server.py's own index_plan and appended to seed.sql as INSERTs (one statement per plan, well under D1's 100 KB
statement limit).

One table is D1's own: plan_course_count, a single row holding the number of plan_courses rows, kept exact by two
triggers on plan_courses. catalog.js shows that number on every page load, and D1 counts every row a query scans:
COUNT(*) over plan_courses alone read about 14,700 of the 17,100 rows a page load cost (the free plan allows 5
million rows read a day, so about 290 page loads). With the counter a page load reads about 2,400 rows. schema.sql
creates the table and its triggers, so a database made from it keeps the count whatever rows go in later. seed.sql
turns the triggers off while it loads and sets the count once at the end, so its plan rows don't cost one more row
written each. drop.sql drops the table too.

The check builds two SQLite databases, one with server.py's create_db and one from the two D1 files (foreign keys
on, as on D1), and compares every table: the same tables, the same row counts and the same rows (only the
"datetime('now')" columns differ, they hold the time each database was built). The D1-only counter is left out of
that comparison and checked on its own: it must equal COUNT(*) over plan_courses.
"""
import argparse
import importlib.util
import json
import os
import re
import sqlite3
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "dist-d1")
SKIP = re.compile(r"(BEGIN|COMMIT|END|ROLLBACK|SAVEPOINT|RELEASE|PRAGMA)\b", re.I)
MAX_STATEMENT = 100_000  # bytes, D1's limit per SQL statement

# D1 only: counts.plan_courses for catalog.js from one row (see the docstring). Each trigger is on one line.
TRIGGERS_SQL = """CREATE TRIGGER plan_course_count_add AFTER INSERT ON plan_courses BEGIN UPDATE plan_course_count SET n = n + 1 WHERE id = 1; END;
CREATE TRIGGER plan_course_count_sub AFTER DELETE ON plan_courses BEGIN UPDATE plan_course_count SET n = n - 1 WHERE id = 1; END;
"""
# at the end of schema.sql: any database made from it keeps the count, whatever rows are loaded into it later
COUNTER_SCHEMA_SQL = """
-- D1 only (tools/d1_sql.py): the number of plan_courses rows, for catalog.js, kept exact by two triggers
CREATE TABLE plan_course_count (id INTEGER PRIMARY KEY CHECK (id = 1), n INTEGER NOT NULL);
INSERT INTO plan_course_count (id, n) SELECT 1, COUNT(*) FROM plan_courses;
""" + TRIGGERS_SQL
# around seed.sql: the triggers are off while the seed loads and the count is set once at the end, so its plan rows
# don't cost one more row written each (about 14,700, on top of the seed's 48,000; the free plan writes 100,000 a day)
SEED_START_SQL = """-- D1 only (tools/d1_sql.py): plan_course_count's triggers are off while the seed loads (the count is set once, at the end)
DROP TRIGGER plan_course_count_add;
DROP TRIGGER plan_course_count_sub;
"""
SEED_END_SQL = """
-- D1 only (tools/d1_sql.py): the number of plan_courses rows, once, and plan_course_count's triggers back on
UPDATE plan_course_count SET n = (SELECT COUNT(*) FROM plan_courses) WHERE id = 1;
""" + TRIGGERS_SQL
D1_ONLY = {"plan_course_count", "plan_course_count_add", "plan_course_count_sub"}


def load_server():
    spec = importlib.util.spec_from_file_location("goplan_server", os.path.join(ROOT, "server.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def statements(text):
    """Split a SQL file into statements (each with the comment lines before it); the last item is trailing text."""
    out, buf = [], ""
    for line in text.splitlines(keepends=True):
        buf += line
        if sqlite3.complete_statement(buf):
            out.append(buf)
            buf = ""
    return out, buf


def for_d1(text):
    """The file without its transaction and PRAGMA statements (their comment lines stay)."""
    stmts, tail = statements(text)
    kept, dropped = [], []
    for s in stmts:
        code = "\n".join(l for l in s.splitlines() if not l.lstrip().startswith("--")).strip()
        if SKIP.match(code):
            dropped.append(code)
            kept.append("".join(l for l in s.splitlines(keepends=True) if l.lstrip().startswith("--")))
        else:
            kept.append(s)
    return "".join(kept) + tail, dropped


def lit(v):
    if v is None:
        return "NULL"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def plan_rows_sql(server, schema, seed):
    """INSERTs for plan_courses and plan_terms, computed by server.py's index_plan from every plan in the seed."""
    conn = sqlite3.connect(":memory:")
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript(schema)
    conn.executescript(seed)
    plans = conn.execute("SELECT email, program_id, state FROM plans ORDER BY rowid").fetchall()
    for email, program, state in plans:
        server.index_plan(conn, email, program, json.loads(state))
    out = ["-- plan_courses and plan_terms: each plan as rows, as server.py's index_plan derives them\n"]
    for email, program, _ in plans:
        for table, cols, order in (("plan_courses", "email, program_id, code, term, status", "code"),
                                   ("plan_terms", "email, program_id, term, kind, partner_id", "term")):
            rows = conn.execute(f"SELECT {cols} FROM {table} WHERE email = ? AND program_id = ? ORDER BY {order}", (email, program)).fetchall()
            if rows:
                out.append(f"INSERT INTO {table} ({cols}) VALUES\n" + ",\n".join("(" + ", ".join(map(lit, r)) + ")" for r in rows) + ";\n")
    counts = {t: conn.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0] for t in ("plans", "plan_courses", "plan_terms")}
    conn.close()
    return "".join(out), counts


def write():
    server = load_server()
    with open(os.path.join(ROOT, "data", "schema.sql"), encoding="utf-8") as f:
        schema, dropped_schema = for_d1(f.read())
    with open(os.path.join(ROOT, "data", "seed.sql"), encoding="utf-8") as f:
        seed, dropped_seed = for_d1(f.read())
    rows, counts = plan_rows_sql(server, schema, seed)
    head = "-- Generated by tools/d1_sql.py from data/{} for Cloudflare D1 (no BEGIN/COMMIT/PRAGMA): do not edit.\n"
    os.makedirs(OUT, exist_ok=True)
    files = {"schema.sql": head.format("schema.sql") + schema + COUNTER_SCHEMA_SQL,
             "seed.sql": head.format("seed.sql") + SEED_START_SQL + seed + rows + SEED_END_SQL}
    # For a reset that keeps the database (and its id): every table, children before the tables they refer to
    conn = sqlite3.connect(":memory:")
    conn.executescript(schema)
    tables = [r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY rowid DESC")]
    conn.close()
    files["drop.sql"] = ("-- Generated by tools/d1_sql.py: drops every GoPlan table (and so its rows and indexes). To reset the data,\n"
                         "-- run this, then schema.sql and seed.sql again (CLOUDFLARE.md).\n"
                         "DROP TABLE IF EXISTS plan_course_count;\n" + "".join(f"DROP TABLE IF EXISTS {t};\n" for t in tables))
    for name, text in files.items():
        stmts, _ = statements(text)
        longest = max(len(s.encode("utf-8")) for s in stmts)
        assert longest < MAX_STATEMENT, f"{name}: a statement of {longest} bytes (D1 takes up to {MAX_STATEMENT})"
        assert not any(SKIP.match("\n".join(l for l in s.splitlines() if not l.lstrip().startswith("--")).strip()) for s in stmts), name
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
            f.write(text)
    print(f"dist-d1/schema.sql, seed.sql and drop.sql written; left out: {dropped_schema + dropped_seed}; "
          f"appended {counts['plan_courses']} plan_courses and {counts['plan_terms']} plan_terms rows for {counts['plans']} plans")
    return server


def time_columns(conn, table):
    return {r[1] for r in conn.execute(f"PRAGMA table_info({table})") if r[4] and "datetime('now')" in r[4].lower()}


def compare(a, b, label_a="server.py", label_b="D1 files"):
    """Every table of database a, in database b: same CREATE statement, row count and rows. Returns (ok, lines)."""
    ok, lines = True, []
    objs = lambda c: {(t, n): s for t, n, s in c.execute("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'")
                      if n not in D1_ONLY}
    oa, ob = objs(a), objs(b)
    if oa != ob:
        ok = False
        lines.append(f"schema differs: only in {label_a} {sorted(set(oa) - set(ob))}, only in {label_b} {sorted(set(ob) - set(oa))}, "
                     f"different {sorted(k for k in set(oa) & set(ob) if oa[k] != ob[k])}")
    for (kind, table) in sorted(oa):
        if kind != "table" or (kind, table) not in ob:
            continue
        skip = time_columns(a, table)
        cols = [r[1] for r in a.execute(f"PRAGMA table_info({table})") if r[1] not in skip]
        sel = f"SELECT {', '.join(cols)} FROM {table} ORDER BY {', '.join(cols)}"
        ra, rb = a.execute(sel).fetchall(), b.execute(sel).fetchall()
        same = ra == rb
        ok = ok and same
        lines.append(f"{'same' if same else 'DIFFERENT'} {table}: {len(ra)} rows in {label_a}, {len(rb)} in {label_b}"
                     + (f" (not compared: {', '.join(sorted(skip))})" if skip else ""))
    return ok, lines


def counter_check(conn):
    """(ok, line): the D1-only counter and its two triggers exist and the counter equals COUNT(*) over plan_courses."""
    names = {n for (n,) in conn.execute("SELECT name FROM sqlite_master WHERE name IN (%s)" % ", ".join("?" * len(D1_ONLY)), sorted(D1_ONLY))}
    if names != D1_ONLY:
        return False, f"MISSING D1 counter objects: {sorted(D1_ONLY - names)}"
    row = conn.execute("SELECT n FROM plan_course_count WHERE id = 1").fetchone()
    n = row[0] if row else None
    real = conn.execute("SELECT COUNT(*) FROM plan_courses").fetchone()[0]
    return n == real, f"{'same' if n == real else 'DIFFERENT'} plan_course_count: {n}, COUNT(*) over plan_courses: {real}"


def check(server):
    with tempfile.TemporaryDirectory() as tmp:
        ref = os.path.join(tmp, "goplan.db")
        server.create_db(ref)
        a = sqlite3.connect(ref)
        b = sqlite3.connect(":memory:")
        b.execute("PRAGMA foreign_keys = ON")
        for name in ("schema.sql", "seed.sql"):
            with open(os.path.join(OUT, name), encoding="utf-8") as f:
                b.executescript(f.read())
        problems = b.execute("PRAGMA foreign_key_check").fetchall()
        ok, lines = compare(a, b)
        counter_ok, line = counter_check(b)
        ok = ok and counter_ok
        lines.append(line + " (schema.sql + seed.sql)")
        # schema.sql alone, with rows added and removed afterwards, as a test fixture does: the triggers count them
        c = sqlite3.connect(":memory:")
        with open(os.path.join(OUT, "schema.sql"), encoding="utf-8") as f:
            c.executescript(f.read())
        c.execute("INSERT INTO plan_courses (email, program_id, code, term, status) VALUES "
                  "('a@aui.ma', 'P', 'C1', NULL, 'done'), ('a@aui.ma', 'P', 'C2', NULL, 'done'), ('a@aui.ma', 'P', 'C3', NULL, 'done')")
        c.execute("DELETE FROM plan_courses WHERE code = 'C1'")
        alone_ok, line = counter_check(c)
        alone_ok = alone_ok and c.execute("SELECT n FROM plan_course_count").fetchone()[0] == 2
        ok = ok and alone_ok
        lines.append(line + " (schema.sql alone, 3 rows added and 1 removed)")
        c.close()
        a.close()
        b.close()
    print("\n".join(lines))
    if problems:
        print("foreign key problems:", problems[:5])
    print("CHECK OK: the D1 files make the same database as server.py" if ok and not problems else "CHECK FAILED")
    return ok and not problems


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Write dist-d1/ (GoPlan's database for Cloudflare D1)")
    ap.add_argument("--no-check", action="store_true", help="don't compare with a database built by server.py")
    args = ap.parse_args()
    srv = write()
    if not args.no_check and not check(srv):
        sys.exit(1)
