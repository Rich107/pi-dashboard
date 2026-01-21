// Core Dashboard System
const Dashboard = {
    widgets: [],
    alertOverlay: null,
    currentAlertLevel: null,

    init() {
        console.log('Initializing Dashboard...');
        this.alertOverlay = document.getElementById('alert-overlay');
        this.updateDateTime();
        
        // Register all widgets
        this.registerWidget(CalendarWidget);
        this.registerWidget(GCPLogsWidget);
        
        // Initialize all widgets
        this.widgets.forEach(widget => {
            if (widget.init) {
                widget.init();
            }
        });
        
        // Set up periodic updates
        setInterval(() => {
            this.updateDateTime();
            this.widgets.forEach(widget => {
                if (widget.update) {
                    widget.update();
                }
            });
        }, CONFIG.SETTINGS.REFRESH_INTERVAL);
        
        console.log('Dashboard initialized with', this.widgets.length, 'widgets');
    },

    registerWidget(widget) {
        this.widgets.push(widget);
        console.log('Registered widget:', widget.name);
    },

    updateDateTime() {
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            const now = new Date();
            const options = { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    },

    showAlert(level) {
        // level: 'yellow', 'red', 'white'
        if (this.currentAlertLevel === level) return;
        
        this.clearAlert();
        this.currentAlertLevel = level;
        
        if (level === 'red') {
            this.alertOverlay.classList.add('flash-red');
        } else if (level === 'yellow') {
            this.alertOverlay.classList.add('flash-yellow');
        } else if (level === 'white') {
            this.alertOverlay.classList.add('flash-white');
        }
        
        console.log('Alert triggered:', level);
    },

    clearAlert() {
        this.alertOverlay.classList.remove('flash-red', 'flash-yellow', 'flash-white');
        this.currentAlertLevel = null;
    },

    // Utility function for formatting dates
    formatDate(date) {
        const now = new Date();
        const diff = date - now;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 0) return 'Happening now';
        if (minutes < 60) return `in ${minutes}m`;
        if (hours < 24) return `in ${hours}h ${minutes % 60}m`;
        return `in ${days}d`;
    },

    // Utility function for time formatting
    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }
};

// Base Widget Class (optional, for structure)
class Widget {
    constructor(name) {
        this.name = name;
    }

    init() {
        console.log(`${this.name} initialized`);
    }

    update() {
        console.log(`${this.name} updated`);
    }
}
