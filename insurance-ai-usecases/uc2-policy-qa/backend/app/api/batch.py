import csv
import datetime as dt
import io

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.db import db_session
from app.qa import answer_qa

router = APIRouter()


class BatchResultRow(BaseModel):
    question: str
    answer: str
    citation: str
    confidence: float


class BatchRunResponse(BaseModel):
    run_id: int
    filename: str
    results: list[BatchResultRow]


def _extract_questions(raw: bytes) -> list[str]:
    text = raw.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    if reader.fieldnames is None:
        return []
    question_field = next((f for f in reader.fieldnames if f.strip().lower() == "question"), None)
    if question_field is None:
        return []
    return [row[question_field].strip() for row in reader if row.get(question_field, "").strip()]


@router.post("/batch", response_model=BatchRunResponse)
async def run_batch(file: UploadFile = File(...), mode: str = "agent"):
    filename = file.filename or "batch.csv"
    raw = await file.read()
    questions = _extract_questions(raw)
    if not questions:
        raise HTTPException(status_code=400, detail="CSV must have a 'question' column with at least one row")

    with db_session() as conn:
        cur = conn.execute(
            "INSERT INTO batch_qa_runs (filename, run_at) VALUES (?, ?)",
            (filename, dt.datetime.now(dt.timezone.utc).isoformat()),
        )
        run_id = cur.lastrowid

    results: list[BatchResultRow] = []
    with db_session() as conn:
        for question in questions:
            result = answer_qa(question, mode, hybrid=True)
            citation = "; ".join(result["sources"])
            conn.execute(
                "INSERT INTO batch_qa_results (run_id, question, answer, citation, confidence) VALUES (?, ?, ?, ?, ?)",
                (run_id, question, result["answer"], citation, result["confidence"]),
            )
            results.append(
                BatchResultRow(question=question, answer=result["answer"], citation=citation, confidence=result["confidence"])
            )

    return BatchRunResponse(run_id=run_id, filename=filename, results=results)


@router.get("/batch/{run_id}/csv")
def download_batch_csv(run_id: int):
    with db_session() as conn:
        rows = conn.execute(
            "SELECT question, answer, citation, confidence FROM batch_qa_results WHERE run_id = ?", (run_id,)
        ).fetchall()
    if not rows:
        raise HTTPException(status_code=404, detail=f"No results found for run_id {run_id}")

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["question", "answer", "citation", "confidence"])
    for row in rows:
        writer.writerow([row["question"], row["answer"], row["citation"], row["confidence"]])
    buffer.seek(0)

    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=batch_qa_run_{run_id}.csv"},
    )
