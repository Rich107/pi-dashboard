# How to Get Your Google Calendar API Key

## Step-by-Step Guide (5-10 minutes)

### Step 1: Go to Google Cloud Console

Visit: **https://console.cloud.google.com/**

Log in with your personal Google account (the same one with the calendar you want to display).

### Step 2: Create a New Project

1. Click the **project dropdown** at the top (next to "Google Cloud")
2. Click **"NEW PROJECT"** button (top right of the dialog)
3. Enter a project name: `Pi Dashboard` (or whatever you prefer)
4. Click **"CREATE"**
5. Wait a few seconds for the project to be created
6. Make sure your new project is selected in the dropdown

### Step 3: Enable Google Calendar API

1. In the left sidebar, click **"APIs & Services"** → **"Library"**
   - Or use the search bar at the top and type "API Library"
2. Search for **"Google Calendar API"**
3. Click on **"Google Calendar API"** from the results
4. Click the blue **"ENABLE"** button
5. Wait for it to enable (few seconds)

### Step 4: Create API Key

1. In the left sidebar, click **"APIs & Services"** → **"Credentials"**
2. Click the **"+ CREATE CREDENTIALS"** button at the top
3. Select **"API key"** from the dropdown
4. A dialog will appear with your API key - **COPY THIS KEY**
   - It will look like: `AIzaSyC-xxxxxxxxxxxxxxxxxxxxxxxxxxx`
5. Click **"CLOSE"** (or optionally restrict the key - see below)

### Step 5: (Optional but Recommended) Restrict the API Key

1. After creating the key, you'll see it in the list
2. Click the **pencil icon** (edit) next to your API key
3. Under **"Application restrictions"**:
   - Select **"HTTP referrers (web sites)"**
   - Click **"ADD AN ITEM"**
   - Add: `http://localhost:*`
   - Add another: `http://192.168.*.*` (for Pi on local network)
4. Under **"API restrictions"**:
   - Select **"Restrict key"**
   - Check only **"Google Calendar API"**
5. Click **"SAVE"** at the bottom

### Step 6: Make Your Calendar Public

Your API key can only access **public** calendars by default.

**Option A: Make Your Main Calendar Public**
1. Go to **https://calendar.google.com**
2. Find your calendar in the left sidebar under "My calendars"
3. Click the **three dots** (⋮) next to your calendar
4. Click **"Settings and sharing"**
5. Scroll down to **"Access permissions for events"**
6. Check the box: **"Make available to public"**
7. Click **"OK"** on the warning dialog

**Option B: Create a Dashboard-Only Calendar (More Private)**
1. Go to **https://calendar.google.com**
2. Click the **"+"** next to "Other calendars" in the left sidebar
3. Select **"Create new calendar"**
4. Name it: `Dashboard Display` (or whatever you prefer)
5. Click **"Create calendar"**
6. Go to the calendar's **"Settings and sharing"**
7. Check **"Make available to public"**
8. Copy the **Calendar ID** from the "Integrate calendar" section
   - It will look like: `abc123xyz@group.calendar.google.com`
9. Use this Calendar ID in your config instead of `'primary'`

### Step 7: Add API Key to Dashboard

1. Open your project: `cd raspberry-pi-dashboard`
2. Edit the config file: `nano js/config.js` (or your preferred editor)
3. Replace `YOUR_GOOGLE_API_KEY_HERE` with your actual API key:

```javascript
const CONFIG = {
    GOOGLE_CALENDAR: {
        API_KEY: 'AIzaSyC-xxxxxxxxxxxxxxxxxxxxxxxxxxx',  // Your key here
        CALENDAR_ID: 'primary',  // Or your specific calendar ID
    },
    // ... rest of config
};
```

4. Save the file

### Step 8: Test It

```bash
just check-config  # Should show ✅ Configuration looks good!
just start        # Opens dashboard in browser
```

If you see your calendar events, you're done! 🎉

## Troubleshooting

**"API key not found"**
- Make sure you copied the entire key (starts with `AIza`)
- Check for extra spaces or quotes
- API key should be inside single quotes: `'AIza...'`

**"Calendar not loading" or "403 Forbidden"**
- Make sure the calendar is set to public
- Wait a few minutes after making calendar public
- Check API key restrictions allow localhost

**"Daily limit exceeded"**
- You hit the free quota (10,000 requests/day)
- Increase `REFRESH_INTERVAL` in config.js
- Usually resets at midnight Pacific Time

**Using a specific calendar (not primary)**
1. Go to calendar settings in Google Calendar
2. Scroll to "Integrate calendar" section
3. Copy the Calendar ID (looks like an email)
4. Use it in config: `CALENDAR_ID: 'abc123@group.calendar.google.com'`

## Quick Links

- **Google Cloud Console**: https://console.cloud.google.com/
- **Google Calendar**: https://calendar.google.com
- **API Key Documentation**: https://cloud.google.com/docs/authentication/api-keys

## Security Notes

- This API key will be visible in your browser's source code
- Only use it for public calendar data
- It's safe for local network use on your Pi
- For sensitive calendars, consider the OAuth approach (more complex)
- Free tier includes 1,000,000 requests/day (more than enough)

## Cost

**It's FREE!** Google Calendar API has a generous free tier:
- 1,000,000 requests per day
- Your dashboard makes ~1,440 requests per day (every minute)
- You'd need 694 dashboards to hit the limit

---

**After you get your API key, run:**
```bash
just start
```

And your dashboard should be working!
