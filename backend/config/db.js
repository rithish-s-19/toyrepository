import mongoose from "mongoose";

function validateMongoUri(uri) {
  const protocol = "mongodb+srv://";
  if (!uri.startsWith(protocol)) {
    return;
  }

  const authorityStart = protocol.length;
  const suffixOffset = uri.slice(authorityStart).search(/[/?#]/);
  const authorityEnd = suffixOffset === -1 ? uri.length : authorityStart + suffixOffset;
  const authority = uri.slice(authorityStart, authorityEnd);
  const hostOffset = authority.lastIndexOf("@") + 1;
  const host = authority.slice(hostOffset);
  if (host.includes(":")) {
    throw new Error("Remove the explicit port from the mongodb+srv URI, or use mongodb:// for a server that requires a port.");
  }
}

async function connectDB() {
  const configuredUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!configuredUri) {
    throw new Error("Set MONGODB_URI or MONGO_URI before starting the server.");
  }

  validateMongoUri(configuredUri);
  await mongoose.connect(configuredUri);
  console.log("Connected to MongoDB.");
}

export default connectDB;