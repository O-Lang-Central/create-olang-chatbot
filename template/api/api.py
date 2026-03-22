# api.py — FastAPI backend for doc search + health checks
import os, uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()
app = FastAPI(title="O-Lang Chatbot API")

class IngestRequest(BaseModel):
    doc_root: str = "./docs"

@app.get("/health")
async def health():
    return {"status": "ok", "service": "olang-api", "version": "1.0.0"}

@app.post("/ingest")
async def ingest(req: IngestRequest):
    # Placeholder: integrate with olang-semantic-doc-search or vector DB
    return {
        "success": True,
        "message": f"Ingested documents from {req.doc_root}",
        "count": 0  # Replace with actual count after integration
    }

@app.post("/search")
async def search(query: str, limit: int = 5):
    # Placeholder: integrate with vector search
    return {
        "results": [
            {"text": f"Simulated result for: {query}", "score": 0.95}
        ]
    }

if __name__ == "__main__":
    port = int(os.getenv("API_PORT", 3000))
    uvicorn.run(app, host="0.0.0.0", port=port)