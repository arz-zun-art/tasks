const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
// Note: If you simplified User.js into the root, use ./User

// Path from previous messages

const User = require("./User");

const app = express();
const SECRET_KEY = "mysecretkey";

// --- MIDDLEWARE SETUP (ONLY ONCE) ---
app.use(cors());
app.use(express.json()); // Essential to read data from Postman

// ==========================================
// ==========================================
// === DB CONNECTION (CLEANED VERSION) ===
// ==========================================
// 1. Removed the "?database=Cluster0" part from the end of the string
const dbURI = "mongodb://raju:raju123@mn8xv6k-shard-00-00.tdctpcd.mongodb.net:27017,ac-mn8xv6k-shard-00-01.tdctpcd.mongodb.net:27017,ac-mn8xv6k-shard-00-02.tdctpcd.mongodb.net:27017/?ssl=true&replicaSet=atlas-118ox8-shard-0&authSource=admin";

mongoose.connect(dbURI, {
        dbName: "jwt-auth" // This tells Mongoose exactly where to save your users
    })
    .then(() => console.log("✅ Cloud MongoDB Connected Successfully!"))
    .catch(err => console.log("❌ Connection Error:", err));
// ==========================================
// ==========================================

// --- THE MIDDLEWARE FOR PROTECTED ROUTES ---
function verifyToken(req, res, next) {
    const header = req.headers.authorization;
    if (!header) return res.status(401).send("No token provided");

    const token = header.split(" ")[1];
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.userId = decoded.userId;
        next();
    } catch (err) {
        res.status(401).send("Invalid token");
    }
}

// --- ROUTES ---

// SIGNUP (Create User)
app.post("/signup", async(req, res) => {
    try {
        const { username, password } = req.body;
        const newUser = new User({ username, password });
        await newUser.save();
        res.status(201).json({ message: "User Created Successfully!" });
    } catch (err) {
        // This line is the most important for you right now!
        console.error("DETAILED ERROR:", err);

        // This sends the actual error message back to Postman
        res.status(500).json({
            error: "Failed to create user",
            message: err.message
        });
    }
});

// ... existing imports (express, mongoose, jwt)
const bcrypt = require("bcryptjs");

// LOGIN ROUTE
app.post("/login", async(req, res) => {
    try {
        const { username, password } = req.body;

        // 1. Find the user by username
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        // 2. Use Bcrypt to compare the typed password with the Hashed password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid Password" });
        }

        // 3. If correct, generate the Token
        const token = jwt.sign({ userId: user._id }, SECRET_KEY, { expiresIn: "1h" });

        res.json({
            message: "Login successful",
            accessToken: token
        });

    } catch (err) {
        res.status(500).json({ error: "Server error during login" });
    }
});

// USER DETAILS (Protected)
app.get("/user-details", verifyToken, async(req, res) => {
    const user = await User.findById(req.userId);
    res.json(user);
});

// --- SERVER START ---
app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));