const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

// REMOVED 'next' from the function parameters
userSchema.pre("save", async function() {
    // Only hash if password is new or changed
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // No need to call next() here in async functions!
});

module.exports = mongoose.model("User", userSchema);