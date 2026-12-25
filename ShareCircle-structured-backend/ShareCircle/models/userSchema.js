const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], minlength: 3, trim: true },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
  phone: { type: String, required: [true, 'Phone number is required'], trim: true },
  location: { type: String, required: [true, 'Location is required'], trim: true },
  role: { type: String, required: true, enum: ['owner', 'borrower'] }
}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
