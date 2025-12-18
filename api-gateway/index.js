const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const multer = require("multer");
const { translationClient, audioClient } = require("./grpcClients");

const app = express();

app.use(cors());
app.use(bodyParser.json());

const upload = multer({ storage: multer.memoryStorage() });

// --- MEMORY STORAGE (DATABASE SIMULATION) ---
let chatHistory = [];
let userLanguage = "ur";

// SET LANGUAGE
app.post("/set-language", (req, res) => {
    userLanguage = req.body.language;
    console.log(`Target Language set to: ${userLanguage}`);
    res.json({ message: "Language updated" });
});

// GET MESSAGES (POLLING ENDPOINT)
app.get("/get-messages", (req, res) => {
    // Send back the entire history
    res.json(chatHistory);
});

// SEND TEXT
app.post("/send-text", (req, res) => {
    const start = Date.now();
    const { text, senderId } = req.body; // We now accept senderId

    translationClient.TranslateText(
        { text: text, language: userLanguage },
        (err, response) => {
            if (err) return res.status(500).json({ error: "Error" });

            const end = Date.now();

            // Create Message Object
            const msg = {
                id: Date.now(),
                type: 'text',
                senderId: senderId,
                original: text,
                translated: response.translatedText,
                responseTime: `${end - start} ms`
            };

            // Save to History
            chatHistory.push(msg);

            res.json(msg);
        }
    );
});

// SEND AUDIO
app.post("/send-audio", upload.single("audio"), (req, res) => {
    const start = Date.now();
    const senderId = req.body.senderId;

    if (!req.file) return res.status(400).json({ error: "No file" });

    audioClient.ProcessAudio(
        { audio: req.file.buffer },
        (err, response) => {
            if (err) return res.status(500).json({ error: "Error" });

            const end = Date.now();

            const base64Audio = response.audio.toString('base64');
            const audioUrl = `data:audio/mpeg;base64,${base64Audio}`;

            const msg = {
                id: Date.now(),
                type: 'audio',
                senderId: senderId,
                audioData: audioUrl,
                size: response.audio.length,
                responseTime: `${end - start} ms`
            };

            chatHistory.push(msg);

            res.json(msg);
        }
    );
});

app.listen(3000, () => console.log("🚀 Gateway running on port 3000"));