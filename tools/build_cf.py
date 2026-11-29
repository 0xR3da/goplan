#!/usr/bin/env python3
"""The public site for Cloudflare Pages: copies what the browser loads into dist-cf/ (pages_build_output_dir in
wrangler.toml). Python 3 standard library only.

    python tools/build_cf.py

Copied: the top-level .html, .css and .js files, img/ and programs/. Never server.py, data/, tools/, the database or
any SQL, and not api/catalog.js either: on Cloudflare the function in functions/api/[[path]].js answers
/api/catalog.js (and the rest of /api/) from D1. Two small files are written next to them:
    404.html      without it Pages answers every unknown path with index.html and 200 (e.g. /server.py, /data/...)
    _routes.json  only /api/* runs the function; every other request is a static file (free, not counted as a
                  Functions request)
index.html gets the live site's title, "GoPlan" (the repository's says "GoPlan Website Mockup"), and its theme colour.
"""
import json
import os
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "dist-cf")
TOP = (".html", ".css", ".js")
DIRS = ("img", "programs")
NEVER = (".py", ".db", ".sql", ".db-wal", ".db-shm", ".tmp", ".md", ".bat")

NOT_FOUND = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>GoPlan: page not found</title>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:0;padding:15vh 16px;text-align:center;background:#fff;color:#1d2433}
@media (prefers-color-scheme:dark){body{background:#12161f;color:#e6e9ef}a{color:#8ab4ff}}</style></head>
<body><h1>Page not found</h1><p><a href="/">Open GoPlan</a></p></body></html>
"""
ROUTES = {"version": 1, "include": ["/api/*"], "exclude": []}
TITLE_OLD = "<title>GoPlan Website Mockup</title>"
TITLE_NEW = '<title>GoPlan</title>\n<meta name="theme-color" content="#23853a">'


def build():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    files = []
    for name in sorted(os.listdir(ROOT)):
        src = os.path.join(ROOT, name)
        if os.path.isfile(src) and name.lower().endswith(TOP) and not name.startswith("."):
            shutil.copy2(src, os.path.join(OUT, name))
            files.append(name)
    for d in DIRS:
        for base, subdirs, names in os.walk(os.path.join(ROOT, d)):
            subdirs[:] = sorted(s for s in subdirs if not s.startswith("."))
            for name in sorted(names):
                if name.startswith(".") or name.lower().endswith(NEVER):
                    continue
                src = os.path.join(base, name)
                rel = os.path.relpath(src, ROOT)
                os.makedirs(os.path.join(OUT, os.path.dirname(rel)), exist_ok=True)
                shutil.copy2(src, os.path.join(OUT, rel))
                files.append(rel.replace(os.sep, "/"))
    index = os.path.join(OUT, "index.html")
    with open(index, encoding="utf-8") as f:
        page = f.read()
    assert page.count(TITLE_OLD) == 1, f"index.html no longer has exactly one {TITLE_OLD}: update TITLE_OLD"
    with open(index, "w", encoding="utf-8") as f:
        f.write(page.replace(TITLE_OLD, TITLE_NEW))
    with open(os.path.join(OUT, "404.html"), "w", encoding="utf-8") as f:
        f.write(NOT_FOUND)
    with open(os.path.join(OUT, "_routes.json"), "w", encoding="utf-8") as f:
        json.dump(ROUTES, f, indent=2)
        f.write("\n")
    # What the site must and must never contain
    assert "index.html" in files and "db.js" in files, "the site is missing index.html or db.js"
    for rel in files:
        parts = rel.split("/")
        assert parts[0] not in ("data", "tools", "api", "functions") and not any(p.startswith(".") for p in parts), rel
        assert not rel.lower().endswith(NEVER), rel
    return files


if __name__ == "__main__":
    files = build()
    size = sum(os.path.getsize(os.path.join(OUT, f)) for f in files)
    print(f"dist-cf/: {len(files)} files ({size // 1024} KiB) + 404.html + _routes.json (only /api/* runs the function)")
