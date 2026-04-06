const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET all customers
router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM customers WHERE is_active = $1 ORDER BY cust_id', ['Y']);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// POST new customer – auto-generates cust_id
router.post('/', async (req, res) => {
    console.log('POST /api/customers body:', req.body);
    let { cust_id, cust_name, cust_address, cust_pan, cust_gst } = req.body;

    if (!cust_name || !cust_address || !cust_pan) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // AUTO-GENERATE cust_id IF NOT PROVIDED
    if (!cust_id) {
        const result = await db.query('SELECT cust_id FROM customers ORDER BY cust_id DESC LIMIT 1');
        let lastNum = 0;
        if (result.rows.length > 0) {
            const match = result.rows[0].cust_id.match(/\d+$/);
            if (match) lastNum = parseInt(match[0]);
        }
        cust_id = `C${String(lastNum + 1).padStart(5, '0')}`;
        console.log(`Generated cust_id: ${cust_id}`);
    }

    try {
        const result = await db.query(
            `INSERT INTO customers (cust_id, cust_name, cust_address, cust_pan, cust_gst, is_active) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [cust_id, cust_name, cust_address, cust_pan, cust_gst || null, 'Y']
        );
        res.json({ success: true, customer: result.rows[0] });
    } catch (err) {
        console.error('DB insert error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;