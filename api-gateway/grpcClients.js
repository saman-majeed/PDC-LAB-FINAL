const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const transDef = protoLoader.loadSync("../translation-service/translation.proto");
const audioDef = protoLoader.loadSync("../audio-service/audio.proto");

const transProto = grpc.loadPackageDefinition(transDef);
const audioProto = grpc.loadPackageDefinition(audioDef);

const translationClient = new transProto.TranslationService(
    "localhost:50051",
    grpc.credentials.createInsecure()
);

const audioClient = new audioProto.AudioService(
    "localhost:50052",
    grpc.credentials.createInsecure()
);

module.exports = { translationClient, audioClient };
