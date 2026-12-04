
import re


def clean_text(text):
    """
    Clean input text before keyword extraction.
    """

    if not isinstance(text, str):
        raise TypeError("Input must be a string.")

    # Remove repeated whitespace
    text = re.sub(r"\s+", " ", text)

    # Remove unwanted special characters
    text = re.sub(r"[^\w\s.,!?'-]", "", text)

    return text.strip()
