const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes("YOUR_MONGODB")) {
    throw new Error("Set a valid MONGODB_URI in backend/.env");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000
  });

  console.log("EduVN connected to MongoDB Atlas");
}

module.exports = connectDB;