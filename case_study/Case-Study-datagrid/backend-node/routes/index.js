// Mounts every resource router under one place, so app.js stays tiny.
const express = require('express');

const router = express.Router();

router.use('/policies', require('./policies'));

module.exports = router;
