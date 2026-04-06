const express = require('express');
const router = express.Router();
const db = require('../database/db');

router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM items WHERE is_active = $1 ORDER BY item_code', ['Y']);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    console.log('POST /api/items body:', req.body);
    let { item_code, item_name, selling_price } = req.body;

    if (!item_name || selling_price === undefined) {
        return res.status(400).json({ success: false, error: 'Missing item_name or selling_price' });
    }

    // Generate item_code if not provided
    if (!item_code) {
        const result = await db.query('SELECT item_code FROM items ORDER BY item_code DESC LIMIT 1');
        let lastNum = 0;
        if (result.rows.length > 0) {
            const match = result.rows[0].item_code.match(/\d+$/);
            if (match) lastNum = parseInt(match[0]);
        }
        item_code = `IT${String(lastNum + 1).padStart(5, '0')}`;
    }

    const price = parseFloat(selling_price);
    if (isNaN(price)) {
        return res.status(400).json({ success: false, error: 'selling_price must be a number' });
    }

    try {
        const result = await db.query(
            `INSERT INTO items (item_code, item_name, selling_price, is_active) VALUES ($1, $2, $3, $4) RETURNING *`,
            [item_code, item_name, price, 'Y']
        );
        res.json({ success: true, item: result.rows[0] });
    } catch (err) {
        console.error('DB insert error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;