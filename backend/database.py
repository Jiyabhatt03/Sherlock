import sqlite3
import json

DATABASE = "sherlock.db"


def get_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def create_tables():

    conn = get_connection()
    cursor = conn.cursor()

    # -------------------------
    # USERS
    # -------------------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # -------------------------
    # CASES
    # -------------------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS cases(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY(user_id)
        REFERENCES users(id)
    )
    """)

    # -------------------------
    # EVIDENCE
    # -------------------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS evidence(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        case_id INTEGER,
        filename TEXT,
        filetype TEXT,
        filepath TEXT,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY(case_id)
        REFERENCES cases(id)
    )
    """)
    # -----------------------------
# CONSULT SHERLOCK HISTORY
# -----------------------------

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS consult_history (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER NOT NULL,

    title TEXT NOT NULL,

    messages TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(user_id) REFERENCES users(id)

   )
   """)
    # -------------------------
    # REPORTS
    # -------------------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reports(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        evidence_id INTEGER,

        verdict TEXT,
        label TEXT,
        summary TEXT,
        quote TEXT,

        risk INTEGER,
        safe INTEGER,
        suspicious INTEGER,

        findings TEXT,

        FOREIGN KEY(evidence_id)
        REFERENCES evidence(id)
    )
    """)

    conn.commit()
    conn.close()
def save_case(user_id, title):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO cases(
        user_id,
        title
    )
    VALUES (?, ?)
    """, (

        user_id,
        title

    ))

    conn.commit()

    case_id = cursor.lastrowid

    conn.close()

    return case_id

def save_evidence(case_id, filename, filetype, filepath):

    conn = get_connection()
    cursor = conn.cursor()
    

    cursor.execute("""
    INSERT INTO evidence(
    case_id,
    filename,
    filetype,
    filepath
)
VALUES (?, ?, ?, ?)
    """, (
        (
    case_id,
    filename,
    filetype,
    filepath
)
    ))

    conn.commit()

    evidence_id = cursor.lastrowid

    conn.close()

    return evidence_id

def save_report(report, evidence_id):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO reports(
        evidence_id,
        verdict,
        label,
        summary,
        quote,
        risk,
        safe,
        suspicious,
        findings
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (

        evidence_id,
        report["verdict"],
        report["label"],
        report["summary"],
        report["quote"],
        report["risk"],
        report["safe"],
        report["suspicious"],
        str(report["findingsResult"])

    ))

    conn.commit()
    conn.close()

def get_reports(user_id):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT r.*
        FROM reports r
        JOIN evidence e
            ON r.evidence_id = e.id
        JOIN cases c
            ON e.case_id = c.id
        WHERE c.user_id = ?
        ORDER BY r.id DESC
    """, (user_id,))

    reports = cursor.fetchall()

    conn.close()

    return reports
def create_user(username, email, password):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO users(
            username,
            email,
            password
        )
        VALUES (?, ?, ?)
    """, (
        username,
        email,
        password
    ))

    user_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return user_id
def get_user_by_email(email):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT *
        FROM users
        WHERE email = ?
    """, (email,))

    user = cursor.fetchone()

    conn.close()

    return user
def save_consult_chat(user_id, title, messages):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""

        INSERT INTO consult_history
        (user_id, title, messages)

        VALUES (?, ?, ?)

    """,

    (
        user_id,
        title,
        json.dumps(messages)
    ))

    conn.commit()
    conn.close()
# -----------------------------
# DELETE CONSULT CHAT
# -----------------------------

def delete_consult_chat(chat_id):

    conn = sqlite3.connect("sherlock.db")
    conn.row_factory = sqlite3.Row

    cursor = conn.cursor()

    cursor.execute(

        "DELETE FROM consult_history WHERE id=?",

        (chat_id,)

    )

    conn.commit()
    conn.close()
def get_consult_history(user_id):

    conn = get_connection()
    conn.row_factory = sqlite3.Row

    cursor = conn.cursor()

    cursor.execute("""

        SELECT *

        FROM consult_history

        WHERE user_id = ?

        ORDER BY id DESC

    """,

    (user_id,))

    rows = cursor.fetchall()

    conn.close()

    return [dict(row) for row in rows]
