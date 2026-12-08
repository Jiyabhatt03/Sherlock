
## Features

### 1. Analyze Evidence
- Submit text for AI-powered evidence analysis.
- Receive structured analysis results.

### 2. Consult Sherlock
- Interact with the AI assistant.
- Save consultation conversations.
- Retrieve previous chat history.
- Delete saved conversations.

### 3. Sherlock Scan
- Upload files for AI-powered analysis.
- Guest scanning without an account.
- Logged-in scanning with case and evidence records.
- Generate risk assessments and investigation results.

### 4. User Accounts
- User registration.
- Login functionality.
- Email-based account lookup.

### 5. Report History
- Save scan reports.
- Retrieve previous reports associated with a user.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/analyze` | Analyze submitted text |
| POST | `/consult` | AI consultation |
| POST | `/scan` | Guest file scanning |
| POST | `/scan/{user_id}` | Logged-in file scanning |
| GET | `/history/{user_id}` | Retrieve reports |
| POST | `/signup` | Register user |
| POST | `/login` | User login |
| POST | `/consult/save` | Save consultation |
| GET | `/consult/history/{user_id}` | Retrieve chat history |
| DELETE | `/consult/delete/{chat_id}` | Delete a chat |

## Tech Stack

**Frontend**
- React 19
- Vite
- JavaScript
- CSS
- Font Awesome

**Backend**
- Python
- FastAPI
- Uvicorn
- Google GenAI SDK
- Python Multipart
- Pillow

**Database**
- SQLite (based on the project's database implementation)

**Other Libraries**
- jsPDF
- React PDF Renderer
- html2canvas
- python-dotenv

## Installation and Setup

### Prerequisites
- Python 3
- Node.js and npm

### 1. Clone the repository

```bash
git clone https://github.com/Jiyabhatt03/Sherlock.git
cd Sherlock
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` and add your own Gemini API credentials.

Start the backend:

```bash
uvicorn main:app --reload
```

Backend API: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Environment Variables

The backend requires the following variables:

```env
GEMINI_API_KEY=your_first_api_key
GEMINI_API_KEY_2=your_second_api_key
```

Never commit actual API credentials to version control.

## Project Status

Developed as an AI-powered cybercrime analysis web application.

## Author

**Jiya Bhatt**

GitHub: [Jiyabhatt03](https://github.com/Jiyabhatt03)
