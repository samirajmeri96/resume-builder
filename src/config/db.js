/*
 * config/db.js — MongoDB connection management.
 *
 * Connects once at startup (with retry, since Mongo may boot slower than the
 * app) and exposes accessors for the shared database/collection handles.
 */
const { MongoClient, ObjectId } = require("mongodb");

const MONGO_URL = process.env.MONGO_URL || "mongodb://mongo:27017";
const MONGO_DB = process.env.MONGO_DB || "resume_builder";

let client = null;
let db = null;

async function connect() {
  client = new MongoClient(MONGO_URL);
  const maxAttempts = 30;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await client.connect();
      await client.db(MONGO_DB).command({ ping: 1 });
      break;
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      console.log(`MongoDB not ready (attempt ${attempt}/${maxAttempts}); retrying in 2s…`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  db = client.db(MONGO_DB);
  await db.collection("resumes").createIndex({ updatedAt: -1 });
  console.log(`✅ Connected to MongoDB at ${MONGO_URL}/${MONGO_DB}`);
}

function getDb() {
  if (!db) throw new Error("Database not connected yet");
  return db;
}

function getResumes() {
  return getDb().collection("resumes");
}

async function close() {
  if (client) await client.close();
}

module.exports = { connect, getDb, getResumes, close, ObjectId };
