# CodeAlpha Tasks

The full-stack projects I built during my CodeAlpha web development internship.

## 1. E-commerce app (`CodeAlpha_ECommerce_App`)

An online store with product listings, product pages, a cart, orders and user accounts.

- **Backend:** Node.js, Express 5 and SQLite (`better-sqlite3`)
- **Auth:** JWT in an HTTP-only cookie, with passwords hashed by bcrypt
- **Frontend:** plain HTML, CSS and JavaScript (`frontend/`)

```bash
cd CodeAlpha_ECommerce_App
npm install
npm run dev      # API on http://localhost:5000
```

Then open `frontend/index.html`, for example with VS Code Live Server.

## 2. Social media app (`CodeAlpha_SocialMedia_App`)

A Twitter-style social network with posts, likes, comments, follows, suggested users, notifications and editable profiles.

- **Backend:** Node.js, Express 5, MongoDB with Mongoose, and Cloudinary for images
- **Frontend:** React and Vite (`frontend/`)

Create a `.env` file in `CodeAlpha_SocialMedia_App/`:

```
MONGO_URI=...
JWT_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

```bash
cd CodeAlpha_SocialMedia_App
npm install
npm run dev                          # API on http://localhost:5000
cd frontend && npm install && npm run dev
```
