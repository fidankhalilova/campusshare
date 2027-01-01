import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createApp } from '../src/app.js';
import { fixture } from '../support/fixture.js';

// User 'a' owns the listing, user 'b' asks about it, user 'c' is a stranger.
async function start(t) {
  const f = await fixture(t);
  const listing = await f.listing('a');
  const conversation = await f.record(f.send('post', '/conversations', 'b', { listingId: listing.id }), 201);
  return { ...f, listing, conversation, path: '/conversations/' + conversation.id };
}

test('starting twice returns the same conversation', async t => {
  const f = await start(t);
  assert.deepEqual(f.conversation.participantIds, ['b', 'a']);
  assert.equal(f.conversation.listingTitle, 'Demo listing');
  const again = await f.record(f.send('post', '/conversations', 'b', { listingId: f.listing.id }), 200);
  assert.equal(again.id, f.conversation.id);
  const other = await f.record(f.send('post', '/conversations', 'c', { listingId: f.listing.id }), 201);
  assert.notEqual(other.id, f.conversation.id);
});

test('invalid conversation requests are rejected', async t => {
  const f = await start(t);
  await f.send('post', '/conversations', undefined, { listingId: f.listing.id }).expect(401);
  await f.send('post', '/conversations', 'a', { listingId: f.listing.id }).expect(403);
  await f.send('post', '/conversations', 'b', {}).expect(422);
  await f.send('post', '/conversations', 'b', { listingId: 'missing' }).expect(422);
  await f.send('post', '/conversations', 'b', { listingId: f.listing.id, transactionId: 'x' }).expect(422);
  await f.send('delete', '/listings/' + f.listing.id, 'a').expect(200);
  await f.send('post', '/conversations', 'c', { listingId: f.listing.id }).expect(409);
});

test('both transaction participants share one conversation', async t => {
  const f = await start(t);
  const period = await f.period(f.listing);
  const txn = await f.record(f.booking(f.listing, period, 'b'), 201);
  await f.send('post', '/conversations', 'c', { transactionId: txn.id }).expect(403);
  const fromProvider = await f.record(f.send('post', '/conversations', 'a', { transactionId: txn.id }), 201);
  const fromConsumer = await f.record(f.send('post', '/conversations', 'b', { transactionId: txn.id }), 200);
  assert.equal(fromProvider.id, fromConsumer.id);
  assert.notEqual(fromProvider.id, f.conversation.id);
});

test('messages are in chronological order and the newest conversation is first', async t => {
  const f = await start(t);
  const second = await f.record(f.send('post', '/conversations', 'c', { listingId: f.listing.id }), 201);
  f.setNow('2026-12-14T07:00:00Z');
  await f.send('post', '/conversations/' + second.id + '/messages', 'c', { text: 'Hi' }).expect(201);
  f.setNow('2026-12-14T08:00:00Z');
  await f.send('post', f.path + '/messages', 'b', { text: '  Is it free?  ' }).expect(201);
  f.setNow('2026-12-14T09:00:00Z');
  await f.send('post', f.path + '/messages', 'a', { text: 'Yes' }).expect(201);

  const messages = await f.record(f.send('get', f.path + '/messages', 'b'));
  assert.deepEqual(messages.map(row => [row.senderId, row.text]), [['b', 'Is it free?'], ['a', 'Yes']]);
  const list = await f.record(f.send('get', '/conversations', 'a'));
  assert.deepEqual(list.map(row => row.id), [f.conversation.id, second.id]);
  assert.equal(list[0].lastMessage.text, 'Yes');
});

test('only participants can read or write, and empty or long texts are rejected', async t => {
  const f = await start(t);
  for (const path of [f.path, f.path + '/messages']) {
    await f.send('get', path, 'c').expect(403);
    await f.send('get', path).expect(401);
  }
  await f.send('post', f.path + '/messages', 'c', { text: 'Hello' }).expect(403);
  await f.send('get', '/conversations/missing', 'a').expect(404);
  assert.deepEqual(await f.record(f.send('get', '/conversations', 'c')), []);
  for (const text of [undefined, '', '   ', 5, 'x'.repeat(2001)]) {
    await f.send('post', f.path + '/messages', 'b', { text }).expect(422);
  }
  await f.send('post', f.path + '/messages', 'b', { text: 'Hi', senderId: 'a' }).expect(422);
});

test('messages survive a restart and older data files still load', async t => {
  const f = await start(t);
  await f.send('post', f.path + '/messages', 'b', { text: 'Saved' }).expect(201);
  const restarted = await createApp({ settings: f.settings, clock: f.clock });
  assert.equal(restarted.store.read().messages[0].text, 'Saved');

  const file = join(f.settings.dataDir, 'campus-share.json');
  const old = JSON.parse(await readFile(file, 'utf8'));
  delete old.conversations;
  delete old.messages;
  await writeFile(file, JSON.stringify(old));
  const upgraded = await createApp({ settings: f.settings, clock: f.clock });
  assert.deepEqual(upgraded.store.read().conversations, []);
});
