from app.config import EMBEDDING_MODE, OLLAMA_HOST

_OLLAMA_EMBED_MODEL = "nomic-embed-text"


def embed_texts(texts: list[str]) -> list[list[float]]:
    if EMBEDDING_MODE == "ollama":
        return _embed_ollama(texts)
    if EMBEDDING_MODE == "anthropic":
        raise NotImplementedError(
            "Anthropic has no native embeddings API. Set EMBEDDING_MODE=ollama, "
            "or wire in a hosted embedding provider of your choice."
        )
    raise ValueError(f"Unknown EMBEDDING_MODE: {EMBEDDING_MODE}")


def _embed_ollama(texts: list[str]) -> list[list[float]]:
    import ollama

    client = ollama.Client(host=OLLAMA_HOST)
    out = []
    for text in texts:
        resp = client.embeddings(model=_OLLAMA_EMBED_MODEL, prompt=text)
        out.append(resp["embedding"])
    return out
