const express = require('express');
const { google } = require('googleapis');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Enable CORS for local development
app.use(cors());
app.use(express.json());

// Load credentials
const CREDENTIALS_PATH = path.join(__dirname, 'credentials.json');
const TOKEN_PATH = path.join(__dirname, 'token.json');

let oauth2Client = null;

// Initialize OAuth2 client
function initializeAuth() {
    if (!fs.existsSync(CREDENTIALS_PATH)) {
        console.error('❌ ERROR: credentials.json not found!');
        console.error('Please follow the setup guide to create OAuth credentials.');
        process.exit(1);
    }

    const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
    const { client_id, client_secret, redirect_uris } = credentials.installed || credentials.web;

    oauth2Client = new google.auth.OAuth2(
        client_id,
        client_secret,
        redirect_uris[0]
    );

    // Load token if it exists
    if (fs.existsSync(TOKEN_PATH)) {
        const token = JSON.parse(fs.readFileSync(TOKEN_PATH));
        oauth2Client.setCredentials(token);
        console.log('✅ Authentication token loaded');
    } else {
        console.log('⚠️  No token found. Please visit /auth to authenticate.');
    }
}

// Get authorization URL
app.get('/auth', (req, res) => {
    const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: ['https://www.googleapis.com/auth/calendar.readonly'],
    });
    
    res.send(`
        <html>
            <head><title>Authenticate Dashboard</title></head>
            <body style="font-family: sans-serif; padding: 40px; max-width: 600px; margin: 0 auto;">
                <h1>Dashboard Authentication</h1>
                <p>Click the button below to authenticate with Google Calendar:</p>
                <a href="${authUrl}" style="display: inline-block; padding: 12px 24px; background: #4285f4; color: white; text-decoration: none; border-radius: 4px; font-weight: bold;">
                    Authenticate with Google
                </a>
                <p style="margin-top: 30px; color: #666; font-size: 14px;">
                    After authentication, you'll receive a code. Copy it and visit:<br>
                    <code>/callback?code=YOUR_CODE</code>
                </p>
            </body>
        </html>
    `);
});

// OAuth callback
app.get('/callback', async (req, res) => {
    const code = req.query.code;
    
    if (!code) {
        return res.status(400).send('No code provided');
    }

    try {
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);
        
        // Save token to file
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));
        console.log('✅ Token saved successfully');
        
        res.send(`
            <html>
                <head><title>Authentication Successful</title></head>
                <body style="font-family: sans-serif; padding: 40px; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #0f9d58;">✅ Authentication Successful!</h1>
                    <p>Your dashboard is now authenticated and can access your private calendar.</p>
                    <p>You can close this window and return to your dashboard.</p>
                    <a href="/" style="display: inline-block; margin-top: 20px; padding: 12px 24px; background: #4285f4; color: white; text-decoration: none; border-radius: 4px;">
                        Return to Dashboard
                    </a>
                </body>
            </html>
        `);
    } catch (error) {
        console.error('Error getting tokens:', error);
        res.status(500).send('Authentication failed: ' + error.message);
    }
});

// API endpoint to get calendar events
app.get('/api/calendar/events', async (req, res) => {
    try {
        if (!oauth2Client || !oauth2Client.credentials.access_token) {
            return res.status(401).json({ 
                error: 'Not authenticated. Please visit /auth to authenticate.' 
            });
        }

        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
        
        const now = new Date();
        const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
        
        const response = await calendar.events.list({
            calendarId: 'primary',
            timeMin: now.toISOString(),
            timeMax: futureDate.toISOString(),
            maxResults: parseInt(req.query.maxResults) || 5,
            singleEvents: true,
            orderBy: 'startTime',
        });

        res.json(response.data);
    } catch (error) {
        console.error('Error fetching calendar events:', error.message);
        
        if (error.code === 401) {
            return res.status(401).json({ 
                error: 'Token expired. Please visit /auth to re-authenticate.' 
            });
        }
        
        res.status(500).json({ 
            error: 'Failed to fetch calendar events',
            message: error.message 
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    const isAuthenticated = oauth2Client && oauth2Client.credentials.access_token;
    res.json({
        status: 'ok',
        authenticated: isAuthenticated,
        message: isAuthenticated 
            ? 'Server is running and authenticated' 
            : 'Server is running but not authenticated. Visit /auth'
    });
});

// Serve static files (dashboard)
app.use(express.static(path.join(__dirname, '..')));

// Start server
try {
    initializeAuth();
    app.listen(PORT, () => {
        console.log('🚀 Dashboard server running!');
        console.log(`📡 Server: http://localhost:${PORT}`);
        console.log(`🔐 Auth: http://localhost:${PORT}/auth`);
        console.log(`📅 API: http://localhost:${PORT}/api/calendar/events`);
        console.log('');
        
        if (!fs.existsSync(TOKEN_PATH)) {
            console.log('⚠️  Not authenticated yet!');
            console.log(`Visit http://localhost:${PORT}/auth to authenticate`);
        }
    });
} catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
}
