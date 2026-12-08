import os

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ai import (
    analyze_evidence_text,
    consult_ai,
    scan_file_ai,
    detect_file_type
)

from database import (
    create_tables,
    save_case,
    save_evidence,
    save_report,
    get_reports,
    create_user,
    get_user_by_email,
    save_consult_chat,
    get_consult_history,
    delete_consult_chat
)

app = FastAPI()

create_tables()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================================
# MODELS
# ==========================================================

class Complaint(BaseModel):
    text: str


class User(BaseModel):
    username: str
    email: str
    password: str


class LoginUser(BaseModel):
    email: str
    password: str


class ConsultChat(BaseModel):
    user_id: int
    title: str
    messages: list


# ==========================================================
# ANALYZE EVIDENCE
# ==========================================================

@app.post("/analyze")
def analyze(data: Complaint):

    return {
        "analysis": analyze_evidence_text(data.text)
    }


# ==========================================================
# CONSULT SHERLOCK
# ==========================================================

@app.post("/consult")
def consult(data: Complaint):

    return {
        "reply": consult_ai(data.text)
    }


# ==========================================================
# SHERLOCK SCAN (Guest)
# ==========================================================

@app.post("/scan")
async def scan_guest(file: UploadFile = File(...)):

    temp_path = f"temp_{file.filename}"

    with open(temp_path, "wb") as buffer:
        buffer.write(await file.read())

    try:

        result = scan_file_ai(temp_path)

    except Exception as e:

        print(e)

        result = {
            "verdict": "Error",
            "label": "Investigation Failed",
            "summary": str(e),
            "quote": "Sherlock encountered an unexpected problem.",
            "risk": 0,
            "safe": 0,
            "suspicious": 0,
            "findingsResult": [False] * 6
        }

    finally:

        if os.path.exists(temp_path):
            os.remove(temp_path)

    return result


# ==========================================================
# SHERLOCK SCAN (Logged In)
# ==========================================================

@app.post("/scan/{user_id}")
async def scan(user_id: int, file: UploadFile = File(...)):

    case_id = save_case(
        user_id=user_id,
        title=file.filename
    )

    temp_path = f"temp_{file.filename}"

    with open(temp_path, "wb") as buffer:
        buffer.write(await file.read())

    try:

        evidence_id = save_evidence(
            case_id=case_id,
            filename=file.filename,
            filetype=detect_file_type(temp_path),
            filepath=temp_path
        )

        result = scan_file_ai(temp_path)

        save_report(result, evidence_id)

    except Exception as e:

        print(e)

        result = {
            "verdict": "Error",
            "label": "Investigation Failed",
            "summary": str(e),
            "quote": "Sherlock encountered an unexpected problem.",
            "risk": 0,
            "safe": 0,
            "suspicious": 0,
            "findingsResult": [False] * 6
        }

    finally:

        if os.path.exists(temp_path):
            os.remove(temp_path)

    return result


# ==========================================================
# HISTORY
# ==========================================================

@app.get("/history/{user_id}")
def history(user_id: int):

    reports = get_reports(user_id)

    history = []

    for report in reports:

        history.append({

            "id": report["id"],
            "verdict": report["verdict"],
            "label": report["label"],
            "summary": report["summary"],
            "quote": report["quote"],
            "risk": report["risk"],
            "safe": report["safe"],
            "suspicious": report["suspicious"],
            "findingsResult": report["findings"]

        })

    return history


# ==========================================================
# SIGNUP
# ==========================================================

@app.post("/signup")
def signup(user: User):

    existing_user = get_user_by_email(user.email)

    if existing_user:

        return {
            "success": False,
            "message": "Email already exists."
        }

    user_id = create_user(
        user.username,
        user.email,
        user.password
    )

    return {

        "id": user_id,
        "username": user.username,
        "email": user.email

    }


# ==========================================================
# LOGIN
# ==========================================================

@app.post("/login")
def login(user: LoginUser):

    existing_user = get_user_by_email(user.email)

    if existing_user is None:

        return {

            "success": False,
            "message": "User not found."

        }

    if existing_user["password"] != user.password:

        return {

            "success": False,
            "message": "Incorrect password."

        }

    return {

        "id": existing_user["id"],
        "username": existing_user["username"],
        "email": existing_user["email"]

    }


# ==========================================================
# SAVE CONSULT CHAT
# ==========================================================

@app.post("/consult/save")
def save_consult(chat: ConsultChat):

    save_consult_chat(

        chat.user_id,
        chat.title,
        chat.messages

    )

    return {

        "success": True

    }


# ==========================================================
# CONSULT HISTORY
# ==========================================================

@app.get("/consult/history/{user_id}")
def consult_history(user_id: int):

    return get_consult_history(user_id)


# ==========================================================
# DELETE CHAT
# ==========================================================

@app.delete("/consult/delete/{chat_id}")
def delete_chat(chat_id: int):

    delete_consult_chat(chat_id)

    return {

        "message": "Chat deleted successfully"

    }