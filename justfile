# Raspberry Pi Dashboard - Justfile
# Run `just` to see all available commands

# Default recipe - show help
default:
    @just --list

# Start local development server on Mac
dev:
    @echo "Starting development server on http://localhost:8080"
    @echo "Press Ctrl+C to stop"
    python3 -m http.server 8080

# Start server and open browser automatically
dev-open:
    @echo "Starting development server and opening browser..."
    @open http://localhost:8080 &
    python3 -m http.server 8080

# Check if config.js has been set up
check-config:
    @echo "Checking configuration..."
    @if grep -q "AUTH_METHOD: 'oauth'" js/config.js; then \
        echo "✅ Using OAuth (private calendar)"; \
    elif grep -q "YOUR_GOOGLE_API_KEY_HERE" js/config.js; then \
        echo "❌ ERROR: Please configure your Google API key in js/config.js"; \
        echo "Or set AUTH_METHOD to 'oauth' and follow OAUTH_SETUP.md"; \
        exit 1; \
    else \
        echo "✅ Configuration looks good!"; \
    fi

# Deploy to Raspberry Pi (update with your Pi's address)
deploy PI_HOST="raspberrypi.local":
    @echo "Deploying to {{PI_HOST}}..."
    rsync -avz --exclude='.git' --exclude='node_modules' ./ pi@{{PI_HOST}}:~/dashboard/
    @echo "✅ Deployment complete!"
    @echo "SSH into your Pi and run: cd ~/dashboard && just serve-pi"

# Start server on Raspberry Pi (run this on the Pi)
serve-pi PORT="8080":
    @echo "Starting dashboard server on port {{PORT}}"
    python3 -m http.server {{PORT}}

# Install just (if not already installed)
install-just:
    @echo "Installing just via Homebrew..."
    brew install just
    @echo "✅ Just installed!"

# Check prerequisites
check-prereqs:
    @echo "Checking prerequisites..."
    @command -v python3 >/dev/null 2>&1 || { echo "❌ Python 3 not found. Install from python.org"; exit 1; }
    @echo "✅ Python 3: $(python3 --version)"
    @command -v just >/dev/null 2>&1 || { echo "⚠️  just not found. Run 'just install-just'"; }
    @echo "✅ Prerequisites check complete!"

# Validate HTML, CSS, and JS files exist
validate:
    @echo "Validating project structure..."
    @test -f index.html || { echo "❌ index.html not found"; exit 1; }
    @test -f css/styles.css || { echo "❌ css/styles.css not found"; exit 1; }
    @test -f js/config.js || { echo "❌ js/config.js not found"; exit 1; }
    @test -f js/dashboard.js || { echo "❌ js/dashboard.js not found"; exit 1; }
    @test -f js/widgets/calendar.js || { echo "❌ js/widgets/calendar.js not found"; exit 1; }
    @echo "✅ All required files present!"

# Test the dashboard (opens in browser for manual testing)
test:
    @just check-config
    @just validate
    @echo "✅ All checks passed! Opening dashboard for testing..."
    @just dev-open

# Create a backup of the current dashboard
backup:
    @echo "Creating backup..."
    @tar -czf dashboard-backup-$(date +%Y%m%d-%H%M%S).tar.gz --exclude='*.tar.gz' .
    @echo "✅ Backup created!"

# Clean up backup files
clean:
    @echo "Cleaning up backup files..."
    @rm -f *.tar.gz
    @echo "✅ Cleanup complete!"

# Setup: Install dependencies and configure
setup:
    @echo "🚀 Setting up Raspberry Pi Dashboard..."
    @just check-prereqs
    @just validate
    @echo ""
    @echo "📝 Next steps:"
    @echo "1. Get a Google Calendar API key (see README.md)"
    @echo "2. Edit js/config.js and add your API key"
    @echo "3. Run 'just dev' to start developing"
    @echo "4. Run 'just test' to validate your setup"

# Quick start - check everything and start server
start:
    @just check-config
    @just validate
    @just dev-open

