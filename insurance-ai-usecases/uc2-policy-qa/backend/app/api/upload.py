import datetime as dt
import io

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.chunking import chunk_text
from app.db import db_session
from app.embeddings import embed_texts
from app.lines.registry import get_line
from app.vectorstore import get_collection

router = APIRouter()


@router.post("/upload")
async def upload_document(file: UploadFile = File(...), line_id: str = Form(...)):
    try:
        line = get_line(line_id)
    except KeyError:
        raise HTTPException(status_code=400, detail=f"Unknown product line: {line_id}")

    raw = await file.read()
    filename = file.filename or "uploaded_document"

    text = _extract_pdf_text(raw) if filename.lower().endswith(".pdf") else raw.decode("utf-8", errors="replace")

    chunks = chunk_text(text)
    if not chunks:
        raise HTTPException(status_code=400, detail="No extractable text found in the uploaded file")

    document_name = filename.rsplit(".", 1)[0]
    embeddings = embed_texts(chunks)
    ids = [f"{line.id}:{document_name}:{i}" for i in range(len(chunks))]
    metadatas = [
        {
            "document_name": document_name,
            "product_line": line.id,
            "category": line.category,
            "version": "uploaded",
            "chunk_index": i,
        }
        for i in range(len(chunks))
    ]

    collection = get_collection()
    collection.upsert(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)

    with db_session() as conn:
        conn.execute(
            "INSERT INTO documents (name, product_line, category, customer_facing, version, "
            "uploaded_at, chunk_count) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                document_name, line.id, line.category, 1 if line.customer_facing else 0, "uploaded",
                dt.datetime.now(dt.timezone.utc).isoformat(), len(chunks),
            ),
        )

    return {"document_name": document_name, "product_line": line.id, "chunk_count": len(chunks)}


def _extract_pdf_text(raw: bytes) -> str:
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(raw))
    return "\n".join(page.extract_text() or "" for page in reader.pages)
