const API = "http://localhost:3000";

// Generate a random ID for this window (Simulating User A vs User B)
const myId = "User_" + Math.floor(Math.random() * 10000);
console.log("My User ID:", myId);

// Keep track of messages we have already displayed
let displayedMessageIds = new Set();

function addMessage(content, type, meta = "") {
    const chatHistory = document.getElementById("chat-history");
    const div = document.createElement("div");
    div.classList.add("message", type);
    div.innerHTML = `${content} <div class="meta">${meta}</div>`;
    chatHistory.appendChild(div);
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

// --- POLLING FUNCTION (The "Receiver" Logic) ---
async function pollMessages() {
    try {
        const res = await fetch(`${API}/get-messages`);
        const messages = await res.json();

        messages.forEach(msg => {
            // Only display if we haven't seen this ID yet
            if (!displayedMessageIds.has(msg.id)) {
                displayedMessageIds.add(msg.id);

                // Determine if I am the Sender or Receiver
                if (msg.senderId === myId) {
                    // I sent this (Show Blue, but we usually show immediately)
                    // If we already showed it immediately in sendText(), skip this.
                    // For simplicity in this demo, let's allow the polling to handle it or check duplicates carefully.
                } else {
                    // SOMEONE ELSE sent this (Show Gray + Translated)
                    if (msg.type === 'text') {
                        addMessage(msg.translated, "received", `From Other Window | ${msg.responseTime}`);
                    } else if (msg.type === 'audio') {
                        const audioHtml = `<audio controls src="${msg.audioData}"></audio>`;
                        addMessage(audioHtml, "received", `From Other Window | Size: ${msg.size}`);
                    }
                }
            }
        });
    } catch (e) {
        console.error("Polling error", e);
    }
}

// Start Polling every 2 seconds
setInterval(pollMessages, 2000);

// --- SENDING FUNCTIONS ---

async function setLanguage() {
    const language = document.getElementById("language").value;
    await fetch(`${API}/set-language`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language })
    });
    alert("Target Language Set for Receiver!");
}

async function sendText() {
    const input = document.getElementById("textMsg");
    const text = input.value;
    if (!text) return;

    // Show immediately in MY window (Blue)
    addMessage(text, "sent");
    input.value = "";

    const res = await fetch(`${API}/send-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, senderId: myId }) // Send my ID
    });

    const data = await res.json();
    displayedMessageIds.add(data.id); // Mark as seen so polling doesn't duplicate it
}

async function sendAudio() {
    try {
        const response = await fetch('./english.mp3');
        if (!response.ok) throw new Error("Missing english.mp3");
        const blob = await response.blob();

        // Show immediately in MY window (Blue)
        const sentAudioUrl = URL.createObjectURL(blob);
        addMessage(`<audio controls src="${sentAudioUrl}"></audio>`, "sent", "Sent English");

        const formData = new FormData();
        formData.append("audio", blob, "english.mp3");
        formData.append("senderId", myId); // Send my ID

        const serverRes = await fetch(`${API}/send-audio`, {
            method: "POST",
            body: formData
        });

        const data = await serverRes.json();
        displayedMessageIds.add(data.id); // Mark as seen

    } catch (error) {
        console.error(error);
        alert("Error sending audio");
    }
}