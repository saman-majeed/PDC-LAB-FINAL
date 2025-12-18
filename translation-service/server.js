const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const packageDef = protoLoader.loadSync("translation.proto");
const proto = grpc.loadPackageDefinition(packageDef);

// 1. HARDCODED MAPPINGS (The "Mock Database")
const mockDatabase = {
    "ur": {
        "hello": "ہیلو",
        "how are you": "آپ کیسے ہیں",
        "good morning": "صبح بخیر",
        "bye": "خدا حافظ",
        "what is your name": "آپ کا نام کیا ہے",
        "i am fine": "میں ٹھیک ہوں"
    },
    "fr": {
        "hello": "Bonjour",
        "how are you": "Comment ça va",
        "good morning": "Bonjour",
        "bye": "Au revoir"
    },
    "es": {
        "hello": "Hola",
        "how are you": "Cómo estás",
        "good morning": "Buenos días",
        "bye": "Adiós"
    }
};

function translate(call, callback) {
    // 2. Extract input
    const originalText = call.request.text;
    const targetLang = call.request.language || "ur"; // Default to Urdu if missing

    // Normalize text to lowercase for matching
    const normalizedText = originalText.toLowerCase().trim();

    console.log(`Received: "${originalText}" -> Target: ${targetLang}`);

    let translatedText = "";

    // 3. LOGIC: Check Dictionary OR Use Dummy Fallback
    if (mockDatabase[targetLang] && mockDatabase[targetLang][normalizedText]) {
        // Option A: Found in our hardcoded list
        translatedText = mockDatabase[targetLang][normalizedText];
    } else {
        // Option B: Not found (Dummy Logic as per Exam Rule)
        // We just wrap the text to show it was "processed"
        translatedText = `[${targetLang.toUpperCase()}]: ${originalText}`;
    }

    // 4. Return result
    callback(null, {
        translatedText: translatedText
    });
}

const server = new grpc.Server();
server.addService(proto.TranslationService.service, {
    TranslateText: translate
});

server.bindAsync(
    "0.0.0.0:50051",
    grpc.ServerCredentials.createInsecure(),
    () => {
        console.log("✅ Translation gRPC Service running on port 50051");
        server.start();
    }
);