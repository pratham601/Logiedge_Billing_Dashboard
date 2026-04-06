const express = require('express');
const router = express.Router();
const db = require('../database/db');

function generateInvoiceId() {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000);
    return `INVC${timestamp}${random}`;
}

router.post('/', async (req, res) => {
    const client = await db.connect();
    try {
        await client.query('BEGIN');
        const { cust_id, items, is_gst_registered } = req.body;
        let subtotal = 0;
        items.forEach(item => { subtotal += item.price * item.quantity; });
        const gstAmount = is_gst_registered === 'N' ? subtotal * 0.18 : 0;
        const totalAmount = subtotal + gstAmount;
        const invoiceId = generateInvoiceId();
        await client.query(
            `INSERT INTO invoices (invoice_id, cust_id, subtotal, gst_amount, total_amount, is_gst_registered) 
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [invoiceId, cust_id, subtotal, gstAmount, totalAmount, is_gst_registered]
        );
        for (let item of items) {
            await client.query(
                `INSERT INTO invoice_items (invoice_id, item_code, quantity, price, total) 
                 VALUES ($1, $2, $3, $4, $5)`,
                [invoiceId, item.item_code, item.quantity, item.price, item.price * item.quantity]
            );
        }
        await client.query('COMMIT');
        res.json({ success: true, invoiceId });
    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});

router.get('/', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT i.*, c.cust_name 
            FROM invoices i 
            JOIN customers c ON i.cust_id = c.cust_id 
            ORDER BY i.invoice_date DESC LIMIT 10
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/customer/:custId', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT i.*, c.cust_name 
            FROM invoices i 
            JOIN customers c ON i.cust_id = c.cust_id 
            WHERE i.cust_id = $1 ORDER BY i.invoice_date DESC
        `, [req.params.custId]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:invoiceId', async (req, res) => {
    try {
        const invoiceResult = await db.query(`
            SELECT i.*, c.cust_name, c.cust_address, c.cust_gst 
            FROM invoices i 
            JOIN customers c ON i.cust_id = c.cust_id 
            WHERE i.invoice_id = $1
        `, [req.params.invoiceId]);
        if (invoiceResult.rows.length === 0) return res.status(404).json({ error: 'Not found' });
        const itemsResult = await db.query(`
            SELECT ii.*, it.item_name 
            FROM invoice_items ii 
            JOIN items it ON ii.item_code = it.item_code 
            WHERE ii.invoice_id = $1
        `, [req.params.invoiceId]);
        res.json({ invoice: invoiceResult.rows[0], items: itemsResult.rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/search/:invoiceId', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT i.*, c.cust_name 
            FROM invoices i 
            JOIN customers c ON i.cust_id = c.cust_id 
            WHERE i.invoice_id ILIKE $1
        `, [`%${req.params.invoiceId}%`]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
