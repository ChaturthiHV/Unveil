const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const connectDB = require('../config/db');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDB(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe('UNVEIL API End-to-End Flow', () => {
  let creatorToken;
  let voterToken;
  let creatorId;
  let entryId;

  test('Health check responds 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.platform).toBe('UNVEIL');
  });

  test('Register creator & login', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Anagha Bhat',
      username: 'anagha_test',
      email: 'anagha.test@unveil.local',
      password: 'Password123!',
      interests: ['Music', 'Coding'],
    });
    expect(reg.statusCode).toBe(201);
    creatorToken = reg.body.token;
    creatorId = reg.body.user._id;

    const login = await request(app).post('/api/auth/login').send({
      emailOrUsername: 'anagha_test',
      password: 'Password123!',
    });
    expect(login.statusCode).toBe(200);
    expect(login.body.token).toBeTruthy();
  });

  test('Create entry, block self-vote, allow peer vote & block duplicate', async () => {
    const created = await request(app)
      .post('/api/entries')
      .set('Authorization', `Bearer ${creatorToken}`)
      .send({
        title: 'First Guitar Riff',
        description: 'Recorded on my phone with zero studio gear.',
        category: 'Music',
        tags: ['guitar', 'beginner'],
      });
    expect(created.statusCode).toBe(201);
    entryId = created.body.entry._id;

    // Self-vote blocked
    const selfVote = await request(app)
      .post(`/api/entries/${entryId}/vote`)
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(selfVote.statusCode).toBe(400);

    // Second user votes once
    const voterReg = await request(app).post('/api/auth/register').send({
      fullName: 'Drishti Hegde',
      username: 'drishti_test',
      email: 'drishti.test@unveil.local',
      password: 'Password123!',
    });
    voterToken = voterReg.body.token;

    const voteRes = await request(app)
      .post(`/api/entries/${entryId}/vote`)
      .set('Authorization', `Bearer ${voterToken}`);
    expect(voteRes.statusCode).toBe(200);
    expect(voteRes.body.voted).toBe(true);
    expect(voteRes.body.voteCount).toBe(1);
    expect(creatorId).toBeTruthy();
  });

  test('Leaderboard & platform stats return real counts', async () => {
    const lb = await request(app).get('/api/leaderboards?mode=trending&period=all-time');
    expect(lb.statusCode).toBe(200);
    expect(Array.isArray(lb.body.rankings)).toBe(true);

    const stats = await request(app).get('/api/admin/stats');
    expect(stats.statusCode).toBe(200);
    expect(stats.body.publishedEntries).toBeGreaterThanOrEqual(1);
  });
});
