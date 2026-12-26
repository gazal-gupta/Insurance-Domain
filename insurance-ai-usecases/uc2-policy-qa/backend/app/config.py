import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR.parent / ".env")

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
EMBEDDING_MODE = os.getenv("EMBEDDING_MODE", "ollama")
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "ollama")  # "ollama" | "anthropic" | "gemini"
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
# Free tier caps each model at ~20 requests/day, so the chain spreads a
# demo's requests across separate quota buckets -- matches the pattern
# already used in lib/gemini.ts for UC1/UC4.
GEMINI_MODEL_CHAIN = [
    m.strip()
    for m in os.getenv(
        "GEMINI_MODEL_CHAIN",
        "gemini-3.5-flash,gemini-3-flash-preview,gemini-3.1-flash-lite,gemini-flash-lite-latest",
    ).split(",")
    if m.strip()
]

SQLITE_DB_PATH = BACKEND_DIR / os.getenv("SQLITE_DB_PATH", "data/uc2.db")
CHROMA_DB_PATH = BACKEND_DIR / os.getenv("CHROMA_DB_PATH", "data/chroma")
DOCUMENTS_DIR = BACKEND_DIR / "data" / "documents"

CORS_ORIGIN = os.getenv("CORS_ORIGIN", "*")
