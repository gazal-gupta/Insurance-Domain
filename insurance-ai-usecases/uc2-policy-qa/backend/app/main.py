import truststore

# Corporate/proxy CA chains aren't in certifi's bundle, which breaks
# httpx-based outbound HTTPS (e.g. the Gemini API client) with
# CERTIFICATE_VERIFY_FAILED. This patches ssl to use the OS trust store
# instead, before anything else opens a connection.
truststore.inject_into_ssl()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.analytics import router as analytics_router
from app.api.ask import router as ask_router
from app.api.batch import router as batch_router
from app.api.lines import router as lines_router
from app.api.upload import router as upload_router
from app.config import CORS_ORIGIN
from app.db import init_db

app = FastAPI(title="UC2 Policy Q&A Workbench")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[CORS_ORIGIN] if CORS_ORIGIN != "*" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ask_router)
app.include_router(lines_router)
app.include_router(upload_router)
app.include_router(batch_router)
app.include_router(analytics_router)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/health")
def health():
    return {"status": "ok"}
