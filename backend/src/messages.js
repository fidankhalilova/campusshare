import { Router } from 'express';
import { get, ref, id, forbidden, conflict, invalid, required, fields, string, query, pageRules, paginate } from './domain.js';

// Bonus 3: messages between two users about a listing or a transaction.
export function messageRoutes({ store, clock, identity }) {
  const router = Router();

  // Express 4 does not catch errors from async functions, so we pass them to next().
  const handle = (method, path, operation) => router[method](path, async (req, res, next) => {
    try { await operation(req, res); } catch (error) { next(error); }
  });

  // Finds the conversation and checks that the current user takes part in it.
  const open = (req, db) => {
    const user = identity(req, db);
    const conversation = get(db.conversations, req.params.id);
    if (!conversation.participantIds.includes(user.id)) forbidden();
    return { user, conversation };
  };

  // Messages from the other person that this user has not read yet.
  const unread = (db, conversation, user) => db.messages.filter(row =>
    row.conversationId === conversation.id && row.senderId !== user.id && row.readAt === null);

  // What the client receives: the conversation with its title, last message and unread count.
  const view = (db, conversation, user) => {
    const messages = db.messages.filter(row => row.conversationId === conversation.id);
    return { ...conversation,
      listingTitle: get(db.listings, conversation.listingId).title,
      lastMessage: messages.at(-1) ?? null,
      unreadCount: unread(db, conversation, user).length };
  };

  handle('get', '/conversations', (req, res) => {
    const db = store.read();
    const user = identity(req, db);
    const q = query(req.query, pageRules);
    const rows = db.conversations
      .filter(row => row.participantIds.includes(user.id))
      .map(row => view(db, row, user));
    res.json(paginate(rows, q, 'updatedAt'));
  });

  handle('get', '/conversations/:id', (req, res) => {
    const db = store.read();
    const { user, conversation } = open(req, db);
    res.json({ data: view(db, conversation, user) });
  });

  // Starts a conversation, or returns the existing one, so there are no duplicates.
  handle('post', '/conversations', async (req, res) => {
    const result = await store.change(db => {
      const user = identity(req, db);
      const { listingId, transactionId } = fields(req.body, ['listingId', 'transactionId']);
      if ((listingId === undefined) === (transactionId === undefined)) {
        invalid('body', 'Send either listingId or transactionId.');
      }

      let listing, participantIds;
      if (transactionId !== undefined) {
        const transaction = ref(db.transactions, transactionId, 'transactionId');
        listing = get(db.listings, transaction.listingId);
        participantIds = [transaction.consumerId, transaction.providerId];
        if (!participantIds.includes(user.id)) forbidden();
      } else {
        listing = ref(db.listings, listingId, 'listingId');
        participantIds = [user.id, listing.providerId];
        if (user.id === listing.providerId) forbidden(); // no messages to yourself
      }

      const existing = db.conversations.find(row => row.listingId === listing.id &&
        row.transactionId === (transactionId ?? null) && participantIds.every(key => row.participantIds.includes(key)));
      if (existing) return { created: false, data: view(db, existing, user) };

      if (transactionId === undefined && listing.status === 'archived') {
        conflict('LISTING_INACTIVE', 'This listing is archived.');
      }
      const at = clock().toISOString();
      const conversation = { id: id('cnv'), listingId: listing.id, transactionId: transactionId ?? null,
        participantIds, createdAt: at, updatedAt: at };
      db.conversations.push(conversation);
      return { created: true, data: view(db, conversation, user) };
    });
    res.status(result.created ? 201 : 200).json({ data: result.data });
  });

  // Oldest message first, like in a chat.
  handle('get', '/conversations/:id/messages', (req, res) => {
    const db = store.read();
    const { conversation } = open(req, db);
    const q = query(req.query, pageRules);
    const rows = db.messages.filter(row => row.conversationId === conversation.id);
    res.json(paginate(rows, { order: 'asc', ...q }));
  });

  handle('post', '/conversations/:id/messages', async (req, res) => {
    const message = await store.change(db => {
      const { user, conversation } = open(req, db);
      const { text } = fields(req.body, ['text']);
      required(string(text), 'text'); // 1 to 2000 characters, not only spaces
      const at = clock().toISOString();
      const row = { id: id('msg'), conversationId: conversation.id, senderId: user.id,
        text: text.trim(), createdAt: at, readAt: null };
      db.messages.push(row);
      conversation.updatedAt = at; // moves the conversation to the top of the list
      return row;
    });
    res.status(201).json({ data: message });
  });

  // Marks the other person's messages as read. My own messages do not change.
  handle('patch', '/conversations/:id/read', async (req, res) => {
    const data = await store.change(db => {
      const { user, conversation } = open(req, db);
      const at = clock().toISOString();
      for (const row of unread(db, conversation, user)) row.readAt = at;
      return view(db, conversation, user);
    });
    res.json({ data });
  });

  return router;
}
