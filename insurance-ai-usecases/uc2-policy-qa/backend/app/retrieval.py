from rank_bm25 import BM25Okapi

from app.embeddings import embed_texts
from app.vectorstore import get_collection


def _tokenize(text: str) -> list[str]:
    return text.lower().split()


def hybrid_search(
    query: str,
    allowed_lines: list[str] | None = None,
    hybrid: bool = True,
    top_k: int = 6,
    glossary_terms: list[str] | None = None,
) -> list[dict]:
    collection = get_collection()
    where = {"product_line": {"$in": allowed_lines}} if allowed_lines else None
    fetch_n = max(top_k * 4, 20)

    query_embedding = embed_texts([query])[0]
    raw = collection.query(query_embeddings=[query_embedding], n_results=fetch_n, where=where)

    docs = raw["documents"][0]
    metas = raw["metadatas"][0]
    dists = raw["distances"][0]
    ids = raw["ids"][0]
    if not docs:
        return []

    # Collection is configured with cosine space, so distance = 1 - cosine
    # similarity, range [0, 2]; clamp to [0, 1] for a usable similarity score.
    embed_scores = [max(0.0, 1 - d) for d in dists]

    bm25_scores = [0.0] * len(docs)
    if hybrid:
        bm25 = BM25Okapi([_tokenize(d) for d in docs])
        raw_bm25 = bm25.get_scores(_tokenize(query))
        max_bm25 = max(raw_bm25) if max(raw_bm25) > 0 else 1.0
        # BM25's IDF term goes negative for words present in most of a tiny
        # candidate pool (e.g. a single line's 2-chunk corpus), so the
        # normalized score must be clamped, not just divided.
        bm25_scores = [max(0.0, s / max_bm25) for s in raw_bm25]

        if glossary_terms:
            ql = query.lower()
            hit_terms = [t for t in glossary_terms if t.lower() in ql]
            if hit_terms:
                for i, doc in enumerate(docs):
                    dl = doc.lower()
                    if any(t.lower() in dl for t in hit_terms):
                        bm25_scores[i] = min(1.0, bm25_scores[i] + 0.2)

    results = []
    for i in range(len(docs)):
        embed_score = embed_scores[i]
        bm25_score = bm25_scores[i]
        combined = 0.5 * embed_score + 0.5 * bm25_score if hybrid else embed_score
        results.append(
            {
                "chunk_id": ids[i],
                "text": docs[i],
                "document_name": metas[i]["document_name"],
                "product_line": metas[i]["product_line"],
                "embed_score": round(embed_score, 4),
                "bm25_score": round(bm25_score, 4),
                "combined_score": round(combined, 4),
            }
        )

    results.sort(key=lambda r: r["combined_score"], reverse=True)
    return results[:top_k]


def grounded_chunks(answer_text: str, chunks: list[dict]) -> list[dict]:
    """The chunks an answer actually quotes from, as chunk dicts rather than
    document names -- the support check needs the wording itself, not a label.
    Falls back to the top chunk for the same reason grounded_passages does:
    an answer that paraphrases rather than quotes still rests on something."""
    answer_lower = answer_text.lower()
    used: list[dict] = []
    for c in chunks:
        words = c["text"].split()
        for i in range(0, max(1, len(words) - 7), 4):
            window = " ".join(words[i : i + 8]).lower()
            if len(window) > 20 and window in answer_lower:
                used.append(c)
                break
    if not used and chunks:
        used = [chunks[0]]
    return used


def grounded_passages(answer_text: str, chunks: list[dict]) -> list[str]:
    """Attribute an answer to the passages it actually quotes from, rather
    than trusting a small local model's self-reported citation index."""
    answer_lower = answer_text.lower()
    used = []
    for c in chunks:
        words = c["text"].split()
        for i in range(0, max(1, len(words) - 7), 4):
            window = " ".join(words[i : i + 8]).lower()
            if len(window) > 20 and window in answer_lower:
                used.append(f"{c['product_line']}/{c['document_name']}")
                break
    if not used and chunks:
        used = [f"{chunks[0]['product_line']}/{chunks[0]['document_name']}"]
    return used
