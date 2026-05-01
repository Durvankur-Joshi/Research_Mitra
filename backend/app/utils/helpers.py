import uuid
from typing import List, Any
from datetime import datetime


def generate_id() -> str:
    return str(uuid.uuid4())


def current_timestamp() -> str:
    return datetime.utcnow().isoformat()


def flatten(nested: List[List[Any]]) -> List[Any]:
    return [item for sublist in nested for item in sublist]


def truncate_text(text: str, max_chars: int = 300) -> str:
    if len(text) <= max_chars:
        return text
    return text[:max_chars].rsplit(" ", 1)[0] + "..."


def deduplicate_by_key(items: List[dict], key: str) -> List[dict]:
    seen = set()
    result = []
    for item in items:
        val = item.get(key)
        if val not in seen:
            seen.add(val)
            result.append(item)
    return result
