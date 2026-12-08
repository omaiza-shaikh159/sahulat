import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./src/models/User.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOneAndUpdate(
  { email: "ali@gmail.com" },
  { role: "admin" },
  { new: true }
);
console.log(user ? "Admin ban gaya: " + user.email : "User nahi mila");
await mongoose.disconnect();