process.env.DB_NAME = `giftdb_test_${process.pid}`;
process.env.JWT_SECRET = 'test-secret';
process.env.LOG_LEVEL = 'silent';
delete process.env.SENTIMENT_URL;

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');
const connectToDatabase = require('../models/db');
const { docs } = require('../util/import-mongo/gifts.json');

const user = { firstName: 'Ada', lastName: 'Park', email: 'ada@example.com', password: 'correct-horse' };
let token;

before(async () => {
  const db = await connectToDatabase();
  await db.collection('gifts').insertMany(structuredClone(docs));
});

after(async () => {
  const db = await connectToDatabase();
  await db.dropDatabase();
  await db.client.close();
});

test('lists all 16 gifts', async () => {
  const res = await request(app).get('/api/gifts').expect(200);
  assert.equal(res.body.length, 16);
});

test('returns one gift, or 404', async () => {
  const res = await request(app).get(`/api/gifts/${docs[0].id}`).expect(200);
  assert.equal(res.body.name, docs[0].name);
  await request(app).get('/api/gifts/nope').expect(404);
});

test('filters by category, name and age', async () => {
  const kitchen = await request(app).get('/api/search?category=Kitchen').expect(200);
  assert.ok(kitchen.body.length > 0);
  assert.ok(kitchen.body.every((gift) => gift.category === 'Kitchen'));

  const byName = await request(app).get('/api/search?name=LAMP').expect(200);
  assert.ok(byName.body.length > 0);

  const byAge = await request(app).get('/api/search?age_years=1').expect(200);
  assert.ok(byAge.body.length > 0 && byAge.body.every((gift) => gift.age_years <= 1));

  const special = await request(app).get('/api/search?name=.*').expect(200);
  assert.equal(special.body.length, 0);
  await request(app).get('/api/search?age_years=old').expect(400);
});

test('registers once, even with simultaneous requests', async () => {
  const results = await Promise.all([1, 2].map(() => request(app).post('/api/auth/register').send(user)));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  await request(app).post('/api/auth/register').send({ ...user, email: 'nope' }).expect(400);
});

test('logs in with the right password only', async () => {
  const res = await request(app).post('/api/auth/login').send(user).expect(200);
  token = res.body.authtoken;
  assert.ok(token);
  await request(app).post('/api/auth/login').send({ ...user, password: 'wrong' }).expect(401);
  await request(app).post('/api/auth/login').send({ email: { $ne: '' }, password: 'x' }).expect(400);
});

test('updates the profile only when logged in', async () => {
  const name = { firstName: 'Grace', lastName: 'Park' };
  await request(app).put('/api/auth/update').send(name).expect(401);
  await request(app).put('/api/auth/update').set('Authorization', `Bearer ${token}`).send(name).expect(200);
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`).expect(200);
  assert.deepEqual(me.body, { ...name, email: user.email });
});

test('saves simultaneous comments', async () => {
  const url = `/api/gifts/${docs[0].id}`;
  await request(app).post(`${url}/comments`).send({ text: 'Hi' }).expect(401);
  await Promise.all(['One', 'Two', 'Three'].map((text) =>
    request(app).post(`${url}/comments`).set('Authorization', `Bearer ${token}`).send({ text }).expect(201)));
  const gift = await request(app).get(url).expect(200);
  assert.equal(gift.body.comments.length, 3);
  assert.equal(gift.body.comments[0].author, 'Grace');
});
