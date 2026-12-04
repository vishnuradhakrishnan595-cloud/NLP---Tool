
const inputText = document.getElementById("inputText");
const extractBtn = document.getElementById("extractBtn");
const clearBtn = document.getElementById("clearBtn");
const sampleBtn = document.getElementById("sampleBtn");
const charCount = document.getElementById("charCount");
const resultsSection = document.getElementById("resultsSection");
const keywordResults = document.getElementById("keywordResults");
const keywordCount = document.getElementById("keywordCount");
const errorMessage = document.getElementById("errorMessage");

inputText.addEventListener("input", () => {
    charCount.textContent = `${inputText.value.length} characters`;
});

sampleBtn.addEventListener("click", () => {
    inputText.value = `Artificial Intelligence is transforming modern software development. Python is widely used for machine learning, natural language processing, and automation. Developers use machine learning algorithms to build intelligent applications.`;

    inputText.dispatchEvent(new Event("input"));
});

clearBtn.addEventListener("click", () => {
    inputText.value = "";
    inputText.dispatchEvent(new Event("input"));
    resultsSection.classList.add("hidden");
    errorMessage.textContent = "";
});

extractBtn.addEventListener("click", async () => {
    const text = inputText.value.trim();

    errorMessage.textContent = "";

    if (!text) {
        errorMessage.textContent = "Please enter some text first.";
        return;
    }

    extractBtn.disabled = true;
    extractBtn.textContent = "Analyzing...";

    try {
        const response = await fetch("/api/extract", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text,
                max_keywords: 10
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Keyword extraction failed.");
        }

        keywordResults.innerHTML = "";

        data.keywords.forEach(item => {
            const card = document.createElement("div");
            card.className = "keyword-item";

            const name = document.createElement("span");
            name.className = "keyword-name";
            name.textContent = item.keyword;

            const score = document.createElement("span");
            score.className = "keyword-score";
            score.textContent = `Score: ${item.score}`;

            card.append(name, score);
            keywordResults.appendChild(card);
        });

        keywordCount.textContent = `${data.total_keywords} Keywords`;
        resultsSection.classList.remove("hidden");

        if (data.keywords.length === 0) {
            keywordResults.textContent = "No keywords found. Try a longer text.";
        }

    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        extractBtn.disabled = false;
        extractBtn.textContent = "Extract Keywords →";
    }
});
