// Google Calendar Widget
const CalendarWidget = {
    name: 'CalendarWidget',
    container: null,
    events: [],
    lastAlertedEvent: null,

    init() {
        console.log('Initializing Calendar Widget...');
        this.container = document.getElementById('calendar-events');
        this.fetchEvents();
    },

    update() {
        console.log('Updating Calendar Widget...');
        this.fetchEvents();
    },

    async fetchEvents() {
        // Check authentication method
        if (CONFIG.AUTH_METHOD === 'oauth') {
            await this.fetchEventsOAuth();
        } else {
            await this.fetchEventsApiKey();
        }
    },

    async fetchEventsOAuth() {
        const url = `${CONFIG.API_URL}/calendar/events?maxResults=${CONFIG.SETTINGS.EVENT_COUNT}`;

        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                const error = await response.json();
                if (response.status === 401) {
                    throw new Error('Not authenticated. Visit http://localhost:3000/auth');
                }
                throw new Error(error.error || 'Failed to fetch events');
            }

            const data = await response.json();
            this.events = data.items || [];
            this.renderEvents();
            this.checkAlerts();
        } catch (error) {
            console.error('Error fetching calendar events:', error);
            this.showError(`Error: ${error.message}`);
        }
    },

    async fetchEventsApiKey() {
        const apiKey = CONFIG.GOOGLE_CALENDAR.API_KEY;
        const calendarId = CONFIG.GOOGLE_CALENDAR.CALENDAR_ID;

        if (!apiKey || apiKey === 'YOUR_GOOGLE_API_KEY_HERE') {
            this.showError('Please configure your Google API key in js/config.js');
            return;
        }

        const now = new Date();
        const timeMin = now.toISOString();
        
        // Fetch events for the next 30 days
        const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const timeMax = futureDate.toISOString();

        const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?` +
            `key=${apiKey}&` +
            `timeMin=${timeMin}&` +
            `timeMax=${timeMax}&` +
            `singleEvents=true&` +
            `orderBy=startTime&` +
            `maxResults=${CONFIG.SETTINGS.EVENT_COUNT}`;

        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'Failed to fetch events');
            }

            const data = await response.json();
            this.events = data.items || [];
            this.renderEvents();
            this.checkAlerts();
        } catch (error) {
            console.error('Error fetching calendar events:', error);
            this.showError(`Error: ${error.message}`);
        }
    },

    renderEvents() {
        if (!this.container) return;

        if (this.events.length === 0) {
            this.container.innerHTML = '<div class="loading">No upcoming events</div>';
            return;
        }

        const now = new Date();
        const alertThreshold = CONFIG.SETTINGS.ALERT_BEFORE_MINUTES * 60 * 1000;

        const eventsHTML = this.events.map(event => {
            const startTime = event.start.dateTime ? new Date(event.start.dateTime) : new Date(event.start.date);
            const timeUntil = startTime - now;
            
            let className = 'event-item';
            if (timeUntil < 0) {
                className += ' happening-now';
            } else if (timeUntil < alertThreshold) {
                className += ' upcoming-soon';
            }

            const timeStr = event.start.dateTime 
                ? Dashboard.formatTime(startTime)
                : 'All day';

            const relativeTime = Dashboard.formatDate(startTime);
            const dateStr = startTime.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
            });

            return `
                <div class="${className}" data-event-id="${event.id}" data-start-time="${startTime.getTime()}">
                    <div class="event-time">${dateStr} • ${timeStr}</div>
                    <div class="event-title">${this.escapeHtml(event.summary || 'Untitled Event')}</div>
                    <div class="event-relative-time">${relativeTime}</div>
                </div>
            `;
        }).join('');

        this.container.innerHTML = eventsHTML;
        this.container.classList.add('fade-in');
    },

    checkAlerts() {
        const now = new Date();
        const alertThreshold = CONFIG.SETTINGS.ALERT_BEFORE_MINUTES * 60 * 1000;

        // Find the soonest upcoming event
        const upcomingEvent = this.events.find(event => {
            const startTime = event.start.dateTime ? new Date(event.start.dateTime) : null;
            if (!startTime) return false;
            
            const timeUntil = startTime - now;
            return timeUntil > 0 && timeUntil < alertThreshold;
        });

        if (upcomingEvent) {
            const startTime = new Date(upcomingEvent.start.dateTime);
            const timeUntil = startTime - now;
            const minutesUntil = Math.floor(timeUntil / 60000);

            // Only trigger alert if this is a new event to alert about
            if (this.lastAlertedEvent !== upcomingEvent.id) {
                this.lastAlertedEvent = upcomingEvent.id;
                
                // Determine alert level based on time
                if (minutesUntil <= 1) {
                    Dashboard.showAlert('red');
                } else if (minutesUntil <= 3) {
                    Dashboard.showAlert('yellow');
                } else {
                    Dashboard.showAlert('white');
                }
                
                console.log(`Alert for event: ${upcomingEvent.summary} in ${minutesUntil} minutes`);
            }
        } else {
            // Check if we should clear the alert
            const hasCurrentEvent = this.events.some(event => {
                const startTime = event.start.dateTime ? new Date(event.start.dateTime) : null;
                if (!startTime) return false;
                const timeUntil = startTime - now;
                return timeUntil > 0 && timeUntil < alertThreshold;
            });

            if (!hasCurrentEvent) {
                Dashboard.clearAlert();
                this.lastAlertedEvent = null;
            }
        }
    },

    showError(message) {
        if (this.container) {
            this.container.innerHTML = `<div class="error">${this.escapeHtml(message)}</div>`;
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};
