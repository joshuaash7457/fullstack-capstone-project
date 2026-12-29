const express = require('express');
const connectToDatabase = require('../models/db');

const router = express.Router();

const isFilled = (value) => typeof value === 'string' && value.trim() !== '';
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/search?name=&category=&condition=&age_years=
router.get('/', async (req, res) => {
  const { name, category, condition, age_years: ageYears } = req.query;
  const query = {};

  if (isFilled(name)) {
    query.name = { $regex: escapeRegex(name.trim()), $options: 'i' };
  }

  // Filter items by category
  if (isFilled(category)) {
    query.category = category;
  }

  if (isFilled(condition)) {
    query.condition = condition;
  }

  // age_years is the maximum age
  if (isFilled(ageYears)) {
    const maxAge = Number(ageYears);
    if (!Number.isFinite(maxAge) || maxAge < 0) {
      return res.status(400).json({ error: 'age_years must be a positive number' });
    }
    query.age_years = { $lte: maxAge };
  }

  const db = await connectToDatabase();
  const gifts = await db.collection('gifts').find(query).toArray();
  res.json(gifts);
});

module.exports = router;
