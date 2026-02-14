# AI Research Agent 🤖

A full-stack AI research assistant that helps you analyze documents, chat with your data, and manage your research history.

## Features 🚀

- **AI Chat (RAG)**: Chat with your documents using local LLMs (Ollama).
- **Data Analysis**: Upload CSV/Excel files for instant statistical analysis.
- **Dashboard**: Track your research stats and recent activity.
- **History**: View and manage past chat sessions and analyses.
- **Settings**: Customize your experience (Theme, Notifications, Model Preferences).
- **Secure Auth**: Full authentication system with JWT.

## Tech Stack 🛠️

- **Frontend**: Next.js 14, React, TailwindCSS, Lucide Icons
- **Backend**: FastAPI, SQLAlchemy, SQLite
- **AI**: Ollama (Llama 3), RAG (LangChain/ChromaDB logic)

## Setup Guide 📦

### Prerequisites
- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.com/) installed and running

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Access
Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Documentation
The API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs) when the backend is running.

## Project Structure
- `/backend`: FastAPI application, database models, and API routers.
- `/frontend`: Next.js application, UI components, and API integration.

## License
MIT
