const express = require('express');
const router = express.Router();
const db = require('../db');
const Joi = require('joi');
const { ensureAuth } = require('../middleware/auth');

const productSchema = Joi.object({
  sku: Joi.string().max(50).required(),
  name: Joi.string().max(150).required(),
  description: Joi.string().allow('').optional(),
  quantity: Joi.number().integer().min(0).required(),
  location: Joi.string().max(100).allow('').optional()
});

// List
router.get('/', ensureAuth, async (req, res, next) => {
  try {
    const [rows] = await db.pool.query('SELECT * FROM products');
    res.json(rows);
  } catch (err) { next(err); }
});

// Create
router.post('/', ensureAuth, async (req, res, next) => {
  try {
    const { error, value } = productSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });
    const { sku, name, description, quantity, location } = value;
    const [exists] = await db.pool.query('SELECT id FROM products WHERE sku = ?', [sku]);
    if (exists.length) return res.status(400).json({ error: 'SKU already exists' });
    const [result] = await db.pool.query(
      'INSERT INTO products (sku, name, description, quantity, location) VALUES (?, ?, ?, ?, ?)',
      [sku, name, description || null, quantity, location || null]
    );
    res.status(201).json({ id: result.insertId, sku, name, quantity });
  } catch (err) { next(err); }
});

// Get by id
router.get('/:id', ensureAuth, async (req, res, next) => {
  try {
    const [rows] = await db.pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

// Update
router.put('/:id', ensureAuth, async (req, res, next) => {
  try {
    const { error, value } = productSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });
    const { sku, name, description, quantity, location } = value;
    await db.pool.query('UPDATE products SET sku=?, name=?, description=?, quantity=?, location=? WHERE id=?',
      [sku, name, description || null, quantity, location || null, req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Delete
router.delete('/:id', ensureAuth, async (req, res, next) => {
  try {
    await db.pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