# Show current configuration (without revealing full API key)
show-config:
    @echo "Current configuration:"
    @echo ""
    @echo "Auth Method: $(grep "AUTH_METHOD:" js/config.js | sed "s/.*: '\(.*\)'.*/\1/")"
    @echo "API Key: $(grep "API_KEY:" js/config.js | head -1 | sed 's/.*: '\''\(.\{4\}\).*/\1.../' )"
    @echo "Calendar ID: $(grep "CALENDAR_ID:" js/config.js | sed "s/.*: '\(.*\)'.*/\1/")"
    @echo "Refresh Interval: $(grep "REFRESH_INTERVAL:" js/config.js | sed 's/.*: \(.*\),.*/\1/')"
    @echo "Event Count: $(grep "EVENT_COUNT:" js/config.js | sed 's/.*: \(.*\),.*/\1/')"
    @echo "Alert Before (min): $(grep "ALERT_BEFORE_MINUTES:" js/config.js | sed 's/.*: \(.*\),.*/\1/')"

# ========== OAuth Backend Commands ==========

# Check if Node.js is installed
check-node:
    @echo "Checking for Node.js..."
    @command -v node >/dev/null 2>&1 || { echo "❌ Node.js not found. Install with: brew install node"; exit 1; }
    @echo "✅ Node.js: $(node --version)"
    @echo "✅ npm: $(npm --version)"

# Install server dependencies
install-server:
    @echo "Installing OAuth server dependencies..."
    cd server && npm install
    @echo "✅ Server dependencies installed!"

# Start OAuth backend server
serve-oauth PORT="3000":
    @echo "Starting OAuth backend server on port {{PORT}}..."
    @echo "Dashboard will be available at: http://localhost:{{PORT}}"
    @echo "Auth URL: http://localhost:{{PORT}}/auth"
    cd server && node server.js

# Start OAuth server in development mode (with both terminals)
start-oauth:
    @echo "🚀 Starting OAuth dashboard..."
    @just check-node
    @test -d server/node_modules || just install-server
    @echo ""
    @echo "📡 Server: http://localhost:3000"
    @echo "🔐 Auth: http://localhost:3000/auth"
    @echo "📊 Dashboard: http://localhost:3000"
    @echo ""
    @echo "If not authenticated, visit: http://localhost:3000/auth"
    @echo ""
    @open http://localhost:3000 &
    @just serve-oauth

# Check OAuth server health
check-oauth:
    @echo "Checking OAuth server status..."
    @curl -s http://localhost:3000/health | python3 -m json.tool || echo "❌ Server not running. Start with: just serve-oauth"

# Open OAuth authentication page
auth-oauth:
    @echo "Opening OAuth authentication page..."
    @open http://localhost:3000/auth

# Deploy OAuth version to Raspberry Pi
deploy-oauth PI_HOST="raspberrypi.local":
    @echo "Deploying OAuth dashboard to {{PI_HOST}}..."
    rsync -avz --exclude='.git' --exclude='node_modules' --exclude='*.tar.gz' ./ pi@{{PI_HOST}}:~/dashboard/
    @echo "✅ Deployment complete!"
    @echo ""
    @echo "Next steps:"
    @echo "1. SSH to Pi: ssh pi@{{PI_HOST}}"
    @echo "2. Install deps: cd ~/dashboard/server && npm install"
    @echo "3. Copy credentials.json to ~/dashboard/server/"
    @echo "4. Start server: cd ~/dashboard && just serve-oauth"
    @echo "5. Authenticate: visit http://{{PI_HOST}}:3000/auth"

# Setup OAuth (first time)
setup-oauth:
    @echo "🚀 Setting up OAuth authentication..."
    @just check-node
    @just install-server
    @echo ""
    @echo "✅ Server dependencies installed!"
    @echo ""
    @echo "📝 Next steps:"
    @echo "1. Follow OAUTH_SETUP.md to get OAuth credentials"
    @echo "2. Save credentials.json to server/ directory"
    @echo "3. Run 'just start-oauth' to start the server"
    @echo "4. Visit http://localhost:3000/auth to authenticate"
