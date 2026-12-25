const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userSchema');

const Register = async (req, res) => {
  try {
    const { name, email, password, phone, location, role } = req.body;
    if (!name || !email || !password || !phone || !location || !role) {
      return res.status(400).json({ message: 'name, email, password, phone, location and role are required' });
    }
    if (!['owner', 'borrower'].includes(role)) {
      return res.status(400).json({ message: 'Role must be owner or borrower' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must contain at least 8 characters' });
    }
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) return res.status(409).json({ message: 'Email is already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword, phone, location, role });
    return res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email is already registered' });
    return res.status(400).json({ message: error.message });
  }
};

const Login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!process.env.SECRET_KEY) throw new Error('SECRET_KEY is not configured');

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role, email: user.email },
      process.env.SECRET_KEY,
      { expiresIn: '1d' }
    );
    return res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

const Profile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({ message: 'Profile retrieved successfully', data: user });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve profile' });
  }
};

module.exports = { Register, Login, Profile };
