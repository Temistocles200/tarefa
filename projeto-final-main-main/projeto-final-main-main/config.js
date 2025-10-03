import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
const PORT = 3000;

const BASE = "http://localhost/projeto-final-main-main";

app.use(cors());
app.use(express.json());

const ELEVENLABS_API_KEY = "sk_05bfd72fed3f09babb3bae330dbcacaefeefe8a77136f1b5";

app.post("/generate-audio", async (req, res) => {
    const { text, voiceId = "pNInz6obpgDQGcFmaJgB", modelId = "eleven_monolingual_v1" } = req.body;

    try {
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: "POST",
            headers: {
                "Accept": "audio/mpeg",
                "Content-Type": "application/json",
                "xi-api-key": ELEVENLABS_API_KEY
            },
            body: JSON.stringify({
                text: text,
                model_id: modelId,
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.5
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            return res.status(response.status).send({ error: errorText });
        }

        const audioBuffer = await response.arrayBuffer();
        res.setHeader("Content-Type", "audio/mpeg");
        res.send(Buffer.from(audioBuffer));
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Proxy rodando em http://localhost:${PORT}`);
});
