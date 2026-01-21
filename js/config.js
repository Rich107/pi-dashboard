// Configuration file
const CONFIG = {
    // Authentication Method
    // 'oauth' = Use local backend server (keeps calendar private)
    // 'apikey' = Direct API calls (requires public calendar)
    AUTH_METHOD: 'oauth', // Change to 'apikey' if using public calendar
    
    // Backend API URL (for OAuth method)
    API_URL: 'http://localhost:3000/api',
    
    // Google Calendar API Configuration (for API Key method only)
    GOOGLE_CALENDAR: {
        API_KEY: 'YOUR_GOOGLE_API_KEY_HERE', // Only needed if AUTH_METHOD is 'apikey'
        CALENDAR_ID: 'primary',
    },
    
    // GCP Logs Configuration (for future use)
    GCP_LOGS: {
        API_KEY: '',
        PROJECT_ID: '',
    },
    
    // Dashboard Settings
    SETTINGS: {
        REFRESH_INTERVAL: 60000, // 1 minute in milliseconds
        EVENT_COUNT: 5, // Number of upcoming events to display
        ALERT_BEFORE_MINUTES: 5, // Alert 5 minutes before event
        TIMEZONE: Intl.DateTimeFormat().resolvedOptions().timeZone, // Auto-detect timezone
    }
};
