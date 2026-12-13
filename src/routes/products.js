const express = require('express');
const { Product, Category, sequelize } = require('../models/product');
const { Op } = require('sequelize');
const { validateProduct, checkContentType } = require('../middleware/validation');

const router = express.Router();

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.status(200).json({ status: 200, message: 'OK' });
});

/**
 * CREATE A NEW PRODUCT
 */
router.post('/', checkContentType('application/json'), validateProduct, async (req, res) => {
  try {

    
    const product = await Product.create(req.body);

    
    const location = `/api/products/${product.id}`;
    res.status(201)
       .location(location)
       .json(product.serialize());
       
  } catch (error) {

    res.status(400).json({ 
      error: 'Bad Request', 
      message: error.message 
    });
  }
});


router.get('/', async (req, res, next) => {
  try {
    const where = {};
    for (const field of ['name', 'category', 'description']) {
      if (req.query[field]) where[field] = req.query[field];
    }
    if (where.category && !Object.values(Category).includes(where.category)) return res.sendStatus(400);
    if (req.query.available !== undefined) {
      if (!['true', 'false'].includes(req.query.available)) return res.sendStatus(400);
      where.available = req.query.available === 'true';
    }
    const items = await Product.findAll({ where, order: [['id', 'ASC']] });
    res.json(items.map(item => item.serialize()));
  } catch (error) { next(error); }
});

router.param('id', async (req, res, next, id) => {
  try {
    if (!/^[0-9]+$/.test(id)) return res.sendStatus(404);
    req.product = await Product.findByPk(id);
    if (!req.product) return res.sendStatus(404);
    next();
  } catch (error) { next(error); }
});

router.get('/:id', (req, res) => res.json(req.product.serialize()));
router.put('/:id', checkContentType(), validateProduct, async (req, res, next) => {
  try {
    await req.product.update(req.body);
    res.json(req.product.serialize());
  } catch (error) { next(error); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    await req.product.destroy();
    res.sendStatus(204);
  } catch (error) { next(error); }
});

module.exports = router;