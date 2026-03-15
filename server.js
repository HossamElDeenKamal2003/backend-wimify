// استخدام require بدلاً من import
const dotenv = require("dotenv");
dotenv.config(); // ده يقرأ ملف .env ويخلي المتغيرات متاحة في process.env

const cluster = require("cluster");
const os = require("os");
const app = require("./src/app.js"); // أو ./src/app لو مش محتاج الامتداد

const PORT = process.env.PORT || 3000;
const numCPUs = os.cpus().length;

if (cluster.isPrimary) { // أو cluster.isMaster للإصدارات القديمة
  console.log(`Master process ${process.pid} running`);
  console.log(`Starting ${numCPUs} workers`);

  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on("exit", (worker) => {
    console.log(`Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });

} else {
  app.listen(PORT, () => {
    console.log(`Worker ${process.pid} running on port ${PORT}`);
  });
}