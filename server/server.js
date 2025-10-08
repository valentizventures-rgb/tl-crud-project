// server/server.js

// 1. Load environment variables from .env file
require('dotenv').config(); 

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000; 

// --- PostgreSQL Connection Pool ---
const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
  // If connection fails, try uncommenting the SSL setting
  // ssl: { rejectUnauthorized: false } 
});

// Middleware
app.use(cors());
app.use(express.json());

// ===================================
//  Database Connection Test and Server Start Logic
// ===================================
async function startServer() {
    try {
        // Attempt to get a client from the pool to test the connection
        await pool.query('SELECT 1 + 1 AS result'); 
        console.log('✅ PostgreSQL connection successful.');

        // --- CRUD Endpoints ---
        
        // 1. CREATE (C) - POST /api/locations
        app.post('/api/locations', async (req, res) => {
            const { city, company } = req.body;
            
            if (!city || !company) {
                return res.status(400).json({ msg: 'City and Company are required fields.' });
            }

            try {
                const result = await pool.query(
                    'INSERT INTO tl_location (city, company) VALUES ($1, $2) RETURNING *',
                    [city, company]
                );
                res.status(201).json(result.rows[0]);
            } catch (err) {
                console.error('Error creating location:', err.message);
                // The 'relation "tl_location" does not exist' error will show up here if the table is missing
                res.status(500).send('Server Error during creation.');
            }
        });

        // 2. READ (R) - GET /api/locations
        app.get('/api/locations', async (req, res) => {
            try {
                const result = await pool.query('SELECT location_id, city, company FROM tl_location ORDER BY location_id DESC');
                res.json(result.rows);
            } catch (err) {
                console.error('Error reading locations:', err.message);
                res.status(500).send('Server Error during read operation.');
            }
        });

        // 3. UPDATE (U) - PUT /api/locations/:id
        app.put('/api/locations/:id', async (req, res) => {
            const { id } = req.params;
            const { city, company } = req.body;

            if (!city || !company) {
                return res.status(400).json({ msg: 'City and Company are required fields for update.' });
            }

            try {
                const result = await pool.query(
                    'UPDATE tl_location SET city = $1, company = $2, updated_at = NOW() WHERE location_id = $3 RETURNING *',
                    [city, company, id]
                );
                
                if (result.rows.length === 0) {
                    return res.status(404).json({ msg: `Location with ID ${id} not found.` });
                }
                res.json(result.rows[0]);
            } catch (err) {
                console.error(`Error updating location ID ${id}:`, err.message);
                res.status(500).send('Server Error during update.');
            }
        });

        // 4. DELETE (D) - DELETE /api/locations/:id
        app.delete('/api/locations/:id', async (req, res) => {
            const { id } = req.params;
            try {
                const result = await pool.query('DELETE FROM tl_location WHERE location_id = $1 RETURNING *', [id]);
                
                if (result.rows.length === 0) {
                    return res.status(404).json({ msg: `Location with ID ${id} not found.` });
                }
                res.json({ msg: `Location ID ${id} deleted successfully` });
            } catch (err) {
                console.error(`Error deleting location ID ${id}:`, err.message);
                res.status(500).send('Server Error during deletion.');
            }
        });
        
        // --- Health Check Endpoint (After successful connection) ---
        app.get('/', (req, res) => {
            res.send('TL Location API is running and connected to DB.');
        });


        // Start listening only after the DB check
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Connected to database: ${process.env.PGDATABASE}`);
        });

    } catch (err) {
        // If the connection test fails, log the critical error and exit
        console.error('❌ FATAL ERROR: Failed to connect to PostgreSQL.');
        console.error('Check your .env credentials and ensure the DB host is accessible.');
        console.error(err.message);
        process.exit(1); // Exit the application
    }
}

startServer();