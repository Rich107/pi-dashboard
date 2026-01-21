# OAuth Setup Guide (Private Calendar)

This guide will help you set up OAuth authentication so your dashboard can access your **private** Google Calendar without making it public.

## Overview

With OAuth, your calendar stays private and secure. The authentication flow works like this:

1. You authenticate **once** with your Google account
2. A secure token is stored on your Raspberry Pi (`server/token.json`)
3. Your dashboard uses this token to access your private calendar
4. The token automatically refreshes - **you won't need to re-authenticate**
5. Token is never exposed to the browser

**Token Longevity:**
- Access tokens expire after ~1 hour
- Refresh tokens do NOT expire (with offline access)
- The server automatically gets new access tokens using the refresh token
- You authenticate once and it works indefinitely
- Only need to re-authenticate if you delete `token.json` or revoke access

## Prerequisites

- Node.js installed on your Raspberry Pi (or Mac for testing)
- Access to Google Cloud Console
- 15-20 minutes for initial setup

## Step-by-Step Setup

### Step 1: Create OAuth 2.0 Credentials

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Log in with your personal Google account

2. **Create or Select Project**
   - Click project dropdown → "NEW PROJECT"
   - Name it "Pi Dashboard" → CREATE
   - Wait for project creation, then select it

3. **Enable Google Calendar API**
   - Left sidebar → "APIs & Services" → "Library"
   - Search for "Google Calendar API"
   - Click on it → Click "ENABLE"

4. **Configure OAuth Consent Screen**
   - Left sidebar → "APIs & Services" → "OAuth consent screen"
   - Select **"External"** → CREATE
   - Fill in required fields:
     - App name: `Pi Dashboard`
     - User support email: Your email
     - Developer contact: Your email
   - Click "SAVE AND CONTINUE"
   - Skip "Scopes" (click "SAVE AND CONTINUE")
   - Click "ADD USERS" and add your email address
   - Click "SAVE AND CONTINUE"
   - Review and go back to dashboard

5. **Create OAuth Client ID**
   - Left sidebar → "APIs & Services" → "Credentials"
   - Click "+ CREATE CREDENTIALS" → "OAuth client ID"
   - Application type: **"Desktop app"**
   - Name: `Pi Dashboard Desktop`
   - Click "CREATE"
   - Click "DOWNLOAD JSON" to download the credentials file
   - Save this file (it will be named something like `client_secret_*.json`)

### Step 2: Set Up the Backend Server

1. **Install Node.js** (if not already installed)
   
   On Mac:
   ```bash
   brew install node
   ```
   
   On Raspberry Pi:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Navigate to server directory**
   ```bash
   cd raspberry-pi-dashboard/server
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Add your credentials**
   - Rename your downloaded JSON file to `credentials.json`
   - Move it to the `server/` directory:
   ```bash
   mv ~/Downloads/client_secret_*.json credentials.json
   ```

### Step 3: Authenticate

1. **Start the backend server**
   ```bash
   npm start
   ```
   
   Or use just:
   ```bash
   cd ..  # Back to project root
   just serve-oauth
   ```

2. **Visit the auth URL**
   - Open browser to: http://localhost:3000/auth
   - Click "Authenticate with Google"
   - Sign in with your Google account
   - Grant permission to access your calendar
   - You'll receive a code or be redirected

3. **Complete authentication**
   - If redirected with a code in the URL, copy everything after `code=`
   - Visit: `http://localhost:3000/callback?code=PASTE_CODE_HERE`
   - You should see "Authentication Successful!"

4. **Verify authentication**
   - Visit: http://localhost:3000/health
   - Should show: `"authenticated": true`

### Step 4: Configure Dashboard

1. **Edit config.js**
   ```bash
   nano js/config.js  # or your preferred editor
   ```

2. **Set auth method to OAuth**
   ```javascript
   AUTH_METHOD: 'oauth',  // Should already be set
   API_URL: 'http://localhost:3000/api',
   ```

3. **Save the file**

### Step 5: Start Everything

**Option 1: Using just (recommended)**
```bash
# Start both server and dashboard
just start-oauth
```

**Option 2: Manual**
```bash
# Terminal 1: Start backend server
cd server
npm start

# Terminal 2: Open dashboard
# Just open index.html in browser, or:
cd ..
python3 -m http.server 8080
# Visit: http://localhost:8080
```

### Step 6: Deploy to Raspberry Pi

1. **Copy files to Pi**
   ```bash
   just deploy-oauth raspberrypi.local
   ```

2. **SSH to Pi and set up**
   ```bash
   ssh pi@raspberrypi.local
   cd ~/dashboard/server
   npm install
   
   # Copy your credentials.json to the server/ directory
   # You can use scp from your Mac:
   # scp server/credentials.json pi@raspberrypi.local:~/dashboard/server/
   ```

3. **Authenticate on the Pi**
   ```bash
   npm start
   # Visit http://raspberrypi.local:3000/auth from your Mac's browser
   # Complete authentication flow
   ```

4. **Set up auto-start** (see Auto-Start section below)

## Running the Dashboard

### On Mac (Development)

```bash
# Start OAuth server and dashboard
just start-oauth
```

