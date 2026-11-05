import re
from typing import List, Tuple, Dict, Any
from fastapi import HTTPException

from config import (
    DOCUMENT_DIR,
    DEFAULT_CHUNK_SIZE,
    DEFAULT_CHUNK_OVERLAP,
    DEFAULT_TOP_K,
)
from services.chroma_service import (
    get_collection_count,
    add_to_collection,
    query_collection,
)
from services.openai_service import (
    create_embedding,
    generate_llm_response,
)


def chunk_text(
    text: str,
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    overlap: int = DEFAULT_CHUNK_OVERLAP,
) -> List[str]:
    """
    Split text into overlapping chunks of characters.
    Replaces whitespace runs with single space before chunking.
    """
    cleaned_text = re.sub(r"\s+", " ", text).strip()
    chunks: List[str] = []
    start = 0

    while start < len(cleaned_text):
        end = start + chunk_size
        chunk = cleaned_text[start:end]

        if chunk.strip():
            chunks.append(chunk.strip())

        start = end - overlap
        if end >= len(cleaned_text):
            break

    return chunks


def index_documents(force: bool = False) -> int:
    """
    Read all .txt files from DOCUMENT_DIR, chunk them, compute embeddings,
    and insert into ChromaDB. Skips if collection is already populated unless force=True.
    Returns the total count of chunks in the collection.
    """
    current_count = get_collection_count()
    if current_count > 0 and not force:
        return current_count

    if not DOCUMENT_DIR.exists():
        return 0

    for file_path in DOCUMENT_DIR.iterdir():
        if file_path.suffix.lower() != ".txt":
            continue

        text = file_path.read_text(encoding="utf-8")
        chunks = chunk_text(text)

        for index, chunk in enumerate(chunks):
            chunk_id = f"{file_path.name}-{index}"
            embedding = create_embedding(chunk)

            add_to_collection(
                ids=[chunk_id],
                documents=[chunk],
                metadatas=[{
                    "filename": file_path.name,
                    "chunk_index": index
                }],
                embeddings=[embedding]
            )

    return get_collection_count()


def retrieve(
    question: str,
    top_k: int = DEFAULT_TOP_K
) -> Tuple[List[str], List[Dict[str, Any]], List[float]]:
    """
    Retrieve top_k most relevant chunks for a question using cosine/l2 similarity in ChromaDB.
    """
    question_embedding = create_embedding(question)
    documents, metadatas, distances = query_collection(
        query_embeddings=[question_embedding],
        top_k=top_k
    )
    return documents, metadatas, distances


def generate_answer(
    question: str,
    documents: List[str]
) -> str:
    """
    Generate an answer to the question using only the provided context chunks.
    """
    context = "\n\n".join(documents)

    instructions = """
You are a RAG assistant.

Answer the user's question using only
the provided context.

Do not invent information.

If the answer is not available in the
context, say that it is not available.

Give a short and simple answer.
""".strip()

    prompt = f"""
Question:

{question}

Context:

{context}
""".strip()

    return generate_llm_response(prompt=prompt, instructions=instructions)


def ask_rag(question: str, top_k: int = DEFAULT_TOP_K) -> Dict[str, Any]:
    """
    End-to-end RAG query: retrieve relevant chunks, extract unique sources,
    and generate an answer.
    """
    documents, metadatas, distances = retrieve(question, top_k=top_k)

    if not documents:
        raise HTTPException(
            status_code=404,
            detail="No documents found in vector store. Please run /index first."
        )

    answer = generate_answer(question, documents)

    sources = []
    for metadata in metadatas:
        filename = metadata.get("filename")
        if filename and filename not in sources:
            sources.append(filename)

    return {
        "question": question,
        "answer": answer,
        "sources": sources,
        "retrieved_chunks": len(documents)
    }

