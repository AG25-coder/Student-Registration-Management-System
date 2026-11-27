
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const db = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;


// Middleware

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Student API Routes

app.use('/api/students', studentRoutes);


// Serve Frontend Files

app.use(express.static(path.join(__dirname, 'public')));


// Check Server and Database Status

app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            server: 'running',
            database: 'connected'
        });

    } catch (error) {
        res.status(500).json({
            server: 'running',
            database: 'disconnected'
        });
    }
});


// Handle Frontend Routes

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// Start Server and Connect to MySQL

async function startServer() {
    try {
        await db.query('SELECT 1');

        console.log('MySQL Database Connected Successfully!');

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Could not connect to MySQL:', error.message);

        console.error(
            'Check your .env settings and ensure MySQL80 is running.'
        );

        process.exit(1);
    }
}

startServer();
