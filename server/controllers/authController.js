const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { awardBadgeIfMissing } = require('../utils/badges');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET || 'dev_secret_change_me', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const register = async (req, res, next) => {
  try {
    const { fullName, username, email, password, interests = [], skills = [] } = req.body;
    const normalizedEmail = String(email).toLowerCase().trim();
    const normalizedUsername = String(username).toLowerCase().trim();

    const exists = await User.findOne({ $or: [{ email: normalizedEmail }, { username: normalizedUsername }] });
    if (exists) {
      return res.status(409).json({ message: 'Email or username is already registered.' });
    }

    const user = await User.create({
      fullName,
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      role: 'creator',
      interests: Array.isArray(interests) ? interests : String(interests).split(',').map((s) => s.trim()).filter(Boolean),
      skills: Array.isArray(skills) ? skills : String(skills).split(',').map((s) => s.trim()).filter(Boolean),
    });

    await awardBadgeIfMissing(user._id, 'WELCOME_STAGE', 'Newcomer on Stage');
    const token = signToken(user._id);
    const safeUser = await User.findById(user._id).select('-password');

    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { emailOrUsername, email, password } = req.body;
    const identifier = String(emailOrUsername || email || '').toLowerCase().trim();
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/username and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    if (user.isSuspended) {
      return res.status(403).json({ message: 'Account suspended. Contact an administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signToken(user._id);
    const safeUser = await User.findById(user._id).select('-password');
    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return res.json({ message: 'If that email exists, a password reset token has been generated.' });
    }
    const rawToken = crypto.randomBytes(24).toString('hex');
    user.resetPasswordTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    res.json({
      message: 'Password reset token generated (valid for 30 minutes).',
      resetToken: rawToken,
    });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: 'Valid token and password (min 8 chars) required.' });
    }
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({ message: 'Reset token is invalid or expired.' });
    }

    user.password = newPassword;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    res.json({ message: 'Password updated successfully. You can now log in.' });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  res.json({ user: req.user });
};

module.exports = { register, login, forgotPassword, resetPassword, getMe };
