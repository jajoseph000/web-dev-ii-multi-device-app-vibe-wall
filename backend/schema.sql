-- =========================================================
-- VibeWall database schema + seed data (fresh install)
-- WARNING: this drops and recreates all VibeWall tables.
-- To upgrade an existing database without losing posts,
-- run `npm run migrate` in the backend folder instead.
-- =========================================================
CREATE DATABASE IF NOT EXISTS vibewall_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vibewall_db;

DROP TABLE IF EXISTS post_tags;
DROP TABLE IF EXISTS post_likes;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(60) NOT NULL,
  username VARCHAR(30) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  author_name VARCHAR(60) NOT NULL,
  title VARCHAR(100) NULL,
  content TEXT NOT NULL,
  mood_tag VARCHAR(30) DEFAULT 'General',
  likes INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NULL,
  commenter_name VARCHAR(60) NOT NULL,
  comment_text VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- One row per (user, post) so each user can like a post only once.
-- posts.likes is kept equal to the number of rows here.
CREATE TABLE post_likes (
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, post_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- Free-form tags on a post (e.g. #react, #exam), max 5 per post
CREATE TABLE post_tags (
  post_id INT NOT NULL,
  tag VARCHAR(20) NOT NULL,
  PRIMARY KEY (post_id, tag),
  INDEX idx_post_tags_tag (tag),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- Demo users (password for all of them: password123)
INSERT INTO users (display_name, username, email, password_hash) VALUES
('Ayesha Khan', 'ayesha', 'ayesha@vibewall.test', '$2b$10$mnGCes4B8v43O5Kx3bDVHOHoI.R/sYQU14Lu6bEqumD2q0JLBG4k2'),
('Bilal Ahmed', 'bilal', 'bilal@vibewall.test', '$2b$10$mnGCes4B8v43O5Kx3bDVHOHoI.R/sYQU14Lu6bEqumD2q0JLBG4k2'),
('Sara Malik', 'sara', 'sara@vibewall.test', '$2b$10$mnGCes4B8v43O5Kx3bDVHOHoI.R/sYQU14Lu6bEqumD2q0JLBG4k2');

-- Seed posts
INSERT INTO posts (user_id, author_name, title, content, mood_tag, likes, created_at) VALUES
(1, 'Ayesha Khan', 'CORS bug finally fixed', 'Finally fixed that CORS bug after 3 hours. The answer was one missing header. Coffee earned!', 'Coding', 1, NOW() - INTERVAL 2 HOUR),
(2, 'Bilal Ahmed', 'Study group at 5pm?', 'Library is packed today — finals week energy is real. Anyone up for a study group at 5pm in Block C?', 'CampusLife', 1, NOW() - INTERVAL 1 HOUR),
(3, 'Sara Malik', 'Monday motivation', 'Small steps every day add up. You do not have to be great to start, but you have to start to be great.', 'Motivation', 2, NOW() - INTERVAL 20 MINUTE);

INSERT INTO post_likes (user_id, post_id) VALUES
(2, 1), (1, 2), (1, 3), (2, 3);

INSERT INTO post_tags (post_id, tag) VALUES
(1, 'cors'), (1, 'express'), (1, 'debugging'),
(2, 'finals'), (2, 'studygroup'),
(3, 'mindset');

-- Seed comments
INSERT INTO comments (post_id, user_id, commenter_name, comment_text) VALUES
(1, 2, 'Bilal Ahmed', 'Classic CORS! Which header was it — Access-Control-Allow-Origin?'),
(2, 3, 'Sara Malik', 'Count me in! I will bring my DBMS notes.');
