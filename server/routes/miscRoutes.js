const express = require('express');
const { getAchievements } = require('../controllers/achievementController');
const { getDashboard, getAnalytics, getNotifications } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/achievements', getAchievements);
router.get('/dashboard', getDashboard);
router.get('/analytics', getAnalytics);
router.get('/notifications', getNotifications);

module.exports = router;
