const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const router = require('./domain/interface/routes/index.js'); // لاحظ إضافة .js
const connectDB = require('./config/dbConfig.js');
const app = express();
const MONGO_URI = process.env.MONGO_URI
// Middlewares
app.use(express.json());
app.use(cors());
app.use(helmet()); 
app.use(morgan("dev"));
app.use('/', router);

// Routes
app.get("/", (req, res) => {
  res.json({ message: "KamalFy API running 🚀" });
});

app.get("/about", (req, res) => {
  res.json({ message: "About KamalFy" });
});
connectDB(MONGO_URI).catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
});
module.exports = app; // بدلاً من export default app