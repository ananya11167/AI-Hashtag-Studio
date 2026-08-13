const express = require("express");
const dotenv = require("dotenv");
const Groq = require("groq-sdk");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.use(express.json());
app.use(express.static("public"));

app.post("/generate", async (req, res) => {

    try {

        const { content, platform, niche, count } = req.body;

        if (!content || !platform || !niche || !count) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields."
            });
        }

        const prompt = `
You are an expert social media hashtag strategist.

Generate ${count} highly relevant hashtags for the following content.

Content:
${content}

Platform:
${platform}

Niche:
${niche}

Requirements:
- Make hashtags relevant to the content.
- Mix popular, niche, and specific hashtags.
- Avoid irrelevant or spammy hashtags.
- Do not number the hashtags.
- Return ONLY the hashtags.
- Put each hashtag on a separate line.
`;

        const completion = await groq.chat.completions.create({

            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],

            model: "llama-3.1-8b-instant",
            temperature: 0.7

        });

        res.json({

            success: true,

            hashtags: completion.choices[0].message.content

        });

    } catch (error) {

        console.error("Groq Error:", error);

        res.status(500).json({

            success: false,

            message: "Failed to generate hashtags."

        });

    }

});

app.get("/", (req, res) => {

    res.sendFile(__dirname + "/public/index.html");

});

app.listen(PORT, () => {

    console.log(`✨ AI Hashtag Generator running on http://localhost:${PORT}`);

});
