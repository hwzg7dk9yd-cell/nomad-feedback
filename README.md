# 🏹 Nomad Feedback App — Deployment Guide

> Deploy in ~10 minutes. Free forever. No credit card needed.

---

## 🚀 Option A: Deploy to Railway (Recommended — easiest)

Railway gives you a live URL + auto-deploy from GitHub for free.

### Step 1 — Upload to GitHub
1. Go to https://github.com/new and create a **private** repo called `nomad-feedback`
2. Upload all these files (drag & drop the whole folder)

### Step 2 — Deploy on Railway
1. Go to https://railway.app and sign in with GitHub
2. Click **"New Project" → "Deploy from GitHub repo"**
3. Select your `nomad-feedback` repo
4. Railway auto-detects Node.js and runs `npm start`

### Step 3 — Set your admin password (IMPORTANT!)
1. In Railway, go to your project → **Variables** tab
2. Add:
   ```
   ADMIN_PASSWORD = YourSecretPasswordHere
   PORT = 3000
   ```
3. Click **Deploy**

### Step 4 — Get your URL
- Railway gives you a URL like: `https://nomad-feedback-production.up.railway.app`
- **Share that URL** with your team for feedback
- **Your admin dashboard**: `https://your-url.up.railway.app/admin`

---

## 🌐 Option B: Deploy to Render (Also free)

1. Go to https://render.com → New → Web Service
2. Connect your GitHub repo
3. Settings:
   - **Build command**: `npm install`
   - **Start command**: `node server.js`
4. Add env vars: `ADMIN_PASSWORD` and `PORT=3000`
5. Click Deploy → get your URL

---

## 💻 Option C: Run locally (test before deploying)

```bash
# 1. Install dependencies
cd nomad-feedback
npm install

# 2. Set your password (or change the default in server.js)
export ADMIN_PASSWORD="YourPassword"

# 3. Start the server
npm start

# 4. Open in browser
# Feedback form:    http://localhost:3000
# Admin dashboard:  http://localhost:3000/admin
```

---

## 🔑 How to Access Your Feedback

### Daily use:
1. Open: `https://your-url.up.railway.app/admin`
2. Enter your `ADMIN_PASSWORD`
3. See all feedback, star ratings, and written comments

### Features in the dashboard:
- ⭐ **Average rating** and total response count
- 📊 **Rating distribution** bar chart
- 💬 **All responses** — strength + growth comments
- ⬇ **Export to CSV** — open in Excel/Google Sheets
- ✕ **Delete** any individual entry

---

## 🔗 Share This Link With Your Team

Send colleagues this message:
> "Hey team! I'd love your anonymous feedback — takes 2 mins:
> 👉 https://your-url.up.railway.app
> No names, completely anonymous!"

---

## 🔐 Security Notes

- The admin page is password-protected
- No personal data is ever collected or stored
- SQLite database is stored in `feedback.db` on the server
- Default password is `nomad2026` — **change it before going live!**

---

## 📁 File Structure

```
nomad-feedback/
├── server.js          ← Express backend + API routes
├── package.json       ← Dependencies
├── feedback.db        ← Auto-created SQLite database
└── public/
    ├── index.html     ← Feedback form (share this URL)
    └── admin.html     ← Your private dashboard
```

---

## 🆘 Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot find module 'better-sqlite3'` | Run `npm install` |
| Admin page says Unauthorized | Check your ADMIN_PASSWORD env var |
| Can't access the URL | Check Railway/Render logs for errors |
| Data lost after redeploy | On Railway, add a Volume mount for `feedback.db` |

---

*Built for the Nomad PO ✈️ · Sagittarius energy · Motor Insurance vibes*
