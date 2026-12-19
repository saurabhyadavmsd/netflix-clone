/* Auth, favourites and reviews against an in-memory MongoDB
 * (mongodb-memory-server downloads a mongod binary on first run). */
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../src/app');

let mongo;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('register, favourite a title once, and review it', async () => {
  const reg = await request(app).post('/api/auth/register').send({ name: 'Saurabh', email: 's@x.com', password: 'password1' });
  expect(reg.status).toBe(201);
  const auth = { Authorization: `Bearer ${reg.body.token}` };

  for (let i = 0; i < 2; i += 1) {
    await request(app).put('/api/favourites/movie/550').set(auth).send({ title: 'Fight Club', posterPath: '/p.jpg' }).expect(204);
  }
  const favs = await request(app).get('/api/favourites').set(auth);
  expect(favs.body).toHaveLength(1);

  await request(app).put('/api/reviews/movie/550').set(auth).send({ rating: 9, text: 'Great' }).expect(200);
  await request(app).put('/api/reviews/movie/550').set(auth).send({ rating: 7, text: 'Still good' }).expect(200);
  const reviews = await request(app).get('/api/reviews/movie/550');
  expect(reviews.body.count).toBe(1);
  expect(reviews.body.average).toBe(7);
  expect(reviews.body.reviews[0].user.name).toBe('Saurabh');

  await request(app).put('/api/reviews/movie/550').set(auth).send({ rating: 11 }).expect(400);
  await request(app).delete('/api/favourites/movie/550').set(auth).expect(204);
  expect((await request(app).get('/api/favourites').set(auth)).body).toHaveLength(0);
});
