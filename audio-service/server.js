const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const fs = require("fs");
const path = require("path");

const packageDef = protoLoader.loadSync("audio.proto");
const proto = grpc.loadPackageDefinition(packageDef);

function processAudio(call, callback) {
    // Construct the path
    const filePath = path.join(__dirname, "translated.mp3");

    // DEBUG: Print exactly where we are looking
    console.log("🔍 Looking for file at:", filePath);

    fs.readFile(filePath, (err, fileBuffer) => {
        if (err) {
            console.error("❌ ERROR: File not found!", err.message);
            // Return a small buffer so the client doesn't crash, but it won't play
            return callback(null, { audio: Buffer.from("Error loading audio") });
        }

        console.log("✅ File found! Sending " + fileBuffer.length + " bytes.");
        callback(null, { audio: fileBuffer });
    });
}

const server = new grpc.Server();
server.addService(proto.AudioService.service, { ProcessAudio: processAudio });

server.bindAsync("0.0.0.0:50052", grpc.ServerCredentials.createInsecure(), () => {
    console.log("✅ Audio Service running on port 50052");
    server.start();
});