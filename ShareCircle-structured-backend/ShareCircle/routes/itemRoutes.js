const express = require('express');
const router = express.Router();
const {
  GetItems, GetItemById, SearchItems, GetItemsByCategory,
  AddItem, MyItems, DeleteItem
} = require('../controllers/itemController');
const { middleware, ownerMiddleware } = require('../middleware/AuthMiddleware');

// Specific routes are declared before /:id to avoid route conflicts.
router.get('/items', GetItems);
router.get('/items/category/:category', GetItemsByCategory);
router.get('/search/:name', SearchItems);
router.get('/items/:id', GetItemById);
router.post('/additem', middleware, ownerMiddleware, AddItem);
router.get('/myitems', middleware, ownerMiddleware, MyItems);
router.delete('/deleteitem/:id', middleware, ownerMiddleware, DeleteItem);

module.exports = router;
