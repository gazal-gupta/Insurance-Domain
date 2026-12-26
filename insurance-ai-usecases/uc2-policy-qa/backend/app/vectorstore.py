import chromadb

from app.config import CHROMA_DB_PATH

_client = None
COLLECTION_NAME = "policy_docs"


def get_collection():
    global _client
    if _client is None:
        CHROMA_DB_PATH.mkdir(parents=True, exist_ok=True)
        _client = chromadb.PersistentClient(path=str(CHROMA_DB_PATH))
    return _client.get_or_create_collection(COLLECTION_NAME, metadata={"hnsw:space": "cosine"})
