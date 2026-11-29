-- GoPlan database (SQLite 3; the same SQL also runs on Cloudflare D1).
-- server.py creates data/goplan.db from this file and data/seed.sql when the database doesn't exist yet.
-- Course catalogs, minors, exchange partners, accounts and every student's plan live here; the browser
-- reads them through the server's API (see README.md, "Database").
PRAGMA foreign_keys = ON;

-- Degree programs (majors)
CREATE TABLE programs (
  id         TEXT PRIMARY KEY,          -- BSCSC, BSEMS, BSRESE, BSGE
  short      TEXT NOT NULL,             -- CS, EMS, RESE, GE
  name_en    TEXT NOT NULL,
  name_fr    TEXT,
  name_ar    TEXT,
  degree     TEXT NOT NULL,             -- "B.S. in Computer Science (BSCSC)"
  label_en   TEXT,                      -- "BSc Computer Science"
  label_fr   TEXT,
  label_ar   TEXT,
  catalog    TEXT,                      -- catalog years, e.g. "2023-2025"
  max_class  INTEGER NOT NULL DEFAULT 18,   -- SCH limit per Fall/Spring
  min_class  INTEGER NOT NULL DEFAULT 15,   -- smallest class the university opens
  junior_sch INTEGER NOT NULL DEFAULT 60,   -- earned SCH for Junior classification
  position   INTEGER NOT NULL
);

