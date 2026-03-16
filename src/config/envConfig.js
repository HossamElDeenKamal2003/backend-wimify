// src/config/envConfig.js
const dotenv = require("dotenv");
dotenv.config();

// تأكد من تحميل المتغيرات
console.log(`🔧 Env loaded in process ${process.pid}`);
console.log('USE_REDIS:', process.env.USE_REDIS);

module.exports = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI,
    USE_REDIS: process.env.USE_REDIS === 'true',
    REDIS_HOST: process.env.REDIS_HOST || 'localhost',
    REDIS_PORT: process.env.REDIS_PORT || 6379,
    REDIS_PASSWORD: process.env.REDIS_PASSWORD,
    CACHE_TTL: parseInt(process.env.CACHE_TTL) || 3600
};