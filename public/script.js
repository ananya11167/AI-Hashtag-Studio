const content = document.getElementById("content");
const niche = document.getElementById("niche");
const count = document.getElementById("count");

const platformButtons = document.querySelectorAll(".platform");

const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const againBtn = document.getElementById("againBtn");

const result = document.getElementById("result");
const countDisplay = document.getElementById("countDisplay");

let selectedPlatform = "";

platformButtons.forEach(button => {

    button.addEventListener("click", () => {

        platformButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedPlatform = button.dataset.platform;

    });

});

function displayHashtags(text) {

    const hashtags = text
        .split(/\s+/)
        .map(tag => tag.trim())
        .filter(tag => tag.startsWith("#"));

    result.innerHTML = "";

    const hashtagList = document.createElement("div");
    hashtagList.className = "hashtag-list";

    hashtags.forEach(tag => {

        const span = document.createElement("span");

        span.className = "hashtag";
        span.textContent = tag;

        hashtagList.appendChild(span);

    });

    result.appendChild(hashtagList);

    countDisplay.textContent =
        `${hashtags.length} tag${hashtags.length === 1 ? "" : "s"}`;

    return hashtags.join(" ");
}

async function generateHashtags() {

    if (
        content.value.trim() === "" ||
        selectedPlatform === "" ||
        niche.value.trim() === "" ||
        count.value === ""
    ) {

        alert("Please complete all fields.");

        return;
    }

    generateBtn.disabled = true;
    generateBtn.innerHTML = "Generating... <span>✦</span>";

    result.innerHTML = `
        <div class="empty-state">
            <div class="hash-symbol">#</div>
            <p>Finding your audience...</p>
            <span>AI is building your hashtag mix.</span>
        </div>
    `;

    copyBtn.style.display = "none";
    againBtn.style.display = "none";

    try {

        const response = await fetch("/generate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                content: content.value,
                platform: selectedPlatform,
                niche: niche.value,
                count: count.value

            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Failed to generate hashtags."
            );

        }

        displayHashtags(data.hashtags);

        copyBtn.style.display = "block";
        againBtn.style.display = "block";

    } catch (error) {

        console.error(error);

        result.innerHTML = `
            <div class="empty-state">
                <div class="hash-symbol">!</div>
                <p>Something went wrong.</p>
                <span>Please try again.</span>
            </div>
        `;

        alert(error.message);

    } finally {

        generateBtn.disabled = false;
        generateBtn.innerHTML =
            'Generate Hashtags <span>→</span>';

    }
}

generateBtn.addEventListener("click", generateHashtags);

againBtn.addEventListener("click", generateHashtags);

copyBtn.addEventListener("click", async () => {

    const hashtagText =
        [...document.querySelectorAll(".hashtag")]
            .map(tag => tag.textContent)
            .join(" ");

    if (!hashtagText) {
        return;
    }

    try {

        await navigator.clipboard.writeText(hashtagText);

        copyBtn.textContent = "Copied ✓";

        setTimeout(() => {
            copyBtn.textContent = "Copy All";
        }, 1800);

    } catch (error) {

        alert("Unable to copy hashtags.");

    }

});