-- SCH each program needs per credit category, in display order
CREATE TABLE requirements (
  program_id TEXT NOT NULL REFERENCES programs(id),
  category   TEXT NOT NULL,             -- hum, sci, maj, spe, min, ele, mgs, thm, res
  sch        INTEGER NOT NULL,
  position   INTEGER NOT NULL,
  label_en   TEXT,                      -- program-specific name of the category (NULL: the app's generic name)
  label_fr   TEXT,
  label_ar   TEXT,
  PRIMARY KEY (program_id, category)
);

-- Courses as each program's catalog lists them (the same code can have other prerequisites in another program)
CREATE TABLE courses (
  program_id  TEXT NOT NULL REFERENCES programs(id),
  code        TEXT NOT NULL,            -- "CSC 3326"
  title       TEXT NOT NULL,
  credits     INTEGER NOT NULL,
  category    TEXT NOT NULL,
  offered     TEXT,                     -- letters F S U I (Fall, Spring, Summer, Intersession); NULL = any term
  placeholder INTEGER NOT NULL DEFAULT 0,   -- 1 for open chart boxes such as "FREE 1"
  req         TEXT,                     -- prerequisite expression, JSON: list = all of, {"any":[...]}, {"cls":"junior"}, {"text":"..."}
  coreq       TEXT,                     -- JSON list of corequisites
  rules       TEXT,                     -- JSON list of special rules, e.g. ["noFirstSemester"]
  position    INTEGER NOT NULL,         -- catalog order
  PRIMARY KEY (program_id, code)
);

-- The same prerequisites as rows, for queries (e.g. a recursive CTE for a course's whole chain)
CREATE TABLE prerequisites (
  program_id TEXT NOT NULL,
  course     TEXT NOT NULL,
  requires   TEXT NOT NULL,
  kind       TEXT NOT NULL CHECK (kind IN ('prereq', 'one_of', 'coreq')),
  grp        INTEGER NOT NULL DEFAULT 0,    -- one_of: the alternatives of one group share a number
  PRIMARY KEY (program_id, course, requires, kind, grp)
);

-- Old and new codes of the same course ("same course as" on the charts)
CREATE TABLE aliases (
  program_id TEXT NOT NULL,
  old_code   TEXT NOT NULL,
  code       TEXT NOT NULL,
  PRIMARY KEY (program_id, old_code)
);

-- Semesters (season fall | spring | summer | inter; part winter | summer for intersessions)
CREATE TABLE terms (
  id         TEXT PRIMARY KEY,          -- F26, I27, S27, M27, U27...
  season     TEXT NOT NULL,
  part       TEXT,
  year       INTEGER NOT NULL,
  position   INTEGER NOT NULL,
  is_current INTEGER NOT NULL DEFAULT 0
);

-- Minors (15 SCH, 5 courses)
CREATE TABLE minors (
  id      TEXT PRIMARY KEY,             -- BUS, ENG, INS, GSR, AFS
  name_en TEXT NOT NULL,
  name_fr TEXT,
  name_ar TEXT,
  school  TEXT,
  sch     INTEGER NOT NULL DEFAULT 15,
  position INTEGER NOT NULL
);
CREATE TABLE minor_courses (
  minor_id TEXT NOT NULL REFERENCES minors(id),
  code     TEXT NOT NULL,
  title    TEXT NOT NULL,
  credits  INTEGER NOT NULL,
  req      TEXT,                        -- JSON, as courses.req
  position INTEGER NOT NULL,
  PRIMARY KEY (minor_id, code)
);
CREATE TABLE minor_exclusions (         -- majors that can't take a minor
  minor_id   TEXT NOT NULL REFERENCES minors(id),
  program_id TEXT NOT NULL REFERENCES programs(id),
  PRIMARY KEY (minor_id, program_id)
);

-- Study abroad: partner universities and the AUI courses approved there
CREATE TABLE exchange_partners (
  id       TEXT PRIMARY KEY,
  program  TEXT NOT NULL CHECK (program IN ('bilateral', 'isep', 'pel')),
  name     TEXT NOT NULL,
  city     TEXT,
  country  TEXT,
  lang     TEXT,
  position INTEGER NOT NULL
);
CREATE TABLE approved_courses (
  partner_id  TEXT NOT NULL REFERENCES exchange_partners(id),
  code        TEXT NOT NULL,            -- the AUI course
  host_course TEXT NOT NULL,            -- the partner's course, e.g. "CS 340 Database Systems"
  position    INTEGER NOT NULL,
  PRIMARY KEY (partner_id, code)
);

-- Accounts (test sign-in by university email; no passwords in this demo)
CREATE TABLE students (
  email      TEXT PRIMARY KEY,          -- lower case
  name       TEXT NOT NULL,
  program_id TEXT NOT NULL REFERENCES programs(id),
  minor_id   TEXT REFERENCES minors(id),
  year       INTEGER NOT NULL CHECK (year BETWEEN 1 AND 4),   -- academic year in Fall 2026/2027
  listed     INTEGER NOT NULL DEFAULT 0,    -- 1: shown first in the sign-in screen's list of test accounts
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE staff (                    -- who can open the University view
  email TEXT PRIMARY KEY,
  name  TEXT,
  role  TEXT NOT NULL CHECK (role IN ('faculty', 'admin'))
);

-- Each student's record and plan in a program: the planner's state as JSON
-- { done: {code: term}, inprog: [code], plan: {term: [code]}, slots, track, off: [term], away: {term: kind}, host: {term: partner}, inters: [term] }
CREATE TABLE plans (
  email      TEXT NOT NULL REFERENCES students(email),
  program_id TEXT NOT NULL REFERENCES programs(id),
  state      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (email, program_id)
);
CREATE TABLE seed_plans (               -- the original record, restored by "Reset demo data"
  email      TEXT NOT NULL,
  program_id TEXT NOT NULL,
  state      TEXT NOT NULL,
  PRIMARY KEY (email, program_id)
);
-- The plans as rows, kept in step with plans.state by the server: course demand, rates and ad-hoc queries
CREATE TABLE plan_courses (
  email      TEXT NOT NULL,
  program_id TEXT NOT NULL,
  code       TEXT NOT NULL,
  term       TEXT,                      -- NULL: marked completed without a semester
  status     TEXT NOT NULL CHECK (status IN ('done', 'now', 'planned')),
  PRIMARY KEY (email, program_id, code)
);
CREATE TABLE plan_terms (               -- semesters off, internships and exchanges
  email      TEXT NOT NULL,
  program_id TEXT NOT NULL,
  term       TEXT NOT NULL,
  kind       TEXT NOT NULL CHECK (kind IN ('off', 'intern', 'bilateral', 'isep', 'pel')),
  partner_id TEXT,
  PRIMARY KEY (email, program_id, term)
);
CREATE INDEX plan_courses_term ON plan_courses (term, status);

-- Signed-in browsers (HttpOnly cookie gp_session)
CREATE TABLE sessions (
  token      TEXT PRIMARY KEY,
  email      TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
