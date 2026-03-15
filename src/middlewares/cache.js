import redis from "../config/redis.js";

export const cacheMiddleware = (key) => {
  return async (req, res, next) => {
    try {
      const cached = await redis.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
      // لو مفيش cache
      res.sendResponse = res.json;
      res.json = async (body) => {
        await redis.set(key, JSON.stringify(body), "EX", 60); // يحفظ لمدة 60 ثانية
        res.sendResponse(body);
      };
      next();
    } catch (err) {
      console.error(err);
      next();
    }
  };
};
