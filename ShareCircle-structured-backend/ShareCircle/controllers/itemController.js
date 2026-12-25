const mongoose = require('mongoose');
const Item = require('../models/itemSchema');

const GetItems = async (req, res) => {
  try {
    const items = await Item.find({ availability: true }).populate('owner', 'name location');
    return res.status(200).json({ message: 'Available items retrieved successfully', data: items });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve items', error: error.message });
  }
};

const GetItemById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid item ID' });
    const item = await Item.findById(req.params.id).populate('owner', 'name location phone');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    return res.status(200).json({ message: 'Item retrieved successfully', data: item });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve item', error: error.message });
  }
};

const SearchItems = async (req, res) => {
  try {
    const name = req.params.name.trim();
    const items = await Item.find({
      name: { $regex: name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' },
      availability: true
    }).populate('owner', 'name location');
    return res.status(200).json({ message: 'Search completed', data: items });
  } catch (error) {
    return res.status(500).json({ message: 'Search failed', error: error.message });
  }
};

const GetItemsByCategory = async (req, res) => {
  try {
    const items = await Item.find({ category: req.params.category, availability: true })
      .populate('owner', 'name location');
    return res.status(200).json({ message: 'Category items retrieved successfully', data: items });
  } catch (error) {
    return res.status(500).json({ message: 'Could not filter items', error: error.message });
  }
};

const AddItem = async (req, res) => {
  try {
    const { name, category, description, image, location } = req.body;
    const item = await Item.create({ name, category, description, image, location, owner: req.user.id });
    return res.status(201).json({ message: 'Item added successfully', data: item });
  } catch (error) {
    return res.status(400).json({ message: 'Could not add item', error: error.message });
  }
};

const MyItems = async (req, res) => {
  try {
    const items = await Item.find({ owner: req.user.id });
    return res.status(200).json({ message: 'Your items retrieved successfully', data: items });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve your items', error: error.message });
  }
};

const DeleteItem = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid item ID' });
    const item = await Item.findOne({ _id: req.params.id, owner: req.user.id });
    if (!item) return res.status(404).json({ message: 'Item not found or you do not own it' });
    const activeRequest = await require('../models/borrowRequestSchema').exists({
      item: item._id, status: { $in: ['Approved', 'Borrowed', 'Return Requested'] }
    });
    if (activeRequest) return res.status(409).json({ message: 'Cannot delete an item with an active borrowing request' });
    await item.deleteOne();
    return res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete item', error: error.message });
  }
};

module.exports = { GetItems, GetItemById, SearchItems, GetItemsByCategory, AddItem, MyItems, DeleteItem };
