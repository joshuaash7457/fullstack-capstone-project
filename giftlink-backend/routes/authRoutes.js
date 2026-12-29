const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');
const { body } = require('express-validator');
const connectToDatabase = require('../models/db');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');
const logger = require('../logger');

const router = express.Router();

const DUPLICATE_KEY = 11000;

const createToken = (userId) =>
  jwt.sign({ user: { id: userId.toString() } }, process.env.JWT_SECRET, { expiresIn: '1d' });

const nameRule = (field, label) =>
  body(field).isString().trim().isLength({ min: 1, max: 50 }).withMessage(`${label} is required`);
const emailRule = () =>
  body('email').isString().trim().toLowerCase().isEmail().withMessage('Enter a valid email address');

// POST /api/auth/register - create an account
router.post(
  '/register',
  nameRule('firstName', 'First name'),
  nameRule('lastName', 'Last name'),
  emailRule(),
  // bcrypt only reads the first 72 bytes of a password
  body('password').isString().isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters'),
  validate,
  async (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    const db = await connectToDatabase();

    try {
      const { insertedId } = await db.collection('users').insertOne({
        firstName,
        lastName,
        email,
        password: await bcryptjs.hash(password, 10),
        createdAt: new Date(),
      });
      logger.info('User registered');
      res.status(201).json({ authtoken: createToken(insertedId), userName: firstName, userEmail: email });
    } catch (error) {
      if (error.code === DUPLICATE_KEY) {
        return res.status(409).json({ error: 'That email is already registered' });
      }
      throw error;
    }
  }
);

// POST /api/auth/login - log in to an account
router.post(
  '/login',
  emailRule(),
  body('password').isString().notEmpty().withMessage('Password is required'),
  validate,
  async (req, res) => {
    const db = await connectToDatabase();
    const user = await db.collection('users').findOne({ email: req.body.email });

    // One message for both cases, so it doesn't reveal which emails have accounts.
    if (!user || !(await bcryptjs.compare(req.body.password, user.password))) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }

    logger.info('User logged in');
    res.json({ authtoken: createToken(user._id), userName: user.firstName, userEmail: user.email });
  }
);

// PUT /api/auth/update - update the logged-in user's name
router.put(
  '/update',
  requireAuth,
  nameRule('firstName', 'First name'),
  nameRule('lastName', 'Last name'),
  validate,
  async (req, res) => {
    const { firstName, lastName } = req.body;
    const db = await connectToDatabase();
    const user = await db.collection('users').findOneAndUpdate(
      { _id: new ObjectId(req.userId) },
      { $set: { firstName, lastName, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ userName: user.firstName, lastName: user.lastName, userEmail: user.email });
  }
);

// GET /api/auth/me - the logged-in user's profile
router.get('/me', requireAuth, async (req, res) => {
  const db = await connectToDatabase();
  const user = await db.collection('users').findOne(
    { _id: new ObjectId(req.userId) },
    { projection: { _id: 0, firstName: 1, lastName: 1, email: 1 } }
  );
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

module.exports = router;
