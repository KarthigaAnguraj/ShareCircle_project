const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Item name is required'], minlength: 3, trim: true },
  category: {
    type: String, required: [true, 'Category is required'],
    enum: ['Education', 'Tools', 'Electronics', 'Sports', 'Kitchen', 'Travel', 'Furniture']
  },
  description: { type: String, required: [true, 'Description is required'], trim: true },
  image: { type: String, required: [true, 'Item image is required'], trim: true },
  location: { type: String, required: [true, 'Location is required'], trim: true },
  availability: { type: Boolean, default: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.models.Item || mongoose.model('Item', itemSchema);
