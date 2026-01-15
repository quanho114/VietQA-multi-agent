"""FastAPI Backend for VietQA Multi-Agent System."""

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from src.data_processing.models import QuestionInput
from src.data_processing.formatting import question_to_state
from src.data_processing.answer import normalize_answer
from src.graph import get_graph
from src.utils.llm import set_large_model_override, get_available_large_models


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Preload models on startup."""
    print("[Startup] Preloading models...")
    
    # Skip vector store preload for faster startup
    # try:
    #     from src.utils.ingestion import get_vector_store
    #     get_vector_store()
    #     print("[Startup] Vector store ready")
    # except Exception as e:
    #     print(f"[Startup] Warning: Could not preload vector store: {e}")
    #     print("[Startup] RAG will be unavailable, but other routes will work")
    
    # Preload graph
    try:
        get_graph()
        print("[Startup] Graph ready")
    except Exception as e:
        print(f"[Startup] Warning: Could not preload graph: {e}")
    
    print("[Startup] Server ready!")
    yield


app = FastAPI(
    title="VietQA Multi-Agent API",
    description="API cho hệ thống trả lời câu hỏi trắc nghiệm tiếng Việt",
    version="1.0.0",
    lifespan=lifespan
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SolveRequest(BaseModel):
    question: str
    choices: list[str]
    model: str | None = None


class SolveResponse(BaseModel):
    answer: str
    route: str
    reasoning: str
    context: str


def clean_thinking_tags(text: str) -> str:
    """Remove <think>...</think> tags from model response."""
    import re
    # Remove think tags and their content
    cleaned = re.sub(r'<think>.*?</think>', '', text, flags=re.DOTALL)
    return cleaned.strip()


class ChatRequest(BaseModel):
    message: str
    model: str | None = None


class ChatResponse(BaseModel):
    response: str
    route: str


class ModelsResponse(BaseModel):
    models: list[dict]


@app.get("/")
async def root():
    return {"message": "VietQA Multi-Agent API", "status": "running"}


@app.get("/api/models", response_model=ModelsResponse)
async def get_models():
    """Get available large models."""
    models = get_available_large_models()
    return {
        "models": [
            {"id": m, "name": m.split("/")[-1]} 
            for m in models
        ]
    }


@app.post("/api/solve", response_model=SolveResponse)
async def solve_question(req: SolveRequest):
    """Solve a multiple-choice question."""
    if not req.question.strip():
        raise HTTPException(400, "Question is required")
    if len(req.choices) < 2:
        raise HTTPException(400, "At least 2 choices required")
    
    set_large_model_override(req.model)
    
    try:
        q = QuestionInput(qid="api", question=req.question, choices=req.choices)
        state = question_to_state(q)
        graph = get_graph()
        
        result = await graph.ainvoke(state)
        
        answer = normalize_answer(
            answer=result.get("answer", "A"),
            num_choices=len(req.choices),
            question_id="api",
            default="A"
        )
        
        return SolveResponse(
            answer=answer,
            route=result.get("route", "unknown"),
            reasoning=clean_thinking_tags(result.get("raw_response", "")),
            context=result.get("context", "")
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(500, str(e))
    finally:
        set_large_model_override(None)


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Free-form chat (routes through pipeline without choices)."""
    if not req.message.strip():
        raise HTTPException(400, "Message is required")
    
    set_large_model_override(req.model)
    
    try:
        # Use empty choices for chat mode
        q = QuestionInput(qid="chat", question=req.message, choices=[])
        state = question_to_state(q)
        graph = get_graph()
        
        result = await graph.ainvoke(state)
        
        return ChatResponse(
            response=clean_thinking_tags(result.get("raw_response", "")),
            route=result.get("route", "unknown")
        )
    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        set_large_model_override(None)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
