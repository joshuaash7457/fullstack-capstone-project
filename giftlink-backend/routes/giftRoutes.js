const express = require('express');
const { ObjectId } = require('mongodb');
const { body } = require('express-validator');
const connectToDatabase = require('../models/db');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');
const logger = require('../logger');

const router = express.Router();

// Comments are still saved if the sentiment service is unavailable.
async function getSentiment(text) {
  if (!process.env.SENTIMENT_URL) return null;
  try {
    const url = `${process.env.SENTIMENT_URL}/sentiment?sentence=${encodeURIComponent(text)}`;
    const response = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(2000) });
    return response.ok ? (await response.json()).sentiment : null;
  } catch (error) {
    logger.warn({ err: error }, 'Sentiment service unavailable');
    return null;
  }
}

// GET /api/gifts - list every item
router.get('/', async (req, res) => {
  const db = await connectToDatabase();
  const gifts = await db.collection('gifts').find({}).toArray();
  res.json(gifts);
});

// GET /api/gifts/:id - show one item
router.get('/:id', async (req, res) => {
  const db = await connectToDatabase();
  const gift = await db.collection('gifts').findOne({ id: req.params.id });
  if (!gift) {
    return res.status(404).json({ error: 'Gift not found' });
  }
  res.json(gift);
});

// POST /api/gifts/:id/comments - comment on an item (login required)
router.post(
  '/:id/comments',
  requireAuth,
  body('text').isString().trim().isLength({ min: 1, max: 500 })
    .withMessage('Comments must be between 1 and 500 characters'),
  validate,
  async (req, res) => {
    const db = await connectToDatabase();
    const user = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
    if (!user) {
      return res.status(401).json({ error: 'Please log in first' });
    }

    const comment = {
      author: user.firstName,
      text: req.body.text,
      sentiment: await getSentiment(req.body.text),
      createdAt: new Date(),
    };

    // $push is atomic, so simultaneous comments never overwrite each other.
    const result = await db.collection('gifts')
      .updateOne({ id: req.params.id }, { $push: { comments: comment } });
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Gift not found' });
    }
    res.status(201).json(comment);
  }
);

module.exports = router;
