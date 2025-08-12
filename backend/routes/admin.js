const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const requireAdmin = require('../middleware/requireAdmin');
const adminController = require('../controllers/adminController');

// All routes below are protected: must be authenticated and admin
router.use(authenticate, requireAdmin);

// Get all employees
router.get('/users', adminController.listEmployees);

router.get('/supervisors', adminController.listSupervisors);

// Add employee
router.post('/users', adminController.addEmployee);

// Edit employee
router.put('/users/:id', adminController.editEmployee);

// Delete employee
router.delete('/users/:id', adminController.deleteEmployee);

// List all bins
router.get('/bins', adminController.listBins);

// Add bin
router.post('/bins', adminController.addBin);

// Edit bin (assign/reassign employee)
router.put('/bins/:id', adminController.editBin);

// Delete bin
router.delete('/bins/:id', adminController.deleteBin);

module.exports = router;