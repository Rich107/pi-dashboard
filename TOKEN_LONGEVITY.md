# Token Longevity - Quick Answer

## How Long Until I Need to Log In Again?

**Short Answer: You should only need to authenticate ONCE, ever.**

## How It Works

The OAuth system uses two types of tokens:

### 1. Access Token
- **Lifespan:** ~1 hour
- **Purpose:** Makes actual API calls to Google Calendar
- **What happens when it expires:** Server automatically gets a new one using the refresh token
- **Your action required:** None - it's automatic

### 2. Refresh Token
- **Lifespan:** Indefinite (doesn't expire)
- **Purpose:** Gets new access tokens without re-authentication
- **Stored in:** `server/token.json` on your Pi
- **Your action required:** None - just keep the file safe

## Bottom Line

✅ **Authenticate once when you first set up the Pi**  
✅ **It works forever after that**  
✅ **No need to log in again**  
✅ **Even if Pi reboots, it still works**  

## You'll Only Need to Re-Authenticate If:

❌ You delete `server/token.json`  
❌ You revoke access at https://myaccount.google.com/permissions  
❌ You uninstall and reinstall the app in Google's authorized apps  
❌ Google detects suspicious activity (extremely rare)  

## Recommendation

**Backup your token file:**
```bash
# From your Mac, backup the token
scp pi@raspberrypi.local:~/dashboard/server/token.json ~/backup/

# If you ever lose it, just re-authenticate once to get a new one
```

## How to Check Token Status

```bash
# Visit this URL or run:
curl http://localhost:3000/health

# Should show:
{
  "status": "ok",
  "authenticated": true,
  "message": "Server is running and authenticated"
}
```

## Summary

Think of it like logging into your phone with Face ID:
- You set it up once
- It works forever
- Only stops working if you explicitly remove it or wipe your device

The OAuth refresh token is the same - **authenticate once, works indefinitely!**
