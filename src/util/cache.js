const Redis = require('ioredis');
const env = require('../config/envConfig'); // استيراد الـ env

class Cache {
    constructor() {
        console.log(`📦 Cache constructor in process ${process.pid}`);
        console.log('USE_REDIS value:', env.USE_REDIS);
        
        if (env.USE_REDIS) {
            console.log('📦 Connecting to Redis...');
            
            this.client = new Redis({
                host: env.REDIS_HOST,
                port: env.REDIS_PORT,
                password: env.REDIS_PASSWORD,
                retryStrategy: (times) => Math.min(times * 50, 2000)
            });

            this.client.on('connect', () => {
                console.log(`✅ Redis connected in process ${process.pid}`);
            });

            this.client.on('error', (err) => {
                console.error(`❌ Redis error in process ${process.pid}:`, err.message);
            });
        } else {
            console.log(`📦 Using memory cache in process ${process.pid}`);
            this.localCache = new Map();
        }
    }

    async get(key) {
        if (this.client) {
            const value = await this.client.get(key);
            return value ? JSON.parse(value) : null;
        } else {
            const item = this.localCache.get(key);
            if (!item) return null;
            if (item.expiry && item.expiry < Date.now()) {
                this.localCache.delete(key);
                return null;
            }
            return item.value;
        }
    }

    async setex(key, ttlSeconds, value) {
        if (this.client) {
            await this.client.setex(key, ttlSeconds, JSON.stringify(value));
        } else {
            this.localCache.set(key, {
                value,
                expiry: Date.now() + (ttlSeconds * 1000)
            });
        }
    }

    async del(key) {
        if (this.client) {
            await this.client.del(key);
            console.log(`🗑️ Redis cache deleted for key: ${key}`);
        } else {
            this.localCache.delete(key);
            console.log(`🗑️ Memory cache deleted for key: ${key}`);
        }
    }
}

const cache = new Cache();
module.exports = { cache };
