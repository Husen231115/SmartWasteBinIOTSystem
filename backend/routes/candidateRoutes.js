const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const candidateController = require('../controllers/candidateController');
const authenticate = require('../middleware/authenticate');
const requireAdmin = require('../middleware/requireAdmin');

// Configure multer
const storage = multer.diskStorage({
  destination: './uploads/cvs',
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  }
});
const upload = multer({ storage });

// Public: Submit application
router.post('/apply', upload.single('cv'), candidateController.submitCandidate);

// Public: Check if user has been accepted/rejected
router.get('/status', candidateController.checkCandidateStatus);

// Admin only
router.get('/', authenticate, requireAdmin, candidateController.getAllCandidates);
router.put('/:id/status', authenticate, requireAdmin, candidateController.updateCandidateStatus);

module.exports = router;
