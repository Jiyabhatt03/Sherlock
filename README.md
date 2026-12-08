
# Sherlock

An AI-powered cybercrime analysis platform designed to help identify suspicious messages and assess potential digital threats.

## About the Project

Sherlock is a web-based application focused on cybercrime awareness and suspicious message analysis. It uses AI/API-based analysis to identify potentially harmful or spam-related content and communicate associated risk levels.

The project combines a React frontend with a Python backend.

## Features

- **Message Analysis:** Analyze submitted messages for suspicious or spam-related content.
- **Risk Assessment:** Identify potential risk levels associated with analyzed content.
- **AI Integration:** Uses an external API for message analysis.
- **Interactive Interface:** Web-based interface for interacting with Sherlock.
- **Evidence Analysis:** Interface for working with evidence-related features.

## Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3

### Backend
- Python
- External API integration

### Database
- Database implementation (details to be documented)

## Project Structure

```text
sherlock_core/
│
├── backend/
│   ├── ai.py
│   ├── database.py
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Installation

Installation instructions and environment configuration will be added after verifying the backend and frontend dependencies.

## Environment Variables

Sherlock requires environment configuration for external API integration.

Create a `.env` file inside the backend directory and add the required variables.

**Never upload API keys, passwords, or secret credentials to GitHub.**

## Project Status

Developed as a cybercrime-related web application project.

## Author

**Jiya Bhatt**

GitHub: [@Jiyabhatt03](https://github.com/Jiyabhatt03)
