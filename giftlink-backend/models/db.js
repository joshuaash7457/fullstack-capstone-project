require('dotenv').config({ quiet: true });
const { MongoClient } = require('mongodb');

const url = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'giftdb';

const client = new MongoClient(url);
let dbInstance = null;

// Opens one shared connection and reuses it for every request.
async function connectToDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  await client.connect();
  const db = client.db(dbName);

  // The unique index stops two simultaneous sign-ups from sharing an email.
  await db.collection('users').createIndex({ email: 1 }, { unique: true });

  dbInstance = db;
  return dbInstance;
}

module.exports = connectToDatabase;
