const express = require('express');
const campusController = require('../controllers/campusController');

const router = express.Router();

router.get('/', campusController.listCampuses);

module.exports = router;
