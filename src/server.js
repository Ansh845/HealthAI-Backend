import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./db.js";
import User from "./models/User.js";
import IntakeDocument from "./models/IntakeDocument.js";
import bcrypt from "bcryptjs";

dotenv.config();
const app = express();

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:3001",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 200,
  })
);

// Other middleware
app.use(express.json());

// Connect Database
connectDB();

// Routes
app.get("/", (req, res) => {
  res.json({ message: "Server running successfully 🚀" });
});

app.post("/api/addUser", async (req, res) => {
  try {
    const { clerkId, email, name, role } = req.body;
    console.log("addUser called with:", { clerkId, email, name, role });

    let user = await User.findOne({ clerkId });
    if (!user) {
      user = new User({ clerkId, email, name, role });
      await user.save();
      return res.status(201).json({ message: "User created", user });
    }

    console.log("user exists");
    return res.status(200).json({ message: "User already exists", user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

app.post("/intake/submit", async (req, res) => {
  console.log("user");
  console.log("Intake form submission received");

  try {
    const {
      fullName,
      age,
      phone,
      country,
      budget,
      hasSightseeing,
      sightseeingDays,
      sightseeingPrefs,
      notes,
    } = req.body;
    const pseudonym_id = req.user.pseudonym_id;

    let intakeForm = await IntakeDocument.findOne({ pseudonym_id });

    if (intakeForm) {
      // Update existing document
      intakeForm.fullName = fullName;
      intakeForm.age = age;
      intakeForm.phone = phone;
      intakeForm.country = country;
      intakeForm.budget = budget;
      intakeForm.hasSightseeing = hasSightseeing;
      intakeForm.sightseeingDays = sightseeingDays;
      intakeForm.sightseeingPrefs = sightseeingPrefs;
      intakeForm.notes = notes;
      await intakeForm.save();
      console.log("Intake form updated for user:", pseudonym_id);
      res.status(200).json({
        success: true,
        message: "Intake form updated successfully.",
        received_data: req.body,
      });
    } else {
      // Create new document
      intakeForm = new IntakeDocument({
        fullName,
        age,
        phone,
        country,
        budget,
        hasSightseeing,
        sightseeingDays,
        sightseeingPrefs,
        notes,
        pseudonym_id,
      });
      await intakeForm.save();
      console.log("Intake form created for user:", pseudonym_id);
      res.status(200).json({
        success: true,
        message: "Intake form submitted successfully.",
        received_data: req.body,
      });
    }
  } catch (error) {
    console.error("❌ Error processing intake form:", error);
    res.status(500).json({
      success: false,
      detail: "An unexpected error occurred on the server while processing the form.",
    });
  }
});

app.get("/intake", async (req, res) => {
  try {
    const pseudonym_id = req.user.pseudonym_id;
    const intakeData = await IntakeDocument.findOne({ pseudonym_id });

    if (intakeData) {
      res.json(intakeData);
    } else {
      res.status(404).json({ msg: "Intake form not found" });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

app.post("/intake/edit", async (req, res) => {
  try {
    const {
      fullName,
      age,
      phone,
      country,
      budget,
      hasSightseeing,
      sightseeingDays,
      sightseeingPrefs,
      notes,
      documents,
    } = req.body;
    const pseudonym_id = req.user.pseudonym_id;

    let intakeForm = await IntakeDocument.findOne({ pseudonym_id });

    if (intakeForm) {
      // Update existing document
      intakeForm.fullName = fullName;
      intakeForm.age = age;
      intakeForm.phone = phone;
      intakeForm.country = country;
      intakeForm.budget = budget;
      intakeForm.hasSightseeing = hasSightseeing;
      intakeForm.sightseeingDays = sightseeingDays;
      intakeForm.sightseeingPrefs = sightseeingPrefs;
      intakeForm.notes = notes;
      intakeForm.documents = documents;
      await intakeForm.save();
      console.log("Intake form updated for user:", pseudonym_id);
      res.status(200).json({
        success: true,
        message: "Intake form updated successfully.",
        received_data: req.body,
      });
    } else {
      res.status(404).json({ msg: "Intake form not found" });
    }
  } catch (error) {
    console.error("❌ Error processing intake form:", error);
    res.status(500).json({
      success: false,
      detail: "An unexpected error occurred on the server while processing the form.",
    });
  }
});

app.get("/intake/view", async (req, res) => {
  try {
    const pseudonym_id = req.user.pseudonym_id;
    const intakeData = await IntakeDocument.findOne({ pseudonym_id });

    if (intakeData) {
      res.json(intakeData);
    } else {
      res.status(404).json({ msg: "Intake form not found" });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});


// Start Server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 Server started on port ${PORT}`));