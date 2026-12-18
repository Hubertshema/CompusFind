const express = require('express');
const claimController = require('../controllers/claimController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.post('/', claimController.submitClaim);
router.get('/my', claimController.listMyClaims);
router.get('/item/:itemId', claimController.listClaimsForItem);
router.patch('/:id/review', claimController.reviewClaim);

module.exports = router;
