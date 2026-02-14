# System Architecture

## Overview
This SaaS AI Research Platform is designed as a modern, scalable web application. It consists of a React/Next.js frontend and a FastAPI backend, leveraging local AI models via Ollama and RAG (Retrieval-Augmented Generation) for document analysis.

## Tech Stack
- **Frontend**: Next.js, React, Tailwind CSS, shadcn/ui, Recharts, Framer Motion.
- **Backend**: FastAPI, SQLAlchemy, SQLite (for development), LangChain (for RAG).
- **AI/ML**: Ollama (Llama 3, Nomic Embed), ChromaDB (Vector Store).
- **Infrastructure**: Docker (planned).

## Architecture Diagram

```mermaid
graph TD
    User[User] -->|HTTPS| Frontend[Next.js Frontend]
    Frontend -->|REST API| Backend[FastAPI Backend]
    
    subgraph "Backend Services"
        Backend -->|Auth| AuthModule[Auth Router]
        Backend -->|History| HistoryModule[History Router]
        Backend -->|Chat| ChatModule[Chat Router]
        Backend -->|Analysis| AnalysisModule[Analysis Router]
        
        ChatModule -->|LLM| Ollama[Ollama Server]
        AnalysisModule -->|RAG| RAGService[RAG Service]
        RAGService -->|Embeddings| ChromaDB[(ChromaDB)]
    end
    
    subgraph "Data Persistence"
        AuthModule -->|SQL| SQLite[(SQLite Database)]
        HistoryModule -->|SQL| SQLite
    end
```

## Module Descriptions

### Backend (`/backend`)
- **`app/api/routers`**: Contains modular API routes.
  - `auth.py`: User registration and login (JWT).
  - `chat.py`: Direct interaction with Ollama.
  - `documents.py`: File upload and deletion.
  - `analysis.py`: Detailed document analysis.
- **`app/services`**:
  - `rag_service.py`: Handles file ingestion and vector retrieval.
  - `ollama_service.py`: Wrapper for Ollama API.
- **`app/models`**: SQLAlchemy models (`User`, `History`) and Pydantic schemas.

### Frontend (`/frontend`)
- **`app/dashboard`**: Protected routes for the main application.
- **`components/ui`**: Reusable UI components (shadcn/ui).
- **`context/AuthContext`**: Manages user session state.
- **`lib/api.ts`**: Axios instance with auth interceptors.

## Key Flows
1. **Authentication**: Users register/login to obtain a JWT. This token is attached to every subsequent API request.
2. **Document Ingestion**: Uploaded PDFs are processed, embedded, and stored in ChromaDB.
3. **Research/Chat**: User queries are augmented with relevant document context (RAG) before being sent to the LLM.
