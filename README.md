# VietQA Multi-Agent System

Hệ thống trả lời câu hỏi trắc nghiệm tiếng Việt sử dụng kiến trúc Multi-Agent với LangGraph.

**Live Demo**: [https://vietqa-multi-agent.web.app](https://vietqa-multi-agent.web.app)

## Tính năng

### Multi-Agent Architecture
- **Router Agent**: Phân loại câu hỏi và định tuyến đến agent phù hợp
- **Logic/Math Agent**: Giải toán và logic với Code Execution
- **Knowledge RAG Agent**: Truy xuất kiến thức từ Vector Database
- **Direct Agent**: Trả lời trực tiếp các câu hỏi đơn giản
- **Toxic Detection**: Phát hiện và từ chối nội dung không phù hợp

### Modern Frontend
- React + TypeScript + Vite
- Tailwind CSS với Dark/Light mode
- Real-time Agent Workflow Visualization
- Chat Mode & Multiple Choice Mode

### User Management
- Firebase Authentication (Google, GitHub, Email)
- Role-based Access Control:
  - **USER**: Sử dụng với quota giới hạn
  - **ADMIN**: Quản lý quota users, xem logs
  - **SUPERVISOR**: Quản lý admin, full access

### Admin Dashboard
- Quản lý users và quota
- Access logs real-time
- Role management (Supervisor only)

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | FastAPI, LangGraph, LangChain |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Database | Firebase Firestore, Qdrant Vector DB |
| Auth | Firebase Authentication |
| Hosting | Firebase Hosting (Frontend), Render (Backend) |
| LLM | Groq API (Llama, Kimi, GPT) |

## Quick Start

### Prerequisites
- Python >= 3.11
- Node.js >= 18
- Firebase Project
- Groq API Key

### Backend Setup

```bash
cd vietnam-multi-agent

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Run backend
uvicorn api:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your Firebase config

# Run development server
npm run dev
```

## Project Structure

```
vietnam-multi-agent/
├── api.py                 # FastAPI backend entry
├── src/
│   ├── nodes/             # Agent implementations
│   │   ├── router.py      # Question classifier
│   │   ├── logic.py       # Math/Logic solver
│   │   ├── rag.py         # Knowledge retrieval
│   │   └── direct.py      # Direct answering
│   ├── templates/         # Prompt templates (Jinja2)
│   ├── utils/             # Utilities (LLM, Embeddings)
│   └── graph.py           # LangGraph workflow
├── frontend/
│   ├── components/        # React components
│   ├── services/          # API & Firebase services
│   └── App.tsx            # Main application
└── data/
    └── qdrant_storage/    # Vector database
```

## Role & PIN System

| Role | PIN | Permissions |
|------|-----|-------------|
| USER | - | Use with quota limit |
| ADMIN | 311203 | Manage user quotas, view logs |
| SUPERVISOR | 01012004 | Manage admins, unlimited access |

## Environment Variables

### Backend (.env)
```env
GROQ_API_KEY=your_groq_api_key
USE_VNPT_API=False
```

### Frontend (.env.local)
```env
VITE_API_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
```

## Deployment

### Frontend (Firebase Hosting)
```bash
cd frontend
npm run build
firebase deploy --only hosting
```

### Backend (Render)
1. Push code to GitHub
2. Connect repo to Render
3. Configure environment variables
4. Deploy

## License

MIT License

## Author

**Ho Minh Quan** - [@quanho114](https://github.com/quanho114)
