"""Ingest policy wordings into ChromaDB, driven by the line registry.

Usage:
    python -m app.ingest              # ingest all lines
    python -m app.ingest --line cyber # ingest a single line only
"""

import argparse
import datetime as dt

from app.chunking import chunk_text
from app.config import DOCUMENTS_DIR
from app.db import db_session, init_db
from app.embeddings import embed_texts
from app.lines.registry import LINE_LIST, get_line
from app.vectorstore import get_collection


def ingest_line(line_id: str) -> None:
    line = get_line(line_id)
    doc_dir = DOCUMENTS_DIR / line.document_dir
    if not doc_dir.exists():
        print(f"[skip] {line.id}: no document_dir at {doc_dir}")
        return

    collection = get_collection()

    for path in sorted(doc_dir.glob("*.txt")):
        text = path.read_text(encoding="utf-8")
        chunks = chunk_text(text)
        if not chunks:
            continue

        embeddings = embed_texts(chunks)
        ids = [f"{line.id}:{path.stem}:{i}" for i in range(len(chunks))]
        metadatas = [
            {
                "document_name": path.stem,
                "product_line": line.id,
                "category": line.category,
                "version": "v1",
                "chunk_index": i,
            }
            for i in range(len(chunks))
        ]

        collection.upsert(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)

        with db_session() as conn:
            # Re-running ingestion (e.g. after editing a wording) must
            # replace the existing row, not accumulate duplicates.
            conn.execute("DELETE FROM documents WHERE name = ? AND product_line = ?", (path.stem, line.id))
            conn.execute(
                "INSERT INTO documents (name, product_line, category, customer_facing, version, "
                "uploaded_at, chunk_count) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (
                    path.stem,
                    line.id,
                    line.category,
                    1 if line.customer_facing else 0,
                    "v1",
                    dt.datetime.now(dt.timezone.utc).isoformat(),
                    len(chunks),
                ),
            )

        print(f"[ok] {line.id}/{path.name}: {len(chunks)} chunks embedded")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--line", help="Ingest a single line id only; omit to ingest all lines")
    args = parser.parse_args()

    init_db()

    if args.line:
        ingest_line(args.line)
    else:
        for line in LINE_LIST:
            ingest_line(line.id)


if __name__ == "__main__":
    main()
