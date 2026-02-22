const express = require('express');
const axios = require('axios');

const router = express.Router();

const createClient = () => {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) {
    const err = new Error('Missing UNSPLASH_ACCESS_KEY');
    err.status = 500;
    throw err;
  }
  return axios.create({
    baseURL: 'https://api.unsplash.com',
    headers: { Authorization: `Client-ID ${key}` }
  });
};

const normalize = (photo) => ({
  id: photo.id,
  alt_description: photo.alt_description,
  description: photo.description,
  urls: photo.urls,
  user: photo.user
    ? { name: photo.user.name, username: photo.user.username }
    : null,
  links: photo.links
});

router.get('/', async (req, res, next) => {
  try {
    const api = createClient();
    const query = (req.query.query || '').toString().trim();
    const page = Number(req.query.page || 1);
    const perPage = Number(req.query.perPage || 12);

    if (query) {
      const response = await api.get('/search/photos', {
        params: { query, page, per_page: perPage }
      });

      const results = response.data.results.map(normalize);
      return res.json({
        results,
        total: response.data.total,
        totalPages: response.data.total_pages
      });
    }

    const response = await api.get('/photos', {
      params: { page, per_page: perPage, order_by: 'popular' }
    });
    const results = response.data.map(normalize);
    return res.json({ results });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/download', async (req, res, next) => {
  try {
    const api = createClient();
    const response = await api.get(`/photos/${req.params.id}/download`);
    return res.json(response.data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
