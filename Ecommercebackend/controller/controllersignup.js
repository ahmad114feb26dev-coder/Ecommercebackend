const User = require('../model/userschema');
const transporter = require("../nodemailer/mailer");
const bcrypt = require("bcrypt");

// 1. SIGNUP CONTROLLER
const signup = async (req, res) => {
  try {
    // Trim spaces from inputs to avoid empty space bypass
    let { name, email, password, Fname, cnic, role } = req.body;
    name = name?.trim();
    email = email?.trim();
    Fname = Fname?.trim();
    cnic = cnic?.trim();
    role = role?.trim();

    // STRICT VALIDATION 1: Check if any field is empty or missing
    if (!name || !email || !password || !Fname || !cnic || !role) {
      return res.status(400).json({ message: "All fields are strictly required and cannot be empty." });
    }

    // STRICT VALIDATION 2: Email Format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format." });
    }

    // STRICT VALIDATION 3: Password Length & Complexity (Optional but recommended)
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    // STRICT VALIDATION 4: CNIC Format (e.g., 12345-1234567-1)
    const cnicRegex = /^\d{5}-?\d{7}-?\d{1}$/;
    if (!cnicRegex.test(cnic)) {
      return res.status(400).json({ message: "Invalid CNIC format. Use XXXXX-XXXXXXX-X format." });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    
    if (userExists) {
      // Agar user pehle se hai aur verified nahi hai, naya OTP bhejain
      if (!userExists.isVerified) {
        const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
        
        // Update user with new OTP
        userExists.otp = newOtp;
        // Password waghaira update karna chahein toh yahan kar sakte hain
        await userExists.save();

        await transporter.sendMail({
            from: "hellohashmi74@gmail.com", // Make sure to use env variables in production
            to: email,
            subject: "Your New OTP for Registration",
            html: `<h2>Welcome back ${name}!</h2><p>Your new OTP is: <strong>${newOtp}</strong></p>`
        });

        return res.status(200).json({ message: "User is unverified. A new OTP has been sent.", email });
      }
      
      // Agar verified hai toh signup allow na karein
      return res.status(400).json({ message: "User already exists and is fully verified. Please login." });
    } 

    // Generate OTP
    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Yahan tak code tabhi pohnchega jab UPAR KI SAARI VALIDATIONS PASS HONGY
    // Save User to Database with isVerified: false
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      Fname,
      cnic,
      role,
      otp: generatedOtp,
      isVerified: false 
    });
      
    // Send Email
    try {
        await transporter.sendMail({
            from: "hellohashmi74@gmail.com",
            to: email,
            subject: "Your OTP for Registration",
            html: `<h2>Welcome ${name}!</h2>
                   <p>Your 4-digit OTP verification code is: <strong>${generatedOtp}</strong></p>`
        });
    } catch (err) {
        console.log("Email Error:", err.message);
        // Note: Agar email fail ho jaye toh aap user ko delete bhi kar sakte hain yahan
        // await User.findByIdAndDelete(newUser._id);
        // return res.status(500).json({ message: "Failed to send OTP email. Please try again." });
    }

    return res.status(201).json({
      message: "Signup Successful. Please verify your OTP sent to your email.",
      email: newUser.email 
    });

  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

// 2. VERIFY OTP CONTROLLER
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "User is already verified." });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP code" });
    }

    // OTP match ho gaya -> User ko verified mark karein aur OTP remove kar dein
    user.isVerified = true;
    user.otp = undefined; 
    await user.save();

    return res.status(200).json({ message: "OTP Verification Successful. You can now login." });

  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

module.exports = { signup, verifyOtp };