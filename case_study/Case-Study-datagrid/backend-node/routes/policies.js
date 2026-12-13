const express = require('express');
const policyController = require('../controllers/policyController');

const router = express.Router();

// GET /api/policies -> every policy from the CSV as JSON
router.get('/', policyController.getAll);

// Future CRUD routes plug in here:
// router.get('/:id', policyController.getById);
// router.post('/', policyController.create);
// router.put('/:id', policyController.update);
// router.delete('/:id', policyController.remove);

module.exports = router;
