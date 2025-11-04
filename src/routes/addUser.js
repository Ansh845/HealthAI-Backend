import express from "express";
import mongoose from "mongoose";
import User from "../models/User"; // adjust path if needed

const router = express.Router();

// POST /addUser
router.post("/addUser", async (req, res) => {
  try {
    console.log("➡️ addUser called with body:", req.body);

    const { name, email, clerkId, role } = req.body;

    // Validate required fields
    if (!name || !email || !clerkId) {
      return res.status(400).json({ error: "Name, email, and clerkId are required." });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ clerkId });
    if (existingUser) {
      return res.status(200).json({ message: "User already exists.", user: existingUser });
    }

    // Create new user
    const newUser = new User({
      name,
      email,
      password,
      clerkId,
      role: role || "patient",
    });

    // Save to MongoDB
    const savedUser = await newUser.save();

    console.log("✅ User added successfully:", savedUser);

    res.status(201).json({
      message: "User added successfully!",
      user: savedUser,
    });
  } catch (error) {
    console.error("❌ Error adding user:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

export default router;
