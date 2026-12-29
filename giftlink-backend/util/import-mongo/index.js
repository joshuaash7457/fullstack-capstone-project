// Loads gifts.json into MongoDB. Add --reset to replace the existing items.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });
const { MongoClient } = require('mongodb');
const { docs } = require('./gifts.json');

const url = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'giftdb';

async function loadData() {
  const client = new MongoClient(url);
  try {
    await client.connect();
    console.log('Connected successfully to server');
    const collection = client.db(dbName).collection('gifts');

    if (process.argv.includes('--reset')) {
      await collection.deleteMany({});
    }

    if ((await collection.countDocuments()) > 0) {
      console.log('Gifts already exist in the database. Use --reset to replace them.');
      return;
    }

    const { insertedCount } = await collection.insertMany(docs);
    console.log(`Inserted documents: ${insertedCount}`);
  } finally {
    await client.close();
  }
}

loadData().catch((error) => {
  console.error(error);
  process.exit(1);
});
