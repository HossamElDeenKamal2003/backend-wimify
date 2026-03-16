// app.js - في أول ملف
const dotenv = require("dotenv");
dotenv.config(); // ✅ ده مهم جداً! كل worker يحتاجه

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const router = require('./src/domain/interface/routes/index.js');
const connectDB = require('./src/config/dbConfig.js');

console.log(`📦 App.js loaded in process ${process.pid}`);
console.log('USE_REDIS in app.js:', process.env.USE_REDIS); // للتأكد

const app = express();
const MONGO_URI = process.env.MONGO_URI;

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

module.exports = app;