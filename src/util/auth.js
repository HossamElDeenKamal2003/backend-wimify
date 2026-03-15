const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const SALT_ROUNDS = 10; // عدد التكرارات للـ bcrypt

// 1️⃣ دالة لتشفير الباسورد
async function hashPassword(plainPassword) {
  return await bcrypt.hash(plainPassword, SALT_ROUNDS);
}

// 2️⃣ دالة للتحقق من الباسورد
async function comparePassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

// 3️⃣ دالة لإنشاء JWT
function generateJWT(payload) {
  const secret = process.env.JWT_SECRET || "supersecretkey";
  const token = jwt.sign(payload, secret, { expiresIn: "1h" }); // صلاحية ساعة
  return token;
}

// 4️⃣ دالة للتحقق من JWT
function verifyJWT(token) {
  const secret = process.env.JWT_SECRET || "supersecretkey";
  return jwt.verify(token, secret);
}

module.exports = {
  hashPassword,
  comparePassword,
  generateJWT,
  verifyJWT
};