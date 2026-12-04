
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

    # Validate keyword limit
    if not isinstance(max_keywords, int) or max_keywords < 1:
        raise ValueError("max_keywords must be a positive integer.")

    # Split text into sentences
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

    # Calculate word frequency and degree
    word_frequency = Counter()
    word_degree = Counter()

    for phrase in phrases:

        phrase_length = len(phrase)

        for word in phrase:

            word_frequency[word] += 1
            word_degree[word] += phrase_length - 1

    # Calculate word scores
    word_scores = {}

    for word in word_frequency:

        word_scores[word] = (
            word_degree[word] + word_frequency[word]
        ) / word_frequency[word]

    # Calculate phrase scores
    phrase_scores = Counter()

    for phrase in phrases:

        if 1 <= len(phrase) <= 3:

            keyword = " ".join(phrase)

            score = sum(word_scores[word] for word in phrase)

            phrase_scores[keyword] += score

    # Sort by relevance score
    ranked_keywords = sorted(
        phrase_scores.items(),
        key=lambda item: (-item[1], item[0])
    )

    results = []

    for keyword, score in ranked_keywords[:max_keywords]:

        results.append({
            "keyword": keyword,
            "score": round(score, 4)
        })

    return results
