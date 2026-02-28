const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'database.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from the frontend
app.use(express.static(path.join(__dirname, '..')));

// Import routes
const apiRoutes = require('./routes');
app.use('/api', apiRoutes);

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

// Ensure database file exists
async function initializeDatabase() {
    try {
        await fs.access(DB_PATH);
    } catch (error) {
        // If database doesn't exist, create it with empty arrays
        await fs.writeFile(DB_PATH, JSON.stringify({ contacts: [], bookings: [] }, null, 2));
        console.log('Database initialized');
    }
}

// Initialize database and start server
async function startServer() {
    try {
        await initializeDatabase();
        
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
            console.log(`Database file: ${DB_PATH}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
}

startServer();

module.exports = app;