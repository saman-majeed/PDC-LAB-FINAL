const axios = require("axios");

async function run() {
    await axios.post("http://localhost:3000/set-language", {
        language: "ur"
    });

    const textRes = await axios.post("http://localhost:3000/send-text", {
        text: "Hello"
    });

    console.log("TEXT RESPONSE:", textRes.data);

    const audioRes = await axios.post("http://localhost:3000/send-audio");
    console.log("AUDIO RESPONSE:", audioRes.data);
}

run();
