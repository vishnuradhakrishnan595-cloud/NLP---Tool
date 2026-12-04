
const inputText = document.getElementById("inputText");
const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");
const extractBtn = document.getElementById("extractBtn");

const charCount = document.getElementById("charCount");
const wordCountInput = document.getElementById("wordCountInput");

const errorMessage = document.getElementById("errorMessage");
const dashboard = document.getElementById("dashboard");

const keywordResults = document.getElementById("keywordResults");
const keywordCount = document.getElementById("keywordCount");

let barChart = null;
let donutChart = null;


// SAMPLE TEXT

sampleBtn.addEventListener("click", () => {
    inputText.value = `
    Artificial Intelligence is transforming modern software development.
    Python is widely used for machine learning, natural language processing,
    and automation. Developers use machine learning algorithms to build
    intelligent applications. Natural language processing helps computers
    understand human language and extract meaningful information.
    `;

    updateInputStats();
    errorMessage.textContent = "";
});


// INPUT STATISTICS

function updateInputStats() {
    const text = inputText.value;

    const words = text.trim()
        ? text.trim().split(/\s+/).length
        : 0;

    charCount.textContent = `${text.length} characters`;
    wordCountInput.textContent = `${words} words`;
}

inputText.addEventListener("input", updateInputStats);


// CLEAR

clearBtn.addEventListener("click", () => {
    inputText.value = "";

    updateInputStats();

    dashboard.classList.add("hidden");
    errorMessage.textContent = "";

    if (barChart) {
        barChart.destroy();
        barChart = null;
    }

    if (donutChart) {
        donutChart.destroy();
        donutChart = null;
    }

    keywordResults.innerHTML = "";
    document.getElementById("wordCloud").innerHTML = "";
});


// EXTRACT KEYWORDS

extractBtn.addEventListener("click", async () => {

    const text = inputText.value.trim();

    errorMessage.textContent = "";

    if (!text) {
        errorMessage.textContent = "Please enter some text first.";
        return;
    }

    if (typeof Chart === "undefined") {
        errorMessage.textContent =
            "Chart.js could not load. Check your internet connection.";
        return;
    }

    extractBtn.disabled = true;
    extractBtn.innerHTML = "Analyzing...";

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
            throw new Error(
                data.error || "Keyword extraction failed."
            );
        }

        if (!Array.isArray(data.keywords)) {
            throw new Error("Invalid keyword data received.");
        }

        // Display dashboard
        dashboard.classList.remove("hidden");

        // Statistics
        displayStatistics(text, data);

        // Keyword cards
        displayKeywords(data.keywords);

        // Bar chart
        createBarChart(data.keywords);

        // Doughnut chart
        createDonutChart(data.keywords);

        // Word cloud
        createWordCloud(data.keywords);

        // Scroll to results
        dashboard.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        extractBtn.disabled = false;
        extractBtn.innerHTML = "<span>Analyze Text</span><span>→</span>";

    }
});


// TEXT STATISTICS

function displayStatistics(text, data) {

    const words = text.trim().split(/\s+/).filter(Boolean);

    const sentences = text
        .split(/[.!?]+/)
        .filter(sentence => sentence.trim().length > 0);

    document.getElementById("totalCharacters").textContent =
        text.length.toLocaleString();

    document.getElementById("totalWords").textContent =
        words.length.toLocaleString();

    document.getElementById("totalSentences").textContent =
        sentences.length.toLocaleString();

    document.getElementById("totalKeywords").textContent =
        data.total_keywords;
}


// KEYWORD CARDS

function displayKeywords(keywords) {

    keywordResults.innerHTML = "";

    keywordCount.textContent =
        `${keywords.length} Keywords`;

    if (keywords.length === 0) {

        keywordResults.textContent =
            "No keywords found. Try entering more text.";

        return;
    }

    keywords.forEach((item, index) => {

        const card = document.createElement("div");
        card.className = "keyword-item";

        const name = document.createElement("span");
        name.className = "keyword-name";
        name.textContent = `${index + 1}. ${item.keyword}`;

        const score = document.createElement("span");
        score.className = "keyword-score";
        score.textContent = `Score: ${Number(item.score).toFixed(2)}`;

        card.appendChild(name);
        card.appendChild(score);

        keywordResults.appendChild(card);

    });
}


// BAR CHART

function createBarChart(keywords) {

    const canvas = document.getElementById("barChart");

    if (barChart) {
        barChart.destroy();
    }

    const labels = keywords.map(item => item.keyword);

    const scores = keywords.map(item => Number(item.score));

    barChart = new Chart(canvas, {

        type: "bar",

        data: {
            labels: labels,

            datasets: [{
                label: "Relevance Score",

                data: scores,

                backgroundColor: "#4263eb",

                hoverBackgroundColor: "#304fc9",

                borderRadius: 6,

                barThickness: 19
            }]
        },

        options: {

            indexAxis: "y",

            responsive: true,

            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: context =>
                            `Score: ${context.parsed.x}`
                    }
                }
            },

            scales: {

                x: {
                    beginAtZero: true,

                    grid: {
                        color: "#edf0f5"
                    }
                },

                y: {
                    grid: {
                        display: false
                    },

                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                }
            }
        }
    });
}


// DOUGHNUT CHART

function createDonutChart(keywords) {

    const canvas = document.getElementById("donutChart");

    if (donutChart) {
        donutChart.destroy();
    }

    const labels = keywords.map(item => item.keyword);

    const scores = keywords.map(item => Number(item.score));

    const colors = [
        "#4263eb",
        "#7894ff",
        "#9eafff",
        "#bdcaff",
        "#d6deff",
        "#647de2",
        "#8a9de8",
        "#b1bdf0",
        "#c5d0f7",
        "#e0e6ff"
    ];

    const totalScore = scores.reduce(
        (total, score) => total + score,
        0
    );

    donutChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: labels,

            datasets: [{
                data: scores,

                backgroundColor: colors,

                borderWidth: 3,

                borderColor: "#ffffff",

                hoverOffset: 8
            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "70%",

            plugins: {

                legend: {
                    position: "bottom",

                    labels: {
                        padding: 14,
                        usePointStyle: true,
                        font: {
                            size: 10
                        }
                    }
                },

                tooltip: {
                    callbacks: {
                        label: context => {
                            const percentage = totalScore > 0
                                ? (context.raw / totalScore * 100).toFixed(1)
                                : 0;

                            return `${context.label}: ${percentage}%`;
                        }
                    }
                }
            }
        }
    });
}


// WORD CLOUD

function createWordCloud(keywords) {

    const cloud = document.getElementById("wordCloud");

    cloud.innerHTML = "";

    if (keywords.length === 0) {
        cloud.textContent = "No keywords available.";
        return;
    }

    const scores = keywords.map(item => Number(item.score));

    const minScore = Math.min(...scores);
    const maxScore = Math.max(...scores);

    keywords.forEach(item => {

        const word = document.createElement("span");

        word.className = "cloud-word";
        word.textContent = item.keyword;

        let fontSize = 16;

        if (maxScore > minScore) {

            fontSize = 16 +
                ((Number(item.score) - minScore) /
                (maxScore - minScore)) * 22;

        } else {
            fontSize = 22;
        }

        word.style.fontSize = `${fontSize}px`;

        word.style.opacity = (
            0.65 +
            (Number(item.score) / (maxScore || 1)) * 0.35
        ).toString();

        cloud.appendChild(word);

    });
}


// INITIAL STATE

updateInputStats();
