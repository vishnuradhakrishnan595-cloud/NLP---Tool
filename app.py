
from flask import Flask, request, jsonify, render_template

from keyword_extractor.extractor import extract_keywords

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/extract", methods=["POST"])
def extract():

    try:
        data = request.get_json(silent=True)

        if not data:
            return jsonify({
                "error": "Invalid JSON request."
            }), 400

        text = data.get("text", "")

        if not isinstance(text, str) or not text.strip():
            return jsonify({
                "error": "Please provide valid text."
            }), 400

        max_keywords = data.get("max_keywords", 10)

        if (
            isinstance(max_keywords, bool)
            or not isinstance(max_keywords, int)
            or not 1 <= max_keywords <= 30
        ):
            return jsonify({
                "error": "max_keywords must be between 1 and 30."
            }), 400

        keywords = extract_keywords(text, max_keywords)

        return jsonify({
            "success": True,
            "total_keywords": len(keywords),
            "keywords": keywords
        })

    except Exception:
        app.logger.exception("Keyword extraction failed")

        return jsonify({
            "error": "Unable to extract keywords."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
