const { test, before, after } = require('node:test');
const assert = require('node:assert');

const API = 'http://localhost:5000/api';
const SLOT = 30 * 60 * 1000;
const id = Date.now();
// a random future slot, so earlier runs can't interfere
let next = Math.ceil(id / SLOT) * SLOT + (1000 + Math.floor(Math.random() * 100000)) * SLOT;
const newSlot = () => new Date((next += SLOT)).toISOString();

let owner, other, roomId;

async function call(path, method = 'GET', body, token) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

async function newUser(label) {
  const user = { name: label, email: `${label}-${id}@test.com`, password: 'secret123' };
  await call('/auth/register', 'POST', user);
  const { data } = await call('/auth/login', 'POST', user);
  return { email: user.email, token: data.token };
}

before(async () => {
  owner = await newUser('owner');
  other = await newUser('other');
  roomId = (await call('/rooms', 'GET', null, owner.token)).data[0]._id;
});

after(async () => {
  for (const { token } of [owner, other]) {
    const { data } = await call('/bookings/mine', 'GET', null, token);
    for (const b of data) await call(`/bookings/${b._id}`, 'DELETE', null, token);
  }
});

test('wrong password gives 401', async () => {
  const res = await call('/auth/login', 'POST', { email: owner.email, password: 'wrong-password' });
  assert.strictEqual(res.status, 401);
});

test('two simultaneous bookings of one slot give one 201 and one 409', async () => {
  const body = { roomId, startTime: newSlot() };
  const results = await Promise.all([owner, other].map((u) => call('/bookings', 'POST', body, u.token)));
  assert.deepStrictEqual(results.map((r) => r.status).sort(), [201, 409]);
});

test("another user cannot cancel my booking (404)", async () => {
  const created = await call('/bookings', 'POST', { roomId, startTime: newSlot() }, owner.token);
  assert.strictEqual(created.status, 201);
  const res = await call(`/bookings/${created.data._id}`, 'DELETE', null, other.token);
  assert.strictEqual(res.status, 404);
});