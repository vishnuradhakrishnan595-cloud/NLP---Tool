
from keyword_extractor.extractor import extract_keywords


text = """
Artificial Intelligence is transforming modern software development.
Python is widely used for machine learning, natural language processing,
and automation. Developers use machine learning algorithms
to build intelligent applications.
"""


results = extract_keywords(text)

print("\nKEYWORDX - EXTRACTED KEYWORDS")
print("-" * 40)

for item in results:
    print(
        f"Keyword: {item['keyword']} | "
        f"Score: {item['score']}"
    )
