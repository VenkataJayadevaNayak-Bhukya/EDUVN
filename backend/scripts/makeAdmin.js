
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../src/models/User");

async function makeAdmin() {
  try {
    const email = process.argv[2];

    if (!email) {
      console.log("Usage: node scripts/makeAdmin.js email@example.com");
      process.exitCode = 1;
      return;
    }

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB Atlas");

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      console.log("User not found:", email);
      return;
    }

    if (user.role === "admin") {
      console.log("This account is already an administrator.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Administrator role assigned successfully!");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

makeAdmin();
