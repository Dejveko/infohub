const express = require('express');
const {
  getSources,
  getUserPreferences,
  updateUserPreferences,
  getFeed,
  getExplore,
  getArticle
} = require('../controllers/newsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/sources', getSources);
router.get('/feed', authenticate, getFeed);
router.get('/explore', authenticate, getExplore);
router.get('/article', authenticate, getArticle);
router.get('/preferences', authenticate, getUserPreferences);
router.put('/preferences', authenticate, updateUserPreferences);

module.exports = router;