### On Raspberry Pi

```bash
# Start server (will run on port 3000)
cd ~/dashboard
just serve-oauth

# Server runs in background and serves dashboard on port 3000
# Visit: http://localhost:3000
```

## Auto-Start on Raspberry Pi Boot

Create a systemd service to start the OAuth server automatically.

1. **Create service file**
   ```bash
   sudo nano /etc/systemd/system/dashboard-oauth.service
   ```

2. **Add this content**
   ```ini
   [Unit]
   Description=Dashboard OAuth Server
   After=network.target

   [Service]
   Type=simple
   User=pi
   WorkingDirectory=/home/pi/dashboard/server
   ExecStart=/usr/bin/node server.js
   Restart=always
   RestartSec=10
   Environment=NODE_ENV=production

   [Install]
   WantedBy=multi-user.target
   ```

3. **Enable and start the service**
   ```bash
   sudo systemctl enable dashboard-oauth.service
   sudo systemctl start dashboard-oauth.service
   sudo systemctl status dashboard-oauth.service
   ```

4. **Auto-open browser in kiosk mode**
   
   Edit `~/.config/lxsession/LXDE-pi/autostart`:
   ```bash
   @xset s off
   @xset -dpms
   @xset s noblank
   @chromium-browser --kiosk --noerrdialogs --disable-infobars http://localhost:3000
   ```

## Troubleshooting

**"credentials.json not found"**
- Make sure you downloaded the OAuth client credentials (not API key)
- Rename the file to `credentials.json` and place in `server/` directory

**"Not authenticated" error**
- Visit http://localhost:3000/auth to authenticate
- Make sure you granted all permissions
- Check http://localhost:3000/health to verify auth status

**"Token expired"**
- This shouldn't happen with offline access - refresh tokens auto-renew
- If it does: Visit http://localhost:3000/auth to re-authenticate
- Check that `access_type: 'offline'` is set in server.js
- Delete `token.json` and re-authenticate to get a fresh refresh token

**Server won't start**
- Check Node.js is installed: `node --version`
- Make sure you ran `npm install` in the server directory
- Check port 3000 isn't already in use: `lsof -i :3000`

**Calendar not loading**
- Check browser console (F12) for errors
- Verify server is running: http://localhost:3000/health
- Make sure AUTH_METHOD is set to 'oauth' in config.js
- Check server logs for error messages

## Security Notes

- **credentials.json** and **token.json** contain sensitive information
- Keep these files private and never commit to version control
- The `.gitignore` file is already configured to exclude them
- On the Pi, only the Pi itself can access the server (localhost)
- For extra security, the server only accepts connections from localhost
- **Backup `token.json`** - if you lose it, you'll need to re-authenticate
- Refresh tokens allow indefinite access without re-authentication
- You can revoke access anytime at: https://myaccount.google.com/permissions

## Switching Between Auth Methods

You can switch between OAuth and API Key methods:

**For Private Calendar (OAuth):**
```javascript
// In js/config.js
AUTH_METHOD: 'oauth',
```

**For Public Calendar (API Key):**
```javascript
// In js/config.js
AUTH_METHOD: 'apikey',
API_KEY: 'AIza...',  // Your API key
```

## File Reference

- `server/credentials.json` - OAuth client credentials (from Google Cloud)
- `server/token.json` - Generated after authentication (contains access/refresh tokens)
- `server/server.js` - Backend Express server
- `js/config.js` - Dashboard configuration (set AUTH_METHOD here)

## Token Management

### How Long Do Tokens Last?

**Access Token:**
- Expires after ~1 hour
- Used for actual API calls to Google Calendar
- Automatically refreshed by the server

**Refresh Token:**
- Does NOT expire (with offline access)
- Used to get new access tokens
- Stored in `server/token.json`
- Only issued once during initial authentication

**What this means:**
- Authenticate once and you're done forever (unless you revoke access)
- The server handles all token refreshing automatically
- No need to manually log in again
- Dashboard can run 24/7 without interruption

### Backing Up Your Tokens

It's a good idea to backup `server/token.json`:

```bash
# On your Pi
cp ~/dashboard/server/token.json ~/dashboard/server/token.json.backup

# Or copy to your Mac for safekeeping
scp pi@raspberrypi.local:~/dashboard/server/token.json ~/pi-dashboard-backup/
```

If you lose `token.json`, just re-authenticate once to get a new one.

### Revoking Access

To revoke the dashboard's access to your calendar:

1. Visit: https://myaccount.google.com/permissions
2. Find "Pi Dashboard" in the list
3. Click "Remove Access"
4. The dashboard will stop working until you re-authenticate

### Monitoring Token Status

Check if your authentication is working:

```bash
# Check server health
curl http://localhost:3000/health

# Should show: "authenticated": true
```

## Next Steps

After authentication is working:

1. Test the dashboard locally
2. Deploy to Raspberry Pi
3. Set up auto-start
4. Add more widgets (GCP Logs, Weather, etc.)

## Cost

**It's FREE!** OAuth doesn't change the API quotas:
- 1,000,000 requests per day
- Your dashboard makes ~1,440 requests per day
- No additional cost for OAuth authentication
