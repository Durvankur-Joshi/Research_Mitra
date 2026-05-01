from app.services.embedding_service import embed_texts
from app.db.pdf_vector_store import insert_pdf_chunks


async def store_pdf_chunks(chunks, pdf_id):
    embeddings = embed_texts(chunks)

    records = []

    for chunk, embedding in zip(chunks, embeddings):
        records.append({
            "pdf_id": pdf_id,
            "chunk_text": chunk,
            "embedding": embedding
        })

    return await insert_pdf_chunks(records)