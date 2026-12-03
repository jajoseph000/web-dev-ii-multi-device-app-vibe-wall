const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const pool = require('./db');
const { signToken, requireAuth, optionalAuth } = require('./auth');

const app = express();
const PORT = process.env.PORT || 5000;

const MOOD_TAGS = ['General', 'Coding', 'CampusLife', 'Design', 'Motivation'];
const MAX_NAME = 60;
const MAX_TITLE = 100;
const MAX_CONTENT = 250;
const MAX_COMMENT = 255;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,30}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.use(cors());
app.use(express.json());

// ---------- helpers ----------
const clean = (value) => (typeof value === 'string' ? value.trim() : '');

const parseId = (raw) => {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const badRequest = (res, message) => res.status(400).json({ error: message });

const publicUser = (u) => ({
  id: u.id,
  display_name: u.display_name,
  username: u.username,
  email: u.email,
  created_at: u.created_at,
});

async function findUserById(id) {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

// ---------- health ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ---------- auth ----------
// POST /api/auth/register
app.post('/api/auth/register', async (req, res, next) => {
  try {
    console.log(req,"resquest");
    console.log(res,"response");
    console.log(next,"next");
    const display_name = clean(req.body?.display_name);
    const username = clean(req.body?.username).toLowerCase();
    const email = clean(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!display_name) return badRequest(res, 'Full name is required.');
    if (display_name.length > MAX_NAME)
      return badRequest(res, `Full name must be at most ${MAX_NAME} characters.`);
    if (!USERNAME_RE.test(username))
      return badRequest(res, 'Username must be 3-30 characters: letters, numbers or underscore.');
    if (!EMAIL_RE.test(email) || email.length > 120)
      return badRequest(res, 'Please enter a valid email address.');
    if (password.length < 6) return badRequest(res, 'Password must be at least 6 characters.');

    const [existing] = await pool.query(
      'SELECT username, email FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    if (existing.length) {
      const taken = existing[0].email === email ? 'email' : 'username';
      return res.status(409).json({ error: `That ${taken} is already registered.` });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (display_name, username, email, password_hash) VALUES (?, ?, ?, ?)',
      [display_name, username, email, password_hash]
    );
    const user = await findUserById(result.insertId);

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login  (login = email or username)
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const login = clean(req.body?.login).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!login || !password) return badRequest(res, 'Email/username and password are required.');

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? OR username = ?', [
      login,
      login,
    ]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Incorrect email/username or password.' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });

    const [[stats]] = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM posts WHERE user_id = ?) AS posts,
         (SELECT COUNT(*) FROM post_likes pl JOIN posts p ON p.id = pl.post_id WHERE p.user_id = ?) AS likes_received`,
      [user.id, user.id]
    );

    res.json({
      user: publicUser(user),
      stats: { posts: Number(stats.posts), likes_received: Number(stats.likes_received) },
    });
  } catch (err) {
    next(err);
  }
});

// ---------- posts ----------
const MAX_TAGS = 5;
const TAG_RE = /^[a-z0-9_-]{2,20}$/;
const MIN_COMMENT = 2;

// Accepts ["react", "#Exam"] or "react, #exam help" and returns clean, unique, lowercase tags.
// Returns { tags } or { error }.
function parseTags(raw) {
  if (raw === undefined || raw === null || raw === '') return { tags: [] };
  const list = Array.isArray(raw) ? raw : String(raw).split(/[\s,]+/);
  const tags = [];
  for (const item of list) {
    if (typeof item !== 'string') return { error: 'Tags must be text.' };
    const tag = item.trim().replace(/^#+/, '').toLowerCase();
    if (!tag) continue;
    if (!TAG_RE.test(tag)) {
      return { error: `Tag "${item.trim()}" is invalid. Use 2-20 letters, numbers, - or _.` };
    }
    if (!tags.includes(tag)) tags.push(tag);
  }
  if (tags.length > MAX_TAGS) return { error: `You can add at most ${MAX_TAGS} tags.` };
  return { tags };
}

// Loads comments + tags for a list of posts and shapes the JSON the frontend expects
async function attachDetails(posts) {
  if (posts.length === 0) return [];
  const ids = posts.map((p) => p.id);

  const [comments] = await pool.query(
    'SELECT * FROM comments WHERE post_id IN (?) ORDER BY created_at ASC, id ASC',
    [ids]
  );
  const [tagRows] = await pool.query(
    'SELECT post_id, tag FROM post_tags WHERE post_id IN (?) ORDER BY tag',
    [ids]
  );

  const commentsByPost = {};
  for (const c of comments) (commentsByPost[c.post_id] ||= []).push(c);
  const tagsByPost = {};
  for (const t of tagRows) (tagsByPost[t.post_id] ||= []).push(t.tag);

  return posts.map((p) => ({
    ...p,
    likes: Number(p.likes),
    liked_by_me: Boolean(p.liked_by_me),
    tags: tagsByPost[p.id] || [],
    comments: commentsByPost[p.id] || [],
  }));
}

// Likes are always counted from post_likes (one row per user), never trusted from a counter
const POST_SELECT = `
  SELECT p.id, p.user_id, p.author_name, p.title, p.content, p.mood_tag, p.created_at,
         u.username AS author_username,
         (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS likes,
         EXISTS(SELECT 1 FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = ?) AS liked_by_me
  FROM posts p
  LEFT JOIN users u ON u.id = p.user_id`;

// GET /api/posts?tag=Coding&hashtag=react&search=keyword&sort=latest|popular
//   tag     = category (General, Coding, ...)
//   hashtag = one of the free-form tags added to posts
app.get('/api/posts', optionalAuth, async (req, res, next) => {
  try {
    const category = clean(req.query.tag);
    const hashtag = clean(req.query.hashtag).replace(/^#+/, '').toLowerCase();
    const search = clean(req.query.search);
    const viewerId = req.user?.id || 0;
    const orderBy =
      clean(req.query.sort) === 'popular'
        ? 'likes DESC, p.created_at DESC, p.id DESC'
        : 'p.created_at DESC, p.id DESC';

    const conditions = [];
    const params = [viewerId];

    if (category && category !== 'All') {
      conditions.push('p.mood_tag = ?');
      params.push(category);
    }
    if (hashtag) {
      conditions.push('EXISTS(SELECT 1 FROM post_tags t WHERE t.post_id = p.id AND t.tag = ?)');
      params.push(hashtag);
    }
    if (search) {
      const like = `%${search}%`;
      conditions.push(`(p.title LIKE ? OR p.content LIKE ? OR p.author_name LIKE ?
        OR EXISTS(SELECT 1 FROM post_tags t WHERE t.post_id = p.id AND t.tag LIKE ?))`);
      params.push(like, like, like, `%${search.replace(/^#+/, '').toLowerCase()}%`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [posts] = await pool.query(`${POST_SELECT} ${where} ORDER BY ${orderBy}`, params);

    res.json(await attachDetails(posts));
  } catch (err) {
    next(err);
  }
});

// POST /api/posts  { title?, content, mood_tag, tags? }  (signed-in users only; author comes from the token)
app.post('/api/posts', requireAuth, async (req, res, next) => {
  let conn;
  try {
    const title = clean(req.body?.title);
    const content = clean(req.body?.content);
    const mood_tag = clean(req.body?.mood_tag) || 'General';

    if (title.length > MAX_TITLE)
      return badRequest(res, `Title must be at most ${MAX_TITLE} characters.`);
    if (!content) return badRequest(res, 'Please write something before posting.');
    if (content.length > MAX_CONTENT)
      return badRequest(res, `Post must be at most ${MAX_CONTENT} characters.`);
    if (!MOOD_TAGS.includes(mood_tag))
      return badRequest(res, `Category must be one of: ${MOOD_TAGS.join(', ')}.`);

    const parsed = parseTags(req.body?.tags);
    if (parsed.error) return badRequest(res, parsed.error);

    const user = await findUserById(req.user.id);
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });

    conn = await pool.getConnection();
    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO posts (user_id, author_name, title, content, mood_tag) VALUES (?, ?, ?, ?, ?)',
      [user.id, user.display_name, title || null, content, mood_tag]
    );
    if (parsed.tags.length) {
      await conn.query('INSERT INTO post_tags (post_id, tag) VALUES ?', [
        parsed.tags.map((t) => [result.insertId, t]),
      ]);
    }
    await conn.commit();

    const [rows] = await pool.query(`${POST_SELECT} WHERE p.id = ?`, [user.id, result.insertId]);
    const [created] = await attachDetails(rows);
    res.status(201).json(created);
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    next(err);
  } finally {
    if (conn) conn.release();
  }
});

// PATCH /api/posts/:id/like
// One like per user per post (enforced by the post_likes primary key).
// Calling it again removes that user's like (unlike), so a user can never add more than one.
app.patch('/api/posts/:id/like', requireAuth, async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return badRequest(res, 'Invalid post id.');

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [posts] = await conn.query('SELECT id FROM posts WHERE id = ? FOR UPDATE', [id]);
    if (posts.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Post not found.' });
    }

    const [inserted] = await conn.query(
      'INSERT IGNORE INTO post_likes (user_id, post_id) VALUES (?, ?)',
      [req.user.id, id]
    );
    const liked = inserted.affectedRows === 1;
    if (!liked) {
      await conn.query('DELETE FROM post_likes WHERE user_id = ? AND post_id = ?', [req.user.id, id]);
    }

    // Keep the stored counter in sync with the real number of likes
    const [[{ total }]] = await conn.query(
      'SELECT COUNT(*) AS total FROM post_likes WHERE post_id = ?',
      [id]
    );
    await conn.query('UPDATE posts SET likes = ? WHERE id = ?', [total, id]);
    await conn.commit();

    res.json({ id, likes: Number(total), liked });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    next(err);
  } finally {
    if (conn) conn.release();
  }
});

// POST /api/posts/:id/comments  { comment_text }  (signed-in users only)
app.post('/api/posts/:id/comments', requireAuth, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return badRequest(res, 'Invalid post id.');

    // Collapse repeated spaces/new lines so "   " or "a     b" can't slip through
    const comment_text = clean(req.body?.comment_text).replace(/\s+/g, ' ');
    if (!comment_text) return badRequest(res, 'Please write a reply first.');
    if (comment_text.length < MIN_COMMENT)
      return badRequest(res, `Reply must be at least ${MIN_COMMENT} characters.`);
    if (comment_text.length > MAX_COMMENT)
      return badRequest(res, `Reply must be at most ${MAX_COMMENT} characters.`);

    const [posts] = await pool.query('SELECT id FROM posts WHERE id = ?', [id]);
    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const user = await findUserById(req.user.id);
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });

    // Block posting the exact same reply twice on the same post
    const [dupes] = await pool.query(
      'SELECT id FROM comments WHERE post_id = ? AND user_id = ? AND comment_text = ? LIMIT 1',
      [id, user.id, comment_text]
    );
    if (dupes.length) {
      return res.status(409).json({ error: 'You already posted this reply.' });
    }

    const [result] = await pool.query(
      'INSERT INTO comments (post_id, user_id, commenter_name, comment_text) VALUES (?, ?, ?, ?)',
      [id, user.id, user.display_name, comment_text]
    );
    const [rows] = await pool.query('SELECT * FROM comments WHERE id = ?', [result.insertId]);

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/posts/:id  (only the author can delete)
app.delete('/api/posts/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return badRequest(res, 'Invalid post id.');

    const [rows] = await pool.query('SELECT user_id FROM posts WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    if (rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }

    await pool.query('DELETE FROM posts WHERE id = ?', [id]);
    res.json({ message: `Post ${id} deleted successfully.`, id });
  } catch (err) {
    next(err);
  }
});

// ---------- 404 + error handling ----------
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  if (['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(err.code)) {
    console.error('[VibeWall DB error]', err.code, err.message);
    return res.status(503).json({
      error: 'Database unavailable. Check that MySQL is running and schema.sql has been imported.',
    });
  }
  if (['ER_NO_SUCH_TABLE', 'ER_BAD_FIELD_ERROR'].includes(err.code)) {
    console.error('[VibeWall DB error]', err.code, err.message);
    return res.status(503).json({
      error: 'Database is out of date. Run `npm run migrate` in the backend folder.',
    });
  }
  console.error('[VibeWall API error]', err);
  res.status(500).json({ error: 'Internal server error. Please try again later.' });
});

app.listen(PORT, async () => {
  console.log(`VibeWall API running on http://localhost:${PORT}`);
  try {
    await pool.query('SELECT 1');
    console.log('Connected to MySQL database.');
  } catch (err) {
    console.error('Could not connect to MySQL:', err.code || err.message);
    console.error('Check your backend/.env settings and that schema.sql has been imported.');
  }
});
