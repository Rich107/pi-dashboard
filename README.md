# Raspberry Pi Dashboard

A modular, extensible dashboard designed for the official Raspberry Pi 7" touchscreen (800x480). Features Google Calendar integration with visual alerts, and a framework for adding custom widgets.

## Features

- **Google Calendar Integration**: Displays next 5 upcoming events
- **Visual Alerts**: Screen flashes white/yellow/red as events approach (5 minutes before)
- **Modular Design**: Easy to add new widgets
- **Optimized Display**: Designed specifically for 800x480 screen
- **Auto-refresh**: Updates every minute
- **Dark Theme**: Easy on the eyes for 24/7 display

## Project Structure

```
raspberry-pi-dashboard/
├── index.html              # Main dashboard HTML
├── css/
│   └── styles.css         # Responsive CSS for Pi screen
├── js/
│   ├── config.js          # Configuration and API keys
│   ├── dashboard.js       # Core dashboard system
│   └── widgets/
│       ├── calendar.js    # Google Calendar widget
│       └── gcp-logs.js    # GCP Logs widget (placeholder)
└── README.md
```

## Quick Start (Mac)

### Using Just (Recommended)

```bash
# Install just if you haven't already
brew install just

# Run setup to verify everything is ready
just setup

# Start development server and open in browser
just start

# Or just start the server without opening browser
just dev
```

