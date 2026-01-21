# Quick Start Checklist - OAuth Setup

## ✅ What You've Done So Far

- [x] Installed Node.js dependencies (`npm install`)
- [x] Server code is ready

## ❌ What You Need to Do Next

### Step 1: Get OAuth Credentials from Google (10 minutes)

You need to download a `credentials.json` file from Google Cloud Console.

**Quick steps:**

1. **Go to:** https://console.cloud.google.com/

2. **Create a new project:**
   - Click the project dropdown (top left, next to "Google Cloud")
   - Click "NEW PROJECT"
   - Name: `Pi Dashboard`
   - Click "CREATE"

3. **Enable Google Calendar API:**
   - Left menu → "APIs & Services" → "Library"
   - Search for "Google Calendar API"
   - Click it → Click "ENABLE"

4. **Configure OAuth Consent Screen:**
   - Left menu → "APIs & Services" → "OAuth consent screen"
   - Choose "External" → CREATE
   - Fill in:
     - App name: `Pi Dashboard`
     - User support email: Your email
     - Developer contact: Your email
   - Click "SAVE AND CONTINUE" through all screens
   - On "Test users" screen, click "ADD USERS" and add your email
   - Click "SAVE AND CONTINUE"

5. **Create OAuth Client ID:**
   - Left menu → "APIs & Services" → "Credentials"
   - Click "+ CREATE CREDENTIALS" → "OAuth client ID"
   - Application type: **Desktop app**
   - Name: `Pi Dashboard Desktop`
   - Click "CREATE"
   - Click "DOWNLOAD JSON" button
   - Save the downloaded file

6. **Move the file to your project:**
   ```bash
   # The file will be named something like:
   # client_secret_123456789-abc.apps.googleusercontent.com.json
   
   # Rename and move it:
   cd ~/Downloads
   mv client_secret_*.json ~/projects/raspberry-pi-dashboard/server/credentials.json
   ```

### Step 2: Start the OAuth Server

Once you have `credentials.json` in place:

```bash
cd ~/projects/raspberry-pi-dashboard
just serve-oauth
```

Or manually:
```bash
cd ~/projects/raspberry-pi-dashboard/server
node server.js
```

You should see:
```
✅ Authentication token loaded
🚀 Dashboard server running!
📡 Server: http://localhost:3000
🔐 Auth: http://localhost:3000/auth
```

### Step 3: Authenticate

1. Open browser to: http://localhost:3000/auth
2. Click "Authenticate with Google"
3. Sign in with your Google account
4. Grant calendar access
5. You'll be redirected back with a success message

### Step 4: View Your Dashboard

Visit: http://localhost:3000

Your private calendar events should now appear!

---

## Need Help?

**Detailed guide:** Open `OAUTH_SETUP.md` for step-by-step screenshots descriptions

**Video alternative:** Google "create oauth credentials google cloud console" for visual guides

**Stuck?** Common issues:
- Make sure you selected "Desktop app" not "Web application"
- Make sure you added yourself as a test user
- File must be named exactly `credentials.json`

## Current Status

```bash
# Check your current status:
cd ~/projects/raspberry-pi-dashboard

# Do you have credentials?
ls -la server/credentials.json

# Try to start the server:
just serve-oauth
```
