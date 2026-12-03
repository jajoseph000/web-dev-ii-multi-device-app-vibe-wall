# VibeWall: Community Status & Shoutout Wall

VibeWall is a small social media single page application (SPA). Users create an account, sign in and post short status updates (up to 250 characters) with an optional title, a category and up to 5 tags. Other users can like a post (once each) and reply to it, and the author of a post can delete it. The layout is designed for **phones and desktops**.

| Layer    | Technology |
|----------|------------|
| Frontend | React 18 (Vite 5), Bootstrap 5.3 (components + utility classes), Bootstrap Icons |
| Backend  | Node.js, Express 5 REST API |
| Auth     | bcryptjs (password hashing) and JSON Web Tokens (JWT) |
| Database | MySQL 8 (via a `mysql2/promise` connection pool) |

**Contents**

1. [Quick start](#1-quick-start)
2. [Detailed setup guide](#2-detailed-setup-guide)
3. [What has been built](#3-what-has-been-built)
4. [How the app works (technical overview)](#4-how-the-app-works-technical-overview)
5. [Responsive design](#5-responsive-design)
6. [Use of Bootstrap](#6-use-of-bootstrap)
7. [Folder structure](#7-folder-structure)
8. [API reference](#8-api-reference)
9. [Database design](#9-database-design)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Quick start

If Node.js and MySQL are already installed and running:

```bash
# 1. Database (creates vibewall_db + demo data)
cd backend
mysql -u root -p < schema.sql

# 2. Backend (terminal 1)
copy .env.example .env        # Windows  (macOS/Linux: cp .env.example .env)
npm install
npm run dev                   # http://localhost:5000

# 3. Frontend (terminal 2)
cd ../frontend
npm install
npm run dev                   # http://localhost:5173
```

Open **http://localhost:5173** and sign in with `ayesha` / `password123`.

---

## 2. Detailed setup guide

### 2.1 Requirements

| Software | Version | Check with |
|----------|---------|-----------|
| Node.js (includes npm) | 18 or newer | `node -v` and `npm -v` |
| MySQL Server | 8.x (or MariaDB from XAMPP/WAMP) | `mysql --version` |
| A modern browser | Chrome, Edge, Firefox or Safari | |

> `node_modules` is **not** in the repository (see `.gitignore`). Every dependency is listed in the two `package.json` files, so `npm install` downloads everything needed.

### 2.2 Get the project

```bash
git clone <repository-url>
cd assigment-2-code
```

The project has two separate apps, each with its own `package.json`:

- `backend/`: the Express API that talks to MySQL
- `frontend/`: the React app (Vite dev server)

### 2.3 Start MySQL

- **XAMPP / WAMP:** open the control panel and click **Start** next to MySQL.
- **MySQL Server (Windows service):** it usually starts automatically. If not, open *Services*, find **MySQL80** and click Start.

### 2.4 Create the database

Pick **one** of the options below.

**Option A: command line (recommended)**

```bash
cd backend
mysql -u root -p < schema.sql
```

Type your MySQL password when asked (press Enter if `root` has no password, which is the XAMPP default).

**Option B: phpMyAdmin (XAMPP)**

1. Open http://localhost/phpmyadmin
2. Click the **Import** tab
3. Choose `backend/schema.sql` and click **Go**

**Option C: MySQL Workbench**

1. *File → Open SQL Script…* and choose `backend/schema.sql`
2. Click the  (Execute) button

`schema.sql` creates the `vibewall_db` database, all 5 tables and some demo data (3 users, posts, likes, tags and replies).

> `schema.sql` **drops and recreates** the VibeWall tables. Running it again deletes any posts you created.
>
> If you already have an older VibeWall database and want to keep your posts, run `npm run migrate` in `backend/` instead (after step 2.6). It only *adds* missing tables and columns, so it is safe to run more than once.

### 2.5 Configure the backend (`backend/.env`)

Copy the example file:

```bash
cd backend
copy .env.example .env        # Windows (Command Prompt / PowerShell)
cp .env.example .env          # macOS / Linux / Git Bash
```

Open `backend/.env` and fill in your MySQL details:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password     # leave empty for XAMPP's default root user
DB_NAME=vibewall_db
JWT_SECRET=any_long_random_string_here
JWT_EXPIRES_IN=7d
```

| Variable | Meaning |
|----------|---------|
| `PORT` | Port the API listens on. If you change it, also change the proxy in `frontend/vite.config.js`. |
| `DB_*` | MySQL connection details |
| `JWT_SECRET` | Secret key used to sign login tokens. Any long random text works. |
| `JWT_EXPIRES_IN` | How long a login lasts (`7d` = 7 days) |

The `.env` file is ignored by Git so passwords are never committed. Without a `.env` the backend falls back to `root` with no password and a development JWT secret (it prints a warning).

### 2.6 Install and run the backend

```bash
cd backend
npm install
npm run dev
```

You should see:

```
VibeWall API running on http://localhost:5000
Connected to MySQL database.
```

Check it in the browser: http://localhost:5000/api/health should show `{"status":"ok"}`.

If you see `Could not connect to MySQL` instead, check that MySQL is running, the details in `.env` are correct, and `schema.sql` has been imported.

| Script | What it does |
|--------|--------------|
| `npm run dev` | Starts the API with **nodemon** (auto-restarts when a file changes) |
| `npm start` | Starts the API with plain Node |
| `npm run migrate` | Upgrades an existing database without deleting posts |

Keep this terminal open.

### 2.7 Install and run the frontend

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in the browser.

| Script | What it does |
|--------|--------------|
| `npm run dev` | Starts the Vite dev server with hot reload |
| `npm run build` | Builds an optimised production version into `frontend/dist/` |
| `npm run preview` | Serves the production build locally |

The Vite dev server forwards every request that starts with `/api` to `http://localhost:5000` (see `frontend/vite.config.js`), so the frontend and backend work together without any CORS setup.

### 2.8 Test on a phone

1. Connect the phone and the computer to the **same Wi-Fi**.
2. Start the frontend with: `npm run dev -- --host`
3. Vite prints a `Network:` address such as `http://192.168.1.20:5173`. Open it on the phone.

Because of the `/api` proxy, the phone talks to the backend through the computer, so nothing else needs changing. You can also use the browser's device toolbar (Chrome DevTools → *Toggle device toolbar*, `Ctrl + Shift + M`).

### 2.9 Demo accounts (created by `schema.sql`)

| Name | Username | Email | Password |
|------|----------|-------|----------|
| Ayesha Khan | `ayesha` | ayesha@vibewall.test | `password123` |
| Bilal Ahmed | `bilal` | bilal@vibewall.test | `password123` |
| Sara Malik | `sara` | sara@vibewall.test | `password123` |

You can sign in with either the username or the email. You can also register a new account from the **Register** button.

### 2.10 Suggested things to try

1. Browse the feed while signed out, then try to like a post: the sign-in modal opens and explains why.
2. Sign in as `ayesha`, click **+ Post**, add a title, text, category and a few tags, then post.
3. Click a `#tag` on a post to filter by that tag, use the category pills, the search box and the **Newest / Most liked** sort.
4. Like a post, click again to remove the like (one like per account).
5. Open **Replies**, write a reply, and try posting the same reply twice (it is rejected).
6. Delete one of your own posts (the button only appears on your posts).
7. Resize the browser from desktop to phone width and watch the layout change (see section 5).

---

## 3. What has been built

### 3.1 Accounts and login

- **Register** with full name, username, email and password (typed twice). Passwords are stored as **bcrypt hashes**, never as plain text.
- **Sign in** with email *or* username. The login token (JWT) is saved in `localStorage`, so the user stays signed in after a page refresh.
- **Account dropdown** in the navbar with *My profile*, *New post* and *Log out*.
- **Profile modal** with name, username, email, number of posts, likes received and join date.
- If the token expires, the app signs the user out automatically and opens the sign-in modal with a message.

### 3.2 Posts

- Anyone can **read** the feed. Posting, liking and replying need an account.
- Each post has an optional **title** (max 100 characters), the status text (max 250 characters), a **category** (General, Coding, Campus Life, Design, Motivation) and up to **5 tags**.
- **Tags input:** type a tag and press Enter, comma or space to turn it into a chip. Backspace removes the last tag and pasting `react, exam ui` adds all of them at once.
- **One like per user:** the database stores one `post_likes` row per user and post. Clicking again removes the like instead of adding a second one. The UI updates instantly (optimistic update) and rolls back if the server fails.
- **Owner-only delete:** only the author sees the button, and the server also checks it (returns `403` for anyone else). A confirmation modal appears first.
- Your own posts and replies show a **"You"** badge.

### 3.3 Feed tools

- **Search** across title, text, tags and author name (debounced so the API is not called on every key press).
- **Category pills** and a clickable **#tag filter** (with an ✕ to clear it).
- **Sort** by *Newest* or *Most liked*.
- Live **post counter** in the navbar.
- Friendly **loading**, **empty** ("No matching vibes found" + Reset filters) and **server offline** (yellow banner + Retry) states.

### 3.4 Replies

- Signed-out visitors see a "Sign in to reply" box instead of the reply field.
- **Validation in the browser and on the server:** 2–255 characters, not empty or only spaces, and the same user cannot post the exact same reply twice on one post.
- Live character counter and error message under the field.

### 3.5 Modals and feedback

- **Sign in / Register modal** with tabs, show/hide password, inline errors and a notice explaining why it opened (e.g. "Sign in to like posts.").
- **New post modal**, opened from the navbar **+ Post** button or the "What's on your mind?" card.
- **Delete confirmation modal**.
- **Toast notifications** for actions like "Your status is live!", "Post deleted." and "Welcome back".
- All modals close with **Esc**, the **✕** button or a click outside, lock page scrolling, and focus the first field automatically.

---

## 4. How the app works (technical overview)

### 4.1 Frontend (React)

- `App.jsx` holds the shared state (signed-in user, posts, filters, which modal is open, toasts) and passes data and callbacks down to the components as **props**.
- Each part of the UI is its own component in `src/components/` (Navbar, FilterBar, PostCard, PostForm, Modal and so on), so each file has one job.
- **Hooks used:** `useState` for state, `useEffect` for loading data, restoring the session, debouncing the search and keyboard handling, `useCallback` for stable handlers and `useRef` for the modal panel and the dropdown.
- `api.js` is a small `fetch` wrapper. It adds the `Authorization: Bearer <token>` header, parses JSON, and throws an error with the HTTP status so the UI can react (for example, a `401` signs the user out).
- The feed is re-fetched whenever the category, tag, search, sort or signed-in user changes. Old requests are ignored if a newer one has started, so results never arrive in the wrong order.

### 4.2 Backend (Express)

- `server.js` defines the REST routes (section 8). Every route validates its input and returns JSON errors with the right HTTP status code (`400`, `401`, `403`, `404`, `409`, `503`).
- `auth.js` signs and verifies JWTs. `requireAuth` blocks routes that need a login, and `optionalAuth` lets `GET /posts` work for everyone while still knowing who is signed in (to fill `liked_by_me`).
- `db.js` creates a MySQL **connection pool**. All queries use **placeholders** (`?`), which protects against SQL injection.
- The like toggle runs inside a **transaction**, so the `likes` count always matches the rows in `post_likes`.

### 4.3 Data flow example: liking a post

1. The user clicks in `PostCard`.
2. `App.jsx` updates the post in state straight away (optimistic update).
3. `api.js` sends `PATCH /api/posts/:id/like` with the JWT.
4. Express checks the token, adds or removes the `post_likes` row in a transaction and returns `{ likes, liked }`.
5. React replaces the optimistic values with the real ones, or rolls back and shows an error toast if it failed.

---

## 5. Responsive design

The layout is **mobile-first** and uses Bootstrap's breakpoints.

| Screen | What changes |
|--------|--------------|
| **All sizes** | Sticky header (navbar + topic filter strip) stays at the top while scrolling. Buttons and inputs are at least **40px** tall for easy tapping. |
| **Phones (< 576px)** | Modals slide up from the bottom as **bottom sheets** with a grip handle. The "Like" text label hides (only the icon and count show). The reply avatar and the "Category" shortcut hide to save space. The brand subtitle and post counter hide. |
| **Tablets / small laptops (< 992px)** | The feed is full width. The **search box gets its own full-width row** under the logo. Category pills **scroll sideways** with a fade on the right edge to hint that there is more. |
| **Desktop (≥ 992px)** | One centred feed column (`col-lg-8 col-xl-7`) for comfortable reading width. The search box sits inline in the navbar. Category pills sit in one row with the sort dropdown on the right. Modals are centred dialogs. |

Other responsive details: long words and links wrap inside posts (`text-break`), names are truncated with an ellipsis instead of overflowing (`text-truncate`), and the post-form fields stack on phones and sit side by side from `sm` upwards (`col-12 col-sm-5` / `col-12 col-sm-7`).

---

## 6. Use of Bootstrap

The UI is built mainly with **Bootstrap 5.3 components and utility classes**. The custom CSS in `src/App.css` is kept small.

**Bootstrap components used**

| Component | Where |
|-----------|-------|
| `navbar`, `container` | Top navigation |
| `card` | Post cards, compose card, loading and empty states |
| `modal`, `modal-dialog-centered`, `modal-content`, `modal-header`, `modal-body`, `modal-backdrop`, `btn-close` | All modals (shown and hidden by React, so Bootstrap's JavaScript is not needed) |
| `dropdown-menu`, `dropdown-item`, `dropdown-divider` | Account menu |
| `toast-container`, `toast`, `toast-body` | Notifications |
| `nav nav-pills nav-fill` | Sign in / Register tabs |
| `input-group`, `input-group-text`, `form-control`, `form-select`, `form-label`, `is-invalid` | Search, sort, auth form, post form, tags input |
| `btn` variants (`btn-primary`, `btn-light`, `btn-outline-primary`, `btn-outline-danger`, `btn-link`, `btn-sm`) | All buttons, category pills, like / reply / delete buttons |
| `badge` | Category badge, "You" badge, post counter, tag chips, characters-left counter |
| `alert` | Error, info and "server offline" messages |
| `spinner-border` | Loading feed and submit buttons |
| Grid (`row`, `col-*`, `g-*`) | Page layout, post form, auth form, profile stats |

**Utility classes used throughout:** flexbox (`d-flex`, `align-items-*`, `justify-content-*`, `gap-*`, `flex-grow-1`, `flex-wrap`), spacing (`p-*`, `m-*`), responsive display (`d-none d-sm-inline`, `d-md-inline`, `order-lg-last`), colours (`bg-primary-subtle`, `bg-body-tertiary`, `text-body-secondary`, `text-bg-dark`), borders and rounding (`border`, `rounded-3`, `rounded-4`, `rounded-pill`), shadows (`shadow-sm`, `shadow`), text (`fw-bold`, `small`, `text-truncate`, `text-break`, `text-nowrap`) and position (`sticky-top`, `position-fixed`, `position-absolute`).

**Theme:** instead of writing custom button styles, `App.css` changes Bootstrap's own CSS variables (`--bs-primary`, `--bs-body-bg`, `--bs-border-radius` and so on) to the VibeWall indigo theme. Every Bootstrap class (`btn-primary`, `text-primary`, `bg-primary-subtle`, `nav-pills`) then uses these colours automatically.

**Custom CSS is only used for things Bootstrap has no class for:** the bottom-sheet modal on phones, the sideways-scrolling filter row with a fade, the frosted-glass header, avatar sizes, the 40px tap-target helper (`vw-tap`) and a few small animations (heart pop, modal / toast slide-in).

---

## 7. Folder structure

```
assigment-2-code/
├── .gitignore                # ignores node_modules/, .env, dist/
├── README.md                 # this file
├── backend/
│   ├── package.json          # express, mysql2, cors, dotenv, bcryptjs, jsonwebtoken, nodemon
│   ├── .env.example          # copy to .env and set the MySQL password + JWT_SECRET
│   ├── schema.sql            # FRESH install: creates the database, all tables + demo data
│   ├── migrate.js            # UPGRADE an existing database without losing posts
│   ├── db.js                 # MySQL connection pool
│   ├── auth.js               # JWT sign/verify + requireAuth / optionalAuth middleware
│   └── server.js             # Express REST API (routes, validation, error handling)
└── frontend/
    ├── package.json          # react, react-dom, bootstrap, bootstrap-icons, vite
    ├── vite.config.js        # dev server + proxy /api -> http://localhost:5000
    ├── index.html            # page shell, Google Font
    └── src/
        ├── main.jsx          # entry point: imports Bootstrap, Bootstrap Icons, App.css
        ├── App.jsx           # app state, API calls, layout, modals
        ├── App.css           # Bootstrap theme variables + the few custom styles
        ├── api.js            # fetch wrapper that attaches the login token
        ├── utils.js          # initials, avatar colours, "5m ago" times
        └── components/
            ├── Navbar.jsx        # logo, post count, search, Sign in/Register or account dropdown
            ├── FilterBar.jsx     # sticky category pills, #tag filter, Newest/Most liked sort
            ├── ComposeCard.jsx   # "What's on your mind?" card (or "Join" card when signed out)
            ├── PostForm.jsx      # composer inside the New Post modal: title, text, category, tags
            ├── TagInput.jsx      # chip-style tags input (Enter / comma to add, max 5)
            ├── PostCard.jsx      # post, like toggle, replies, owner-only delete
            ├── Modal.jsx         # reusable Bootstrap modal / phone bottom sheet
            ├── AuthModal.jsx     # Sign in + Register
            ├── ProfileModal.jsx  # profile + stats + log out
            ├── ConfirmModal.jsx  # "Delete this post?"
            └── Toasts.jsx        # Bootstrap toast notifications
```

---

## 8. API reference

Base URL: `http://localhost:5000/api`. = needs the header `Authorization: Bearer <token>`.

### Health

| Method | Endpoint | Response |
|--------|----------|----------|
| GET | `/health` | `200 { "status": "ok" }` (used to check the API is running) |

### Auth

| Method | Endpoint | Body (JSON) | Response |
|--------|----------|-------------|----------|
| POST | `/auth/register` | `{ display_name, username, email, password }` | `201 { token, user }` |
| POST | `/auth/login` | `{ login, password }` (`login` = email or username) | `200 { token, user }` |
| GET  | `/auth/me` | — | `200 { user, stats: { posts, likes_received } }` |

### Posts

| Method | Endpoint | Body (JSON) | Response |
|--------|----------|-------------|----------|
| GET | `/posts?tag=Coding&hashtag=react&search=word&sort=latest\|popular` | — | `200` posts with `tags[]`, `comments[]`, `liked_by_me`, `author_username` (`tag` = category, `hashtag` = one tag) |
| POST  | `/posts` | `{ title?, content, mood_tag, tags? }` (`tags` = array or `"a, b"`) | `201` created post |
| PATCH  | `/posts/:id/like` | — | `200 { id, likes, liked }`: likes, or unlikes if already liked |
| POST  | `/posts/:id/comments` | `{ comment_text }` (2–255 chars, no duplicates) | `201` created comment |
| DELETE  | `/posts/:id` | — | `200 { message, id }`, author only (`403` otherwise) |

`GET /posts` works without a token. Sending one makes `liked_by_me` reflect that user.

**Validation rules:** full name ≤ 60 chars · post title optional, ≤ 100 chars · username 3–30 letters/numbers/underscore · valid email · password ≥ 6 chars · status ≤ 250 chars · comment 2–255 chars, not a duplicate of your own reply on that post · category (`mood_tag`) one of `General, Coding, CampusLife, Design, Motivation` · tags: max 5, each 2–20 chars of `a-z 0-9 - _` (a leading `#` is removed, stored lowercase).

**Errors** are always JSON `{ "error": "..." }`:

| Code | Meaning |
|------|---------|
| `400` | Invalid input |
| `401` | Not signed in, wrong password or expired token |
| `403` | Not your post |
| `404` | Not found |
| `409` | Username or email already registered, or a duplicate reply |
| `503` | Database down or out of date |
| `500` | Unexpected error |

---

## 9. Database design

```
users ──< posts ──< comments
  │         │
  └──< post_likes >──┘
                   posts ──< post_tags
```

| Table | Columns | Notes |
|-------|---------|-------|
| `users` | `id`, `display_name`, `username` (unique), `email` (unique), `password_hash`, `created_at` | Passwords are bcrypt hashes |
| `posts` | `id`, `user_id` → users, `author_name`, `title` (optional), `content`, `mood_tag`, `likes`, `created_at` | `mood_tag` = category |
| `comments` | `id`, `post_id` → posts, `user_id` → users, `commenter_name`, `comment_text`, `created_at` | Replies |
| `post_likes` | (`user_id`, `post_id`) primary key | A user can like a post only once |
| `post_tags` | (`post_id`, `tag`) primary key + index on `tag` | Max 5 tags per post |

All foreign keys use `ON DELETE CASCADE`, so deleting a post also removes its replies, likes and tags.

---

## 10. Troubleshooting

| Problem | Fix |
|---------|-----|
| Yellow banner "Cannot reach the server" | The backend is not running. Run `npm run dev` in `backend/`. |
| `'mysql' is not recognized as an internal or external command` | MySQL's `bin` folder is not on your PATH. Use phpMyAdmin or MySQL Workbench (section 2.4, options B/C), or run it with the full path, e.g. `C:\xampp\mysql\bin\mysql -u root -p < schema.sql`. |
| `ECONNREFUSED` in the backend terminal | MySQL is not running. Start it (XAMPP → MySQL → Start). |
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER` / `DB_PASSWORD` in `backend/.env`. |
| `ER_BAD_DB_ERROR: Unknown database 'vibewall_db'` | The database has not been created yet. Import `schema.sql` (section 2.4). |
| "Database is out of date. Run `npm run migrate`" | Your tables are from an older schema. Run `npm run migrate` (keeps posts) or re-import `schema.sql` (fresh start). |
| `Route GET /api/auth/me not found` | An old backend is still running. Stop it (`Ctrl + C`) and start it again. |
| Can't delete an old post | Posts created before accounts existed have no owner. Re-import `schema.sql` for a clean start. |
| Port 5000 or 5173 already in use | Change `PORT` in `backend/.env` **and** the proxy target in `frontend/vite.config.js`. Vite picks the next free port automatically if 5173 is busy. |
| `npm install` fails | Check `node -v` is 18 or newer, delete `node_modules` and `package-lock.json` in that folder, then run `npm install` again. |
| Phone can't open the site | Make sure you started Vite with `npm run dev -- --host`, both devices are on the same Wi-Fi, and Windows Firewall allows Node.js. |
