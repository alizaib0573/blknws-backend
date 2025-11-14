// server.js (your Express backend)
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import fetch from "node-fetch";
import FormSubmission from "./model/form.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Submit form and save to Mongo + Brevo
app.post("/api/submit-form", async (req, res) => {
  try {
    const {
      Name,
      Email,
      Location,
      EarlyAccess,
      FirstInvites,
      Updates,
      Policy,
    } = req.body;

    if (!Name || !Email || !Location) {
      return res.status(400).json({
        success: false,
        message: "Name, Email, and Location are required.",
      });
    }

    // Save to MongoDB
    const newSubmission = new FormSubmission({
      Name,
      Email,
      Location,
      EarlyAccess: EarlyAccess ?? true,
      FirstInvites: FirstInvites ?? true,
      Updates: Updates ?? true,
      Policy: Policy ?? false, // 👈 ensure default false if not sent
    });
    await newSubmission.save();

    // Save to Brevo
    const brevoResponse = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        email: Email,
        attributes: {
          NAME: Name,
          LOCATION: Location,
          EARLYACCESS: EarlyAccess,
          FIRSTINVITES: FirstInvites,
          UPDATES: Updates,
          POLICY: Policy ?? false, // 👈 pass along
        },
        listIds: [2],
        updateEnabled: true,
      }),
    });

    if (!brevoResponse.ok) {
      const errText = await brevoResponse.text();
      console.error("Brevo error:", errText);
      return res
        .status(500)
        .json({ success: false, message: "Failed to save to Brevo" });
    }

    res
      .status(200)
      .json({ success: true, message: "Form submitted & saved to Brevo!" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
