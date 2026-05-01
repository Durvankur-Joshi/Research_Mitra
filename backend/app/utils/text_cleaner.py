import re
import unicodedata


def clean_text(text: str) -> str:
    """Remove noise, normalize whitespace, strip special chars."""
    if not text:
        return ""

    # Normalize unicode
    text = unicodedata.normalize("NFKD", text)

    # Remove non-printable characters
    text = re.sub(r"[^\x20-\x7E\n]", " ", text)

    # Remove URLs
    text = re.sub(r"https?://\S+", "", text)

    # Remove excessive whitespace
    text = re.sub(r"\s+", " ", text)

    # Strip leading/trailing
    text = text.strip()

    return text


def remove_references_section(text: str) -> str:
    """Strip reference/bibliography sections from academic text."""
    patterns = [
        r"\bReferences\b.*",
        r"\bBibliography\b.*",
        r"\bWorks Cited\b.*",
    ]
    for pattern in patterns:
        text = re.sub(pattern, "", text, flags=re.IGNORECASE | re.DOTALL)
    return text.strip()