See the [justfile commands](#justfile-commands) section below for all available commands.

### Manual Start (Mac)

```bash
cd raspberry-pi-dashboard
python3 -m http.server 8080
# Open http://localhost:8080 in your browser
```

## Setup Instructions

### Choose Your Authentication Method

**Option 1: OAuth (Private Calendar) - Recommended**
- Keeps your calendar private
- Requires Node.js backend server
- More secure
- See [OAUTH_SETUP.md](OAUTH_SETUP.md) for detailed instructions

**Quick start with OAuth:**
```bash
just setup-oauth      # Install dependencies
# Follow OAUTH_SETUP.md to get credentials.json
just start-oauth      # Start server and authenticate
```

**Option 2: API Key (Public Calendar)**
- Simpler setup
- Calendar must be public
- Good for non-sensitive events
- See [API_KEY_GUIDE.md](API_KEY_GUIDE.md) for instructions

### API Key Setup (Public Calendar)

### 1. Get a Google Calendar API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable the Google Calendar API:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"
4. Create credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy your API key
5. (Optional) Restrict the API key:
   - Click on your API key to edit
   - Under "Application restrictions", select "HTTP referrers"
   - Add `http://localhost:*` for local testing
   - Under "API restrictions", select "Restrict key" and choose "Google Calendar API"

### 2. Configure Your Calendar

**Option A: Use Your Primary Calendar (Private)**
1. Make your Google Calendar public:
   - Go to [Google Calendar](https://calendar.google.com)
   - Click the three dots next to your calendar
   - Settings and sharing > Access permissions
   - Check "Make available to public"
   
**Option B: Create a Dedicated Dashboard Calendar**
1. Create a new calendar in Google Calendar
2. Make it public (see steps above)
3. Add events to this calendar that you want displayed
4. Get the Calendar ID:
   - Calendar Settings > Integrate calendar
   - Copy the "Calendar ID"

### 3. Configure the Dashboard

**For OAuth (Private Calendar):**
```javascript
const CONFIG = {
    AUTH_METHOD: 'oauth',
    API_URL: 'http://localhost:3000/api',
    // ... rest of settings
};
```

**For API Key (Public Calendar):**
```javascript
const CONFIG = {
    AUTH_METHOD: 'apikey',
    GOOGLE_CALENDAR: {
        API_KEY: 'YOUR_API_KEY_HERE',  // Paste your API key
        CALENDAR_ID: 'primary',         // Or your specific calendar ID
    },
    SETTINGS: {
        REFRESH_INTERVAL: 60000,        // Update every minute
        EVENT_COUNT: 5,                 // Show 5 upcoming events
        ALERT_BEFORE_MINUTES: 5,        // Alert 5 minutes before events
    }
};
```

### 4. Test Locally on Mac

**Option 1: OAuth (Private Calendar)**
```bash
just setup-oauth        # First time: install Node.js dependencies
# Get OAuth credentials (see OAUTH_SETUP.md)
just start-oauth       # Start OAuth server + dashboard
# Visit http://localhost:3000/auth to authenticate
```

**Option 2: API Key (Public Calendar)**
```bash
# Check configuration and start server
just start

# Or run individual commands
just check-config   # Verify API key is set
just validate       # Check all files exist
just dev           # Start server
just dev-open      # Start server and open browser
```

### 5. Deploy to Raspberry Pi

**OAuth Method (Private Calendar):**

```bash
# Deploy files
just deploy-oauth raspberrypi.local

# SSH to Pi
ssh pi@raspberrypi.local

# Install dependencies
cd ~/dashboard/server
npm install

# Copy your credentials.json to server/ directory
# From your Mac: scp server/credentials.json pi@raspberrypi.local:~/dashboard/server/

# Start OAuth server
cd ~/dashboard
just serve-oauth

# Visit http://raspberrypi.local:3000/auth to authenticate
# Then access dashboard at: http://raspberrypi.local:3000
```

**API Key Method (Public Calendar):**

```bash
# Deploy via rsync
just deploy raspberrypi.local

# Or deploy to specific IP
just deploy 192.168.1.100

# Then SSH to Pi and start server
ssh pi@raspberrypi.local
cd ~/dashboard
python3 -m http.server 8080
```

**Method 3: Using nginx (Production)**

```bash
# Install nginx
sudo apt-get install nginx

# Copy dashboard files
sudo cp -r raspberry-pi-dashboard/* /var/www/html/

# Restart nginx
sudo systemctl restart nginx

# Navigate to: http://localhost
```

### 6. Auto-start on Boot

Create a startup script to open the dashboard in fullscreen on boot:

**Option A: Using Chromium Kiosk Mode**

Edit or create `~/.config/lxsession/LXDE-pi/autostart`:

```bash
@xset s off
@xset -dpms
@xset s noblank
@chromium-browser --kiosk --noerrdialogs --disable-infobars --disable-session-crashed-bubble http://localhost:8080
```

**Option B: Using a systemd service**

Create `/etc/systemd/system/dashboard.service`:

```ini
[Unit]
Description=Dashboard HTTP Server
After=network.target

[Service]
ExecStart=/usr/bin/python3 -m http.server 8080
WorkingDirectory=/home/pi/raspberry-pi-dashboard
Restart=always
User=pi

[Install]
WantedBy=multi-user.target
```

Enable the service:
```bash
sudo systemctl enable dashboard.service
sudo systemctl start dashboard.service
```

## Justfile Commands

The project includes a `justfile` with common commands. Run `just` or `just --list` to see all available commands.

### Development Commands

```bash
just dev                  # Start dev server on port 8080
just dev-open            # Start dev server and open browser
just start               # Check config, validate, and start with browser
just test                # Run all checks and open for testing
```

### Configuration & Validation

```bash
just check-config        # Verify API key is configured
just check-prereqs       # Check Python and other dependencies
just validate            # Verify all required files exist
just show-config         # Display current configuration
just setup               # First-time setup wizard
```

### Deployment Commands

```bash
just deploy PI_HOST      # Deploy to Raspberry Pi via rsync
                        # Example: just deploy raspberrypi.local
                        # Example: just deploy 192.168.1.100

just serve-pi PORT       # Start server on Pi (run on Pi)
                        # Example: just serve-pi 8080
```

### Utility Commands

```bash
just backup              # Create timestamped backup
just clean               # Remove backup files
```

### Example Workflow

```bash
# First time setup
cd raspberry-pi-dashboard
just setup

# Edit js/config.js with your API key

# Test locally
just start

# Deploy to Pi
just deploy raspberrypi.local

# SSH to Pi and start
ssh pi@raspberrypi.local
cd ~/dashboard
just serve-pi
```

## Alert System

The dashboard uses a color-coded alert system:

- **White Flash**: Event in 5+ minutes (gentle pulse)
- **Yellow Flash**: Event in 3-5 minutes (moderate flash)
- **Red Flash**: Event in 0-1 minutes (urgent flash)

Alerts are triggered once per event and clear after the event passes the alert window.

## Adding New Widgets

The dashboard is designed to be modular. Here's how to add a new widget:

1. **Create a new widget file** in `js/widgets/`:

```javascript
// js/widgets/my-widget.js
const MyWidget = {
    name: 'MyWidget',
    container: null,

    init() {
        this.container = document.getElementById('my-widget-container');
        this.render();
    },

    update() {
        // Called every minute
        this.fetchData();
    },

    async fetchData() {
        // Fetch your data here
    },

    render() {
        // Update the DOM
        this.container.innerHTML = '...';
    }
};
```

2. **Add HTML container** in `index.html`:

```html
<div class="widget" id="my-widget">
    <div class="widget-header">
        <h2>My Widget</h2>
    </div>
    <div class="widget-content">
        <div id="my-widget-container"></div>
    </div>
</div>
```

3. **Register the widget** in `index.html`:

```html
<script src="js/widgets/my-widget.js"></script>
```

The widget will automatically be registered and receive updates.

## Widget Ideas

Here are some ideas for additional widgets:

- **Weather**: Current conditions and forecast (OpenWeatherMap API)
- **System Stats**: CPU temp, memory usage, disk space on the Pi
- **News Feed**: Headlines from RSS feeds
- **Stock Ticker**: Real-time stock prices
- **GitHub Activity**: Your recent commits and issues
- **Home Assistant**: Smart home device status
- **Public Transit**: Next bus/train arrivals
- **Crypto Prices**: Real-time cryptocurrency prices
- **Spotify**: Currently playing track
- **ToDo List**: Tasks from Todoist or similar
- **Docker Status**: Container health and status
- **Pi-hole Stats**: Network blocking statistics

## Troubleshooting

**Calendar not loading:**
- Check browser console (F12) for errors
- Verify API key is correct in `config.js`
- Ensure calendar is public or calendar ID is correct
- Check API key restrictions in Google Cloud Console

**Screen size issues:**
- The CSS is optimized for 800x480px
- Press F11 in browser for fullscreen
- Use Chromium's kiosk mode for best results

**CORS errors:**
- Google Calendar API should work from any origin with a properly configured API key
- If using restricted HTTP referrers, ensure `localhost` is allowed

**High CPU usage:**
- Increase `REFRESH_INTERVAL` in config.js
- Disable hardware acceleration in Chromium if needed
- Consider reducing the number of events fetched

## Security Notes

- API keys are visible in client-side code
- Only use API keys (not OAuth tokens) in this setup
- Keep your calendar public or use a dedicated dashboard calendar
- Consider firewall rules to restrict dashboard access
- For production use with sensitive data, implement a backend proxy

## Contributing

To add new widgets or improve existing ones:
1. Follow the modular widget pattern
2. Keep widgets self-contained
3. Use the Dashboard utility functions for consistency
4. Test on actual Raspberry Pi hardware

## License

MIT License - Feel free to use and modify for your own projects.
