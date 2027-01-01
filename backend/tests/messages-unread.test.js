import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from '../support/fixture.js';

// User 'b' sends two messages to the listing owner 'a'.
async function start(t) {
  const f = await fixture(t);
  const listing = await f.listing('a');
  const conversation = await f.record(f.send('post', '/conversations', 'b', { listingId: listing.id }), 201);
  const path = '/conversations/' + conversation.id;
  for (const text of ['Hello', 'Is it free?']) await f.send('post', path + '/messages', 'b', { text }).expect(201);
  const unreadFor = async user => (await f.record(f.send('get', path, user))).unreadCount;
  return { ...f, path, unreadFor };
}

test('only the receiver has unread messages', async t => {
  const f = await start(t);
  assert.equal(await f.unreadFor('a'), 2);
  assert.equal(await f.unreadFor('b'), 0);
  const list = await f.record(f.send('get', '/conversations', 'a'));
  assert.equal(list[0].unreadCount, 2);
});

test('reading messages does not mark them, the read endpoint does', async t => {
  const f = await start(t);
  await f.send('get', f.path + '/messages', 'a').expect(200);
  assert.equal(await f.unreadFor('a'), 2);
  const result = await f.record(f.send('patch', f.path + '/read', 'a'));
  assert.equal(result.unreadCount, 0);
  const messages = await f.record(f.send('get', f.path + '/messages', 'a'));
  assert.ok(messages.every(row => row.readAt !== null));
});

test('the sender cannot mark their own messages as read', async t => {
  const f = await start(t);
  await f.send('patch', f.path + '/read', 'b').expect(200);
  assert.equal(await f.unreadFor('a'), 2);
});

test('marking again keeps the first read time, and new messages are unread again', async t => {
  const f = await start(t);
  await f.send('patch', f.path + '/read', 'a').expect(200);
  f.setNow('2026-12-14T10:00:00Z');
  await f.send('patch', f.path + '/read', 'a').expect(200);
  const messages = await f.record(f.send('get', f.path + '/messages', 'a'));
  assert.ok(messages.every(row => row.readAt === '2026-12-14T06:00:00.000Z'));
  await f.send('post', f.path + '/messages', 'b', { text: 'Any news?' }).expect(201);
  assert.equal(await f.unreadFor('a'), 1);
});

test('strangers cannot mark messages as read', async t => {
  const f = await start(t);
  await f.send('patch', f.path + '/read', 'c').expect(403);
  await f.send('patch', f.path + '/read').expect(401);
  await f.send('patch', '/conversations/missing/read', 'a').expect(404);
});
