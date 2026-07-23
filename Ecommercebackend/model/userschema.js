const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["buyer", "seller"],
    required: true
  },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true }, // unique: true zaroor lagayein
  password: { type: String, required: true },
  Fname: { type: String },
  cnic: { type: String },
  otp: { type: String }, 
  isVerified: { type: Boolean, default: false } // Yeh field add karein
});

module.exports = mongoose.model("User", userSchema);