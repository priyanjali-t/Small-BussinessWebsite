const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs').promises;

const DB_PATH = path.join(__dirname, 'database.json');

// Helper functions
async function readDatabase() {
    try {
        const data = await fs.readFile(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading database:', error);
        return { contacts: [], bookings: [] };
    }
}

async function writeDatabase(data) {
    try {
        await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing to database:', error);
    }
}

// GET all contacts
router.get('/contacts', async (req, res) => {
    try {
        const db = await readDatabase();
        res.json(db.contacts);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST contact form submission
router.post('/contact', async (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Basic validation
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Email validation (basic)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Prepare contact entry
        const newContact = {
            id: Date.now().toString(),
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
            timestamp: new Date().toISOString()
        };

        // Read current database
        const db = await readDatabase();

        // Add new contact
        db.contacts.push(newContact);

        // Write updated database
        await writeDatabase(db);

        res.status(201).json({ message: 'Contact submitted successfully', id: newContact.id });
    } catch (error) {
        console.error('Error handling contact submission:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET all bookings
router.get('/bookings', async (req, res) => {
    try {
        const db = await readDatabase();
        res.json(db.bookings);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST booking form submission
router.post('/bookings', async (req, res) => {
    try {
        const { name, email, service, date, time, phone, notes } = req.body;

        // Basic validation
        if (!name || !email || !service || !date || !time) {
            return res.status(400).json({ error: 'Name, email, service, date, and time are required' });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Date validation (should be in YYYY-MM-DD format)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({ error: 'Invalid date format' });
        }

        // Time validation (should be in HH:MM format)
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(time)) {
            return res.status(400).json({ error: 'Invalid time format' });
        }

        // Prepare booking entry
        const newBooking = {
            id: Date.now().toString(),
            name: name.trim(),
            email: email.trim(),
            service: service.trim(),
            date: date,
            time: time,
            phone: phone ? phone.trim() : '',
            notes: notes ? notes.trim() : '',
            timestamp: new Date().toISOString(),
            status: 'pending'
        };

        // Read current database
        const db = await readDatabase();

        // Add new booking
        db.bookings.push(newBooking);

        // Write updated database
        await writeDatabase(db);

        res.status(201).json({ message: 'Booking submitted successfully', id: newBooking.id });
    } catch (error) {
        console.error('Error handling booking submission:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET a specific booking by ID
router.get('/bookings/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const db = await readDatabase();
        const booking = db.bookings.find(b => b.id === id);
        
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        res.json(booking);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET a specific contact by ID
router.get('/contacts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const db = await readDatabase();
        const contact = db.contacts.find(c => c.id === id);
        
        if (!contact) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        
        res.json(contact);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE a booking by ID
router.delete('/bookings/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const db = await readDatabase();
        
        const bookingIndex = db.bookings.findIndex(b => b.id === id);
        if (bookingIndex === -1) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        db.bookings.splice(bookingIndex, 1);
        await writeDatabase(db);
        
        res.json({ message: 'Booking deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE a contact by ID
router.delete('/contacts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const db = await readDatabase();
        
        const contactIndex = db.contacts.findIndex(c => c.id === id);
        if (contactIndex === -1) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        
        db.contacts.splice(contactIndex, 1);
        await writeDatabase(db);
        
        res.json({ message: 'Contact deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PUT to update a booking status
router.put('/bookings/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        
        const db = await readDatabase();
        const bookingIndex = db.bookings.findIndex(b => b.id === id);
        
        if (bookingIndex === -1) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        db.bookings[bookingIndex].status = status;
        await writeDatabase(db);
        
        res.json({ message: 'Booking updated successfully', booking: db.bookings[bookingIndex] });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;