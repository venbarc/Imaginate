const mongoose = require('mongoose');

const savedImageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  unsplashId: { type: String, required: true },
  altDescription: { type: String },
  urls: {
    small: String,
    regular: String,
    full: String
  },
  photographer: {
    name: String,
    username: String
  },
  createdAt: { type: Date, default: Date.now }
});

savedImageSchema.index({ userId: 1, unsplashId: 1 }, { unique: true });

module.exports = mongoose.model('SavedImage', savedImageSchema);
