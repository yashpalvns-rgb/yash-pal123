const express = require('express');
const router = express.Router();
const { getUsers, getActivityLogs, getDashboardAnalytics } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getUsers);
router.get('/activities', getActivityLogs);
router.get('/dashboard', getDashboardAnalytics);

module.exports = router;
