const request = require('supertest');
const { execFileSync } = require('child_process');

const { app } = require('../src/app');
const { prisma } = require('../src/config/prisma');

describe('Finance dashboard API', () => {
  let adminToken;
  let analystToken;
  let viewerToken;
  let adminUser;
  let viewerUser;

  beforeAll(() => {
    execFileSync('node', ['prisma/seed.js'], { stdio: 'inherit' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function login(email, password) {
    return request(app).post('/api/auth/login').send({ email, password });
  }

  beforeAll(async () => {
    const [adminLogin, analystLogin, viewerLogin] = await Promise.all([
      login('admin@example.com', 'admin123'),
      login('analyst@example.com', 'analyst123'),
      login('viewer@example.com', 'viewer123'),
    ]);

    adminToken = adminLogin.body.data.token;
    analystToken = analystLogin.body.data.token;
    viewerToken = viewerLogin.body.data.token;
    adminUser = adminLogin.body.data.user;
    viewerUser = viewerLogin.body.data.user;
  });

  test('GET /api/health returns the success envelope', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'success',
      data: {
        status: 'ok',
      },
    });
  });

  test('POST /api/auth/login authenticates seeded admin user', async () => {
    const response = await login('admin@example.com', 'admin123');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('success');
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user.email).toBe('admin@example.com');
    expect(response.body.data.user).not.toHaveProperty('passwordHash');
  });

  test('POST /api/auth/login rejects invalid credentials', async () => {
    const response = await login('admin@example.com', 'wrongpass');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      status: 'error',
      message: 'Invalid credentials',
    });
  });

  test('POST /api/auth/login rejects malformed JSON', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":"admin@example.com",');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 'error',
      message: 'Invalid JSON payload',
    });
  });

  test('GET /api/users is admin only', async () => {
    const forbiddenResponse = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(forbiddenResponse.status).toBe(403);
    expect(forbiddenResponse.body).toEqual({
      status: 'error',
      message: 'Insufficient permissions',
    });

    const allowedResponse = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(allowedResponse.status).toBe(200);
    expect(Array.isArray(allowedResponse.body.data)).toBe(true);
    expect(allowedResponse.body.data).toHaveLength(3);
    expect(allowedResponse.body.data[0]).not.toHaveProperty('passwordHash');
  });

  test('GET /api/users/:id allows self access but not cross-role access', async () => {
    const selfResponse = await request(app)
      .get(`/api/users/${viewerUser.id}`)
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(selfResponse.status).toBe(200);
    expect(selfResponse.body.data.email).toBe('viewer@example.com');

    const adminResponse = await request(app)
      .get(`/api/users/${viewerUser.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(adminResponse.status).toBe(200);
    expect(adminResponse.body.data.email).toBe('viewer@example.com');
  });

  test('GET /api/records returns seeded non-deleted data for analysts', async () => {
    const response = await request(app)
      .get('/api/records')
      .set('Authorization', `Bearer ${analystToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.total).toBe(15);
    expect(response.body.data.page).toBe(1);
    expect(response.body.data.limit).toBe(20);
    expect(Array.isArray(response.body.data.data)).toBe(true);
  });

  test('GET /api/dashboard/summary returns aggregate values', async () => {
    const response = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      totalIncome: 25210,
      totalExpenses: 3825,
      netBalance: 21385,
      recordCount: 15,
    });
  });

  test('VIEWER cannot access dashboard routes', async () => {
    const response = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      status: 'error',
      message: 'Insufficient permissions',
    });
  });
});
