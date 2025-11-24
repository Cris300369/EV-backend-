const express = require('express');
const router = express.Router();
const db = require('../db');
const Joi = require('joi');
const { ensureAuth } = require('../middleware/auth');

const movementSchema = Joi.object({
  product_id: Joi.number().integer().required(),
  type: Joi.string().valid('IN','OUT').required(),
  quantity: Joi.number().integer().min(1).required(),
  note: Joi.string().max(255).allow('').optional()
});

// List
router.get('/', ensureAuth, async (req, res, next) => {
  try {
    const [rows] = await db.pool.query(
      `SELECT m.*, p.name as product_name, u.name as user_name
       FROM movements m
       LEFT JOIN products p ON p.id = m.product_id
       LEFT JOIN users u ON u.id = m.created_by
       ORDER BY m.created_at DESC`
    );
    res.json(rows);
  } catch (err) { next(err); }
});

// Create movement
router.post('/', ensureAuth, async (req, res, next) => {
  const conn = await db.pool.getConnection();
  try {
    const { error, value } = movementSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });
    const { product_id, type, quantity, note } = value;
    await conn.beginTransaction();
    // check product exists
    const [products] = await conn.query('SELECT quantity FROM products WHERE id = ? FOR UPDATE', [product_id]);
    if (!products.length) {
      await conn.rollback();
      return res.status(404).json({ error: 'Product not found' });
    }
    let newQty = products[0].quantity;
    if (type === 'IN') newQty += quantity;
    else {
      if (products[0].quantity < quantity) {
        await conn.rollback();
        return res.status(400).json({ error: 'Insufficient stock' });
      }
      newQty -= quantity;
    }
    // update product qty
    await conn.query('UPDATE products SET quantity = ? WHERE id = ?', [newQty, product_id]);
    // insert movement
    const [resInsert] = await conn.query(
      'INSERT INTO movements (product_id, type, quantity, note, created_by) VALUES (?, ?, ?, ?, ?)',
      [product_id, type, quantity, note || null, req.session.userId || null]
    );
    await conn.commit();
    res.status(201).json({ id: resInsert.insertId, product_id, type, quantity, newQty });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

module.exports = router;
