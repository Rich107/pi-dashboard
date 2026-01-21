# Quick Reference Guide

## Getting Started (5 minutes)

1. **Get Google Calendar API Key**
   - Visit: https://console.cloud.google.com/
   - Create project → Enable Calendar API → Create API Key
   
2. **Configure Dashboard**
   ```bash
   # Edit js/config.js and add your API key
   nano js/config.js  # or use your preferred editor
   ```

3. **Test Locally**
   ```bash
   just start
   # Opens http://localhost:8080 in your browser
   ```

4. **Deploy to Pi**
   ```bash
   just deploy raspberrypi.local
   ```

## Most Used Commands

```bash
just                  # Show all commands
just start           # Start dev server + open browser
just dev             # Start dev server only
just check-config    # Verify API key is set
just deploy [HOST]   # Deploy to Raspberry Pi
just backup          # Backup current state
```

## Project Structure

```
raspberry-pi-dashboard/
├── index.html                    # Main page
├── justfile                      # Command shortcuts
├── css/styles.css               # Styling
├── js/
│   ├── config.js                # ⚠️ Add API key here
│   ├── dashboard.js             # Core system
│   └── widgets/
│       ├── calendar.js          # Google Calendar
│       └── gcp-logs.js          # GCP (placeholder)
└── README.md                    # Full documentation
```

## Configuration File

Edit `js/config.js`:

```javascript
const CONFIG = {
    GOOGLE_CALENDAR: {
        API_KEY: 'AIza...',        // Your API key here
        CALENDAR_ID: 'primary',     // Or specific calendar ID
    },
    SETTINGS: {
        REFRESH_INTERVAL: 60000,    // 1 minute
        EVENT_COUNT: 5,             // Show 5 events
        ALERT_BEFORE_MINUTES: 5,    // Alert 5 min before
    }
};
```

## Alert Colors

- **White**: 5+ minutes before event (gentle pulse)
- **Yellow**: 3-5 minutes before (moderate flash)
- **Red**: 0-1 minutes before (urgent flash)

## Common Issues

**"Calendar not loading"**
- Check: `just check-config`
- Verify API key in `js/config.js`
- Make sure calendar is public

**"Command not found: just"**
```bash
brew install just
```

**"Python not found"**
```bash
brew install python3
```

## Deployment Workflow

### Local Testing
```bash
cd raspberry-pi-dashboard
just setup              # First time only
just start             # Test locally
```

### Deploy to Pi
```bash
just deploy 192.168.1.100  # Or raspberrypi.local
ssh pi@192.168.1.100
cd ~/dashboard
just serve-pi
```

### Auto-start on Pi
```bash
# On the Pi, create: /etc/systemd/system/dashboard.service
sudo systemctl enable dashboard.service
sudo systemctl start dashboard.service
```

## Adding New Widgets

1. Create `js/widgets/mywidget.js`
2. Add HTML in `index.html`
3. Include script: `<script src="js/widgets/mywidget.js"></script>`

Widget template:
```javascript
const MyWidget = {
    name: 'MyWidget',
    init() { /* Initialize */ },
    update() { /* Called every minute */ }
};
```

## Widget Ideas

- Weather forecast (OpenWeatherMap)
- System stats (CPU, RAM, temp)
- Docker container status
- News headlines (RSS)
- Stock/crypto prices
- Smart home devices
- Public transit times
- Pi-hole statistics

## Useful Links

- [Google Calendar API](https://developers.google.com/calendar/api)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Just Command Runner](https://github.com/casey/just)
- [Raspberry Pi Documentation](https://www.raspberrypi.com/documentation/)

## Screen Specs

Official Raspberry Pi 7" Touchscreen:
- Resolution: 800x480 pixels
- Size: 7 inches (155mm × 86mm)
- Interface: DSI connector

## Tips

- Use `just backup` before making changes
- Test on Mac before deploying to Pi
- Keep calendar events descriptive
- Set refresh interval based on CPU usage
- Use dedicated calendar for dashboard
- F11 for fullscreen mode
- Check browser console (F12) for errors

## Support

For issues or questions, check:
1. README.md (full documentation)
2. Browser console (F12) for errors
3. `just check-prereqs` for missing dependencies
4. `just validate` to verify files
