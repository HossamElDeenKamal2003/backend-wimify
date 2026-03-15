const express = require('express');
const { createUser, login, verifyUser } = require('../../controllers/e-commerce/users');
const decodeToken = require('../../../../middlewares/decodeToken');
const router = express.Router();

router.post('/create-user', createUser);
router.post('/login', login);
router.post('/verify', decodeToken, verifyUser);
module.exports = router;