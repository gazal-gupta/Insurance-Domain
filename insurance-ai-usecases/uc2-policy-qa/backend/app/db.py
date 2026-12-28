import sqlite3
from contextlib import contextmanager

from app.config import SQLITE_DB_PATH

SCHEMA = """
CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY, name TEXT, product_line TEXT, category TEXT,
  customer_facing INTEGER, version TEXT, uploaded_at TEXT, chunk_count INTEGER
);

CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY, mode TEXT, -- 'agent' or 'customer'
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY, conversation_id INTEGER, role TEXT, content TEXT,
  standalone_query TEXT, intent TEXT, retrieved_chunks_json TEXT,
  passages_used_json TEXT, confidence REAL, guardrail_triggered INTEGER,
  latency_ms INTEGER, created_at TEXT
);

CREATE TABLE IF NOT EXISTS batch_qa_runs (
  id INTEGER PRIMARY KEY, filename TEXT, run_at TEXT
);
CREATE TABLE IF NOT EXISTS batch_qa_results (
  id INTEGER PRIMARY KEY, run_id INTEGER, question TEXT, answer TEXT,
  citation TEXT, confidence REAL
);
"""


def get_connection() -> sqlite3.Connection:
    SQLITE_DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(SQLITE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_connection()
    try:
        conn.executescript(SCHEMA)
        conn.commit()
    finally:
        conn.close()


@contextmanager
def db_session():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()
