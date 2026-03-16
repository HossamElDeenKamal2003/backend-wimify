// server.js
const dotenv = require("dotenv");
dotenv.config(); // ✅ ده شغال في الماستر

const cluster = require("cluster");
const os = require("os");
const app = require("./app.js");

const PORT = process.env.PORT || 3000;
const numCPUs = os.cpus().length;

// طباعة المتغيرات للتأكد (في الماستر فقط)
console.log('🔥 Master process env:');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('USE_REDIS:', process.env.USE_REDIS);
console.log('REDIS_HOST:', process.env.REDIS_HOST);

if (cluster.isPrimary) {
  console.log(`Master process ${process.pid} running`);
  console.log(`Starting ${numCPUs} workers`);

  for (let i = 0; i < numCPUs; i++) {
    // ✅ مهم: مرر المتغيرات للـ workers
    const worker = cluster.fork();
  }

  cluster.on("exit", (worker) => {
    console.log(`Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });

} else {
  // ✅ في الـ worker، تأكد إن المتغيرات موجودة
  console.log(`Worker ${process.pid} started with env:`);
  console.log('USE_REDIS:', process.env.USE_REDIS);
  
  app.listen(PORT, () => {
    console.log(`Worker ${process.pid} running on port ${PORT}`);
  });
}