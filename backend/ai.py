import os
import json

from dotenv import load_dotenv
from google import genai
from google.genai import types

from PIL import Image
from pypdf import PdfReader
from docx import Document

load_dotenv()

# ==========================================================
# GEMINI CONFIGURATION
# ==========================================================

MODEL = "gemini-3.5-flash"

client1 = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

client2 = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY_2")
)

CLIENTS = [
    ("Primary", client1),
    ("Backup", client2)
]


# ==========================================================
# JSON HELPER
# ==========================================================

def clean_json(text: str):

    text = text.strip()

    if text.startswith("```json"):
        text = text.replace("```json", "", 1)

    if text.startswith("```"):
        text = text.replace("```", "", 1)

    if text.endswith("```"):
        text = text[:-3]

    return json.loads(text.strip())


# ==========================================================
# GEMINI REQUEST HELPER
# ==========================================================

def generate_with_fallback(contents, json_output=False):

    last_error = None

    for name, client in CLIENTS:

        try:

            print(f" Trying {name} API Key...")

            response = client.models.generate_content(
                model=MODEL,
                contents=contents
            )

            print(f" Using {name} API Key")

            if json_output:
                return clean_json(response.text)

            return response.text

        except Exception as e:

           print(f"❌ {name} failed")
           print(e)

           last_error = e

           error = str(e)

    # Try backup key for temporary Google errors too
        if (
              "429" not in error
               and "503" not in error
              and "UNAVAILABLE" not in error
              ):
             break

    if last_error:

      error = str(last_error)

    if (
        "429" in error
        or "503" in error
        or "UNAVAILABLE" in error
    ):

        print("⚠️ All API keys exhausted.")

        if json_output:

            return {
                "verdict": "Service Unavailable",
                "label": "API Limit Reached",
                "summary": "Sherlock AI has reached today's Gemini API quota.",
                "quote": "Even Sherlock occasionally runs out of clues.",
                "risk": 0,
                "safe": 0,
                "suspicious": 0,
                "findingsResult": [
                    False,
                    False,
                    False,
                    False,
                    False,
                    False
                ]
            }

        return """
⚠️ Sherlock AI is temporarily unavailable.

Gemini API daily quota has been reached.

Please try again later.
"""

    raise last_error


# ==========================================================
# FILE TYPE DETECTION
# ==========================================================

def detect_file_type(file_path):

    extension = os.path.splitext(file_path)[1].lower()

    mapping = {

        ".jpg": "image",
        ".jpeg": "image",
        ".png": "image",
        ".gif": "image",
        ".webp": "image",

        ".pdf": "pdf",

        ".doc": "document",
        ".docx": "document",

        ".txt": "text",

        ".mp3": "audio",
        ".wav": "audio",
        ".m4a": "audio",

        ".mp4": "video",
        ".mov": "video",
        ".avi": "video"

    }

    return mapping.get(
        extension,
        "unknown"
    )


# ==========================================================
# MIME HELPERS
# ==========================================================

def get_audio_mime(file_path):

    mapping = {

        ".mp3": "audio/mpeg",
        ".wav": "audio/wav",
        ".m4a": "audio/mp4"

    }

    extension = os.path.splitext(file_path)[1].lower()

    return mapping.get(
        extension,
        "application/octet-stream"
    )


def get_video_mime(file_path):

    mapping = {

        ".mp4": "video/mp4",
        ".mov": "video/quicktime",
        ".avi": "video/x-msvideo"

    }

    extension = os.path.splitext(file_path)[1].lower()

    return mapping.get(
        extension,
        "application/octet-stream"
    )
# ==========================================================
# ANALYZE EVIDENCE
# ==========================================================

def analyze_evidence_text(text: str):

    prompt = f"""
You are Sherlock AI, a cyber crime investigation assistant.

Analyze the following evidence carefully.

Evidence:
{text}

Return your response using the following format:

🚨 Risk Level

📝 Case Summary

🔍 Red Flags Detected

✅ Recommended Next Steps

Keep the response professional, concise, and easy to understand.
Use bullet points where appropriate.
"""

    return generate_with_fallback(prompt)


# ==========================================================
# CONSULT SHERLOCK
# ==========================================================

def consult_ai(text: str):

    prompt = f"""
You are Sherlock AI, an intelligent cyber detective inspired by Sherlock Holmes.

Your personality:

• Intelligent
• Observant
• Professional
• Slightly witty
• Calm
• Helpful

Rules:

- Treat every user message as new evidence.
- If the situation appears safe, reassure the user.
- If suspicious, explain why.
- Never make up facts.
- Ask follow-up questions whenever important information is missing.
- Give practical cybersecurity advice.
- Keep responses conversational.
- Do not use markdown tables.

User Message:

{text}
"""

    return generate_with_fallback(prompt)
# ==========================================================
# IMAGE ANALYSIS
# ==========================================================

def analyze_image(file_path):

    image = Image.open(file_path)

    prompt = """
You are Sherlock AI.

Analyze this uploaded image evidence.

Return ONLY valid JSON.

Do NOT use markdown.

Example:

{
  "verdict":"Danger",
  "label":"Phishing",
  "summary":"Suspicious content detected.",
  "quote":"The message creates urgency to manipulate the victim.",
  "risk":65,
  "safe":20,
  "suspicious":15,
  "findingsResult":[true,true,false,true,false,true]
}
"""

    return generate_with_fallback(
        [
            prompt,
            image
        ],
        json_output=True
    )


# ==========================================================
# PDF ANALYSIS
# ==========================================================

def analyze_pdf(file_path):

    reader = PdfReader(file_path)

    text = ""

    for page in reader.pages:

        extracted = page.extract_text()

        if extracted:

            text += extracted + "\n"

    if not text.strip():

        text = "This PDF contains little or no readable text."

    prompt = f"""
You are Sherlock AI.

Analyze this PDF document.

{text}

Return ONLY valid JSON.

Example:

{{
  "verdict":"Danger",
  "label":"Fraud",
  "summary":"The document contains suspicious payment requests.",
  "quote":"Immediate payment required.",
  "risk":75,
  "safe":10,
  "suspicious":15,
  "findingsResult":[true,true,true,false,true,false]
}}
"""

    return generate_with_fallback(
        prompt,
        json_output=True
    )


# ==========================================================
# DOCUMENT ANALYSIS
# ==========================================================

def analyze_document(file_path):

    doc = Document(file_path)

    text = ""

    for paragraph in doc.paragraphs:

        text += paragraph.text + "\n"

    if not text.strip():

        text = "The uploaded document contains no readable text."

    prompt = f"""
You are Sherlock AI.

Analyze this document.

{text}

Return ONLY valid JSON.

Example:

{{
  "verdict":"Safe",
  "label":"Normal Document",
  "summary":"No suspicious indicators were detected.",
  "quote":"Routine communication.",
  "risk":5,
  "safe":90,
  "suspicious":5,
  "findingsResult":[false,false,false,false,false,false]
}}
"""

    return generate_with_fallback(
        prompt,
        json_output=True
    )


# ==========================================================
# TEXT FILE ANALYSIS
# ==========================================================

def analyze_uploaded_file(file_path):

    with open(
        file_path,
        "r",
        encoding="utf-8"
    ) as file:

        text = file.read()

    if not text.strip():

        text = "The uploaded text file is empty."

    prompt = f"""
You are Sherlock AI.

Analyze this text evidence.

{text}

Return ONLY valid JSON.

Example:

{{
  "verdict":"Warning",
  "label":"Potential Scam",
  "summary":"The message contains suspicious language.",
  "quote":"Congratulations! You've won a prize.",
  "risk":70,
  "safe":15,
  "suspicious":15,
  "findingsResult":[true,false,true,true,false,true]
}}
"""

    return generate_with_fallback(
        prompt,
        json_output=True
    )
# ==========================================================
# AUDIO ANALYSIS
# ==========================================================

def analyze_audio(file_path):

    with open(file_path, "rb") as file:
        audio = file.read()

    mime = get_audio_mime(file_path)

    prompt = """
You are Sherlock AI.

Analyze this uploaded audio recording.

Look for:

• Scam calls
• Threatening language
• Fraud
• Phishing
• OTP requests
• Financial manipulation
• Impersonation
• Urgency

Return ONLY valid JSON.

Example:

{
  "verdict":"Danger",
  "label":"Scam Call",
  "summary":"The caller attempts financial fraud through urgency and impersonation.",
  "quote":"Your bank account will be blocked today.",
  "risk":90,
  "safe":5,
  "suspicious":5,
  "findingsResult":[true,true,true,true,true,true]
}
"""

    return generate_with_fallback(
        [
            prompt,
            types.Part.from_bytes(
                data=audio,
                mime_type=mime
            )
        ],
        json_output=True
    )


# ==========================================================
# VIDEO ANALYSIS
# ==========================================================

def analyze_video(file_path):

    with open(file_path, "rb") as file:
        video = file.read()

    mime = get_video_mime(file_path)

    prompt = """
You are Sherlock AI.

Analyze this uploaded video evidence.

Look for:

• Deepfakes
• Scam demonstrations
• Fake documents
• Fraud
• Identity impersonation
• Manipulated media
• Cybercrime evidence

Return ONLY valid JSON.

Example:

{
  "verdict":"Warning",
  "label":"Suspicious Video",
  "summary":"Possible manipulation detected.",
  "quote":"Video contains suspicious edited content.",
  "risk":75,
  "safe":10,
  "suspicious":15,
  "findingsResult":[true,true,false,true,false,true]
}
"""

    return generate_with_fallback(
        [
            prompt,
            types.Part.from_bytes(
                data=video,
                mime_type=mime
            )
        ],
        json_output=True
    )


# ==========================================================
# SHERLOCK SCAN ROUTER
# ==========================================================

def scan_file_ai(file_path):

    handlers = {

        "image": analyze_image,

        "pdf": analyze_pdf,

        "document": analyze_document,

        "text": analyze_uploaded_file,

        "audio": analyze_audio,

        "video": analyze_video

    }

    file_type = detect_file_type(file_path)

    print(f"📂 Detected File Type: {file_type}")

    handler = handlers.get(file_type)

    if handler:

        return handler(file_path)

    return {

        "verdict": "Unsupported",

        "label": "Unsupported File",

        "summary": "Sherlock cannot analyze this file type.",

        "quote": "Even Sherlock has limits, Watson.",

        "risk": 100,

        "safe": 0,

        "suspicious": 100,

        "findingsResult": [
            False,
            False,
            False,
            False,
            False,
            False
        ]
    }