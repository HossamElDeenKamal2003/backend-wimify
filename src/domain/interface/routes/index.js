// index.js
const express = require('express');
const userRouter = require('./e-commerce/users'); // استيراد router users.js
const traderRouter = require('./e-commerce/traders');
const productsRoute = require('./e-commerce/products')
const router = express.Router();

router.use('/e-commerce', userRouter); // ✅ userRouter هنا هو router function
router.use('/traders', traderRouter);
router.use('/product', productsRoute)
module.exports = router; 