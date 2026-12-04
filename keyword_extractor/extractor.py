
import yake

from keyword_extractor.preprocessing import clean_text


def extract_keywords(text, max_keywords=10):

    cleaned_text = clean_text(text)

    if not cleaned_text:
        return []

    extractor = yake.KeywordExtractor(
        lan="en",
        n=3,
        dedupLim=0.7,
        top=max_keywords
    )

    keywords = extractor.extract_keywords(cleaned_text)

    results = []

    for keyword, score in keywords:
        results.append({
            "keyword": keyword,
            "score": round(score, 4)
        })

    return results
