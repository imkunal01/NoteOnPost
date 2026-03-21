const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const pool = require('./src/config/database.js')

dotenv.config();

const app = express();
const port = 3000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(cors({
    origin: CLIENT_URL,
    credentials: true,
}));

app.use(express.json());


app.get('/check', (req, res) => {
    res.status(200).json({ 
        ok: true,
        message: "Backend is running successfully!"
    });
});

app.get('/db-test', async (req, res) => {
    try{
        const res = await pool.query('SELECT NOW() as now');
        res.status(200).json({
            ok: true,
            message: "Database connection successful!",
            time: res.rows[0].now
        });
    }
    catch (error) {
        console.error('Database test error:', error);
        res.status(500).json({
            ok: false,
            message: "Database connection failed!"
        });
    }
});

app.listen(port, () => {
  console.log(`NoteOn Backend listening at http://localhost:${port}`);
});