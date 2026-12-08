const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Donation = require("./models/Donation");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });

// Home Route
app.get("/", (req, res) => {
  res.send("FoodBridge Backend is Running Successfully!");
});

// Registration API
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, phone, password, role, location } = req.body;

    if (!name || !email || !phone || !password || !role || !location) {
      return res.status(400).json({
        message: "Please fill all fields.",
      });
    }

    if (!["donor", "ngo"].includes(role)) {
      return res.status(400).json({
        message: "Invalid user role.",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      role,
      location,
    });

    await newUser.save();

    res.status(201).json({
      message: "Registration successful!",
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed.",
      error: error.message,
    });
  }
});

// Login API
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      message: "Login successful!",
      token,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed.",
      error: error.message,
    });
  }
});

// Add Food Donation API
app.post("/api/donations", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: "Database is not connected.",
      });
    }

    const { foodName, category, quantity, expiry, location, details } =
      req.body;

    if (!foodName || !category || !quantity || !expiry || !location) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const donation = new Donation({
      foodName,
      category,
      quantity: Number(quantity),
      expiry,
      location,
      details,
    });

    await donation.save();

    res.status(201).json({
      message: "Food donation submitted successfully!",
      donation,
    });
  } catch (error) {
    res.status(500).json({
      message: "Donation submission failed.",
      error: error.message,
    });
  }
});

// Get All Donations API
app.get("/api/donations", async (req, res) => {
  try {
    const donations = await Donation.find().sort({
      createdAt: -1,
    });

    res.json(donations);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch donations.",
      error: error.message,
    });
  }
});

// Server Start
app.listen(PORT, () => {
  console.log(`FoodBridge server running at http://localhost:${PORT}`);
});
