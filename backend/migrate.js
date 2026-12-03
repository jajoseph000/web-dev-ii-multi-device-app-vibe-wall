// Upgrades an existing vibewall_db (created by an older version of schema.sql)
// to the latest version (user accounts, likes, post titles, tags). It only ADDS tables and columns, so
// existing posts and comments are kept. Safe to run more than once.
const pool = require('./db');

async function columnExists(table, column) {
  const [rows] = await pool.query(
    `SELECT 1 FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return rows.length > 0;
}

async function addUserIdColumn(table) {
  if (await columnExists(table, 'user_id')) {
    console.log(`- ${table}.user_id already exists`);
    return;
  }
  await pool.query(`ALTER TABLE ${table} ADD COLUMN user_id INT NULL AFTER id`);
  await pool.query(
    `ALTER TABLE ${table} ADD CONSTRAINT fk_${table}_user
     FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`
  );
  console.log(`+ added ${table}.user_id`);
}

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      display_name VARCHAR(60) NOT NULL,
      username VARCHAR(30) NOT NULL UNIQUE,
      email VARCHAR(120) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
  console.log('+ users table ready');

  await addUserIdColumn('posts');

  if (await columnExists('posts', 'title')) {
    console.log('- posts.title already exists');
  } else {
    await pool.query('ALTER TABLE posts ADD COLUMN title VARCHAR(100) NULL AFTER author_name');
    console.log('+ added posts.title');
  }
  await addUserIdColumn('comments');

  await pool.query(`
    CREATE TABLE IF NOT EXISTS post_likes (
      user_id INT NOT NULL,
      post_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, post_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    )`);
  console.log('+ post_likes table ready');

  await pool.query(`
    CREATE TABLE IF NOT EXISTS post_tags (
      post_id INT NOT NULL,
      tag VARCHAR(20) NOT NULL,
      PRIMARY KEY (post_id, tag),
      INDEX idx_post_tags_tag (tag),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    )`);
  console.log('+ post_tags table ready');

  // Old versions counted every click. Reset each counter to the real number of users who liked it.
  const [synced] = await pool.query(
    'UPDATE posts p SET p.likes = (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id)'
  );
  console.log(`+ like counts synced (${synced.changedRows} post(s) corrected)`);

  console.log('Migration complete.');
}

migrate()
  .catch((err) => {
    console.error('Migration failed:', err.code || '', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
