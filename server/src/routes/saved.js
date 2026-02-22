const express = require('express');
const SavedImage = require('../models/SavedImage');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const results = await SavedImage.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ results });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { unsplashId, altDescription, urls, photographer } = req.body;
    if (!unsplashId) {
      return res.status(400).json({ error: 'unsplashId is required.' });
    }

    const saved = await SavedImage.findOneAndUpdate(
      { userId: req.user.id, unsplashId },
      {
        userId: req.user.id,
        unsplashId,
        altDescription,
        urls,
        photographer
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
});

router.delete('/:unsplashId', async (req, res, next) => {
  try {
    await SavedImage.deleteOne({ userId: req.user.id, unsplashId: req.params.unsplashId });
    return res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
