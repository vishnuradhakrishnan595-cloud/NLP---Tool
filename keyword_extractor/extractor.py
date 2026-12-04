
import re
from collections import Counter

from keyword_extractor.preprocessing import clean_text


STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were",
    "in", "on", "at", "of", "for", "to", "and",
    "or", "but", "with", "by", "from", "as",
    "this", "that", "it", "be", "been", "being",
    "has", "have", "had", "do", "does", "did",
    "i", "you", "we", "they", "he", "she",
    "their", "our", "your", "its", "can", "will",
    "use", "used", "using"
}


def extract_keywords(text, max_keywords=10):
    cleaned_text = clean_text(text)

    if not cleaned_text:
        return []

    if (
        isinstance(max_keywords, bool)
        or not isinstance(max_keywords, int)
        or max_keywords < 1
    ):
        raise ValueError("max_keywords must be a positive integer.")

    sentences = re.split(r"[.!?;\n]+", cleaned_text)

    phrases = []

    for sentence in sentences:
        words = re.findall(r"[a-zA-Z][a-zA-Z'-]*", sentence.lower())
        current_phrase = []

        for word in words:
            if word in STOPWORDS:
                if current_phrase:
                    phrases.append(current_phrase)
                current_phrase = []
            else:
                current_phrase.append(word)

        if current_phrase:
            phrases.append(current_phrase)

    word_frequency = Counter()
    word_degree = Counter()

    for phrase in phrases:
        for word in phrase:
            word_frequency[word] += 1
            word_degree[word] += len(phrase) - 1

    word_scores = {}

    for word in word_frequency:
        word_scores[word] = (
            word_degree[word] + word_frequency[word]
        ) / word_frequency[word]

    phrase_scores = Counter()

    for phrase in phrases:
        # Generate one, two and three-word combinations
        for size in range(1, min(3, len(phrase)) + 1):
            for start in range(len(phrase) - size + 1):
                keyword = " ".join(phrase[start:start + size])

                score = sum(
                    word_scores[word]
                    for word in phrase[start:start + size]
                )

                phrase_scores[keyword] = max(
                    phrase_scores[keyword], score
                )

    ranked_keywords = sorted(
        phrase_scores.items(),
        key=lambda item: (-item[1], item[0])
    )

    return [
        {
            "keyword": keyword,
            "score": round(score, 4)
        }
        for keyword, score in ranked_keywords[:max_keywords]
    ]
