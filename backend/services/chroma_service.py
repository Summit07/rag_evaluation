from typing import Tuple, List, Dict, Any, Optional
import chromadb
from config import CHROMA_DIR, CHROMA_COLLECTION_NAME

_chroma_client = None
_collection = None


def get_chroma_client() -> chromadb.PersistentClient:
    """Return persistent ChromaDB client instance."""
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    return _chroma_client


def get_collection():
    """Return or create ChromaDB collection for evaluation documents."""
    global _collection
    if _collection is None:
        client = get_chroma_client()
        _collection = client.get_or_create_collection(name=CHROMA_COLLECTION_NAME)
    return _collection


def get_collection_count() -> int:
    """Return number of documents in collection."""
    try:
        col = get_collection()
        return col.count()
    except Exception:
        return 0


def add_to_collection(
    ids: List[str],
    documents: List[str],
    metadatas: List[Dict[str, Any]],
    embeddings: List[List[float]]
):
    """Add items to vector collection."""
    col = get_collection()
    col.add(
        ids=ids,
        documents=documents,
        metadatas=metadatas,
        embeddings=embeddings
    )


def query_collection(
    query_embeddings: List[List[float]],
    top_k: int = 3
) -> Tuple[List[str], List[Dict[str, Any]], List[float]]:
    """Query collection using vector embeddings."""
    col = get_collection()
    result = col.query(
        query_embeddings=query_embeddings,
        n_results=top_k
    )

    documents = result.get("documents", [[]])[0]
    metadatas = result.get("metadatas", [[]])[0]
    distances = result.get("distances", [[]])[0]

    return documents, metadatas, distances

