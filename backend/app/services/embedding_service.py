from sentence_transformers import SentenceTransformer
from app.utils.logger import get_logger

logger = get_logger(__name__)

# LOAD ONLY ONCE
logger.info("Loading embedding model: all-MiniLM-L6-v2")
model = SentenceTransformer("all-MiniLM-L6-v2")
logger.info("Embedding model loaded")


def embed_texts(texts):
    """
    Generate embeddings for list of texts.
    """
    return model.encode(texts).tolist()


def embed_single(text):
    """
    Generate embedding for single text.
    """
    return model.encode(text).tolist()