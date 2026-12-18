import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-signing-secret-not-for-production';

const mongoServer = await MongoMemoryServer.create();
process.env.MONGO_URI = mongoServer.getUri();
await mongoose.connect(process.env.MONGO_URI);

const [{ default: app }, { default: User }, { default: Ticket }, { default: Comment }] =
  await Promise.all([
    import('../app.js'),
    import('../models/User.js'),
    import('../models/Ticket.js'),
    import('../models/Comment.js'),
  ]);

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Ticket.deleteMany({}),
    Comment.deleteMany({}),
  ]);
});

async function createUser({ name, email, role = 'customer' }) {
  const response = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'secure-password-123' })
    .expect(201);

  if (role === 'customer') {
    return { ...response.body.user, token: null };
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  user.role = role;
  await user.save();
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'secure-password-123' })
    .expect(200);

  return { ...login.body.user, token: login.body.token };
}

async function authenticate(user) {
  if (user.token) return user.token;

  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: 'secure-password-123' })
    .expect(200);

  user.token = response.body.token;
  return user.token;
}

async function createTicketFor(customer, overrides = {}) {
  const token = await authenticate(customer);
  const response = await request(app)
    .post('/api/tickets')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Unable to access workspace',
      description: 'The workspace does not load.',
      category: 'Technical',
      ...overrides,
    })
    .expect(201);

  return response.body.ticket;
}

describe('authentication API', () => {
  it('registers a customer without exposing a password hash', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test Customer', email: 'customer@example.test', password: 'secure-password-123' })
      .expect(201);

    assert.equal(response.body.user.role, 'customer');
    assert.equal(response.body.user.email, 'customer@example.test');
    assert.equal('password' in response.body.user, false);
    assert.equal(JSON.stringify(response.body).includes('$2'), false);
  });

  it('rejects duplicate email addresses', async () => {
    await createUser({ name: 'One', email: 'duplicate@example.test' });

    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Two', email: 'DUPLICATE@example.test', password: 'secure-password-123' })
      .expect(409);

    assert.match(response.body.message, /already exists/i);
  });

  it('logs in and rejects an incorrect password without revealing account existence', async () => {
    await createUser({ name: 'Login User', email: 'login@example.test' });

    const success = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.test', password: 'secure-password-123' })
      .expect(200);

    assert.ok(success.body.token);
    assert.equal('password' in success.body.user, false);
    assert.equal(JSON.stringify(success.body).includes('$2'), false);

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.test', password: 'wrong-password-123' })
      .expect(401);
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'missing@example.test', password: 'wrong-password-123' })
      .expect(401);
    assert.deepEqual(wrongPassword.body, unknownEmail.body);
  });

  it('protects the profile endpoint and returns a password-free profile for a valid token', async () => {
    const user = await createUser({ name: 'Profile User', email: 'profile@example.test' });
    const token = await authenticate(user);

    await request(app).get('/api/auth/me').expect(401);
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    assert.equal(response.body.user.email, user.email);
    assert.equal('password' in response.body.user, false);
    assert.equal(JSON.stringify(response.body).includes('$2'), false);
  });
});

describe('ticket API role permissions', () => {
  it('allows customers to create and view only their own tickets', async () => {
    const customer = await createUser({ name: 'First Customer', email: 'first@example.test' });
    const otherCustomer = await createUser({ name: 'Second Customer', email: 'second@example.test' });
    const ticket = await createTicketFor(customer);
    const token = await authenticate(customer);
    const otherToken = await authenticate(otherCustomer);

    const list = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.equal(list.body.tickets.length, 1);
    assert.equal(list.body.tickets[0]._id, ticket._id);

    await request(app)
      .get(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(404);
  });

  it('prevents customers from updating ticket status or priority', async () => {
    const customer = await createUser({ name: 'Ticket Owner', email: 'owner@example.test' });
    const ticket = await createTicketFor(customer);
    const token = await authenticate(customer);

    await request(app)
      .patch(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'resolved', priority: 'urgent' })
      .expect(403);
  });

  it('lets agents see unassigned tickets, update them, and assign them to themselves', async () => {
    const customer = await createUser({ name: 'Requester', email: 'requester@example.test' });
    const agent = await createUser({ name: 'Support Agent', email: 'agent@example.test', role: 'agent' });
    const ticket = await createTicketFor(customer);
    const token = await authenticate(agent);

    const list = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.equal(list.body.tickets.some((item) => item._id === ticket._id), true);

    const updated = await request(app)
      .patch(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'in_progress', priority: 'high', assignedAgent: agent.id })
      .expect(200);

    assert.equal(updated.body.ticket.status, 'in_progress');
    assert.equal(updated.body.ticket.priority, 'high');
    assert.equal(updated.body.ticket.assignedAgent._id, agent.id);
  });

  it('lets admins view all tickets and update status and priority', async () => {
    const customer = await createUser({ name: 'Admin Test Customer', email: 'admin-customer@example.test' });
    const admin = await createUser({ name: 'Support Admin', email: 'admin@example.test', role: 'admin' });
    const ticket = await createTicketFor(customer);
    const token = await authenticate(admin);

    const list = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.equal(list.body.tickets.length, 1);

    const updated = await request(app)
      .patch(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'resolved', priority: 'urgent' })
      .expect(200);

    assert.equal(updated.body.ticket.status, 'resolved');
    assert.equal(updated.body.ticket.priority, 'urgent');
  });
});

describe('ticket comments API permissions', () => {
  it('allows a customer to comment on their own ticket and derives the author from the token', async () => {
    const customer = await createUser({ name: 'Comment Owner', email: 'comment-owner@example.test' });
    const attacker = await createUser({ name: 'Spoofed Author', email: 'spoof@example.test' });
    const ticket = await createTicketFor(customer);
    const customerToken = await authenticate(customer);
    const response = await request(app)
      .post(`/api/tickets/${ticket._id}/comments`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ message: 'Please help with this request.', author: attacker.id })
      .expect(400);

    assert.match(response.body.message, /unsupported field/i);

    const created = await request(app)
      .post(`/api/tickets/${ticket._id}/comments`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ message: 'Please help with this request.' })
      .expect(201);

    assert.equal(created.body.comment.author._id, customer.id);
    assert.equal(created.body.comment.author.name, customer.name);
    assert.equal('password' in created.body.comment.author, false);
  });

  it('denies another customer and allows the assigned agent to comment', async () => {
    const customer = await createUser({ name: 'Ticket Customer', email: 'comment-customer@example.test' });
    const otherCustomer = await createUser({ name: 'Other Customer', email: 'other-comment@example.test' });
    const agent = await createUser({ name: 'Assigned Agent', email: 'assigned@example.test', role: 'agent' });
    const ticket = await createTicketFor(customer);
    const assignedTicket = await request(app)
      .patch(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${await authenticate(agent)}`)
      .send({ assignedAgent: agent.id })
      .expect(200);
    const otherToken = await authenticate(otherCustomer);

    await request(app)
      .post(`/api/tickets/${ticket._id}/comments`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ message: 'Unauthorized comment.' })
      .expect(404);

    const agentResponse = await request(app)
      .post(`/api/tickets/${assignedTicket.body.ticket._id}/comments`)
      .set('Authorization', `Bearer ${await authenticate(agent)}`)
      .send({ message: 'I am looking into this.' })
      .expect(201);

    assert.equal(agentResponse.body.comment.author._id, agent.id);
    const listed = await request(app)
      .get(`/api/tickets/${ticket._id}/comments`)
      .set('Authorization', `Bearer ${await authenticate(customer)}`)
      .expect(200);
    assert.equal(listed.body.comments[0].author.name, agent.name);
    assert.equal('password' in listed.body.comments[0].author, false);
  });
});
