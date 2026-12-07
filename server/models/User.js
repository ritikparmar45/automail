const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSettingsSchema = new mongoose.Schema(
  {
    ollamaUrl: { type: String, default: '', trim: true },
    ollamaModel: { type: String, default: '', trim: true },
    smtpHost: { type: String, default: '', trim: true },
    smtpPort: { type: Number, default: 587 },
    smtpSecure: { type: Boolean, default: false },
    smtpUser: { type: String, default: '', trim: true },
    smtpPass: { type: String, default: '', select: false },
    smtpFrom: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  savedFounders: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Founder',
    },
  ],
  settings: {
    type: userSettingsSchema,
    default: () => ({}),
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
