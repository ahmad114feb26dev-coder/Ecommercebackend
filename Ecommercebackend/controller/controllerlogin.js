const User = require("../model/userschema");
const bcrypt = require("bcrypt"); 
const jwt = require("jsonwebtoken"); // JWT import karein

// JWT Secret Key (Isay hamesha .env file mein rakhna chahiye)
const JWT_SECRET = "mera_super_secret_key_123"; 

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Login attempt for:", email);

    // 1. Email check karna
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 2. Password check karna
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Password" });
    }

    // 3. Token Generate Karein (Isme user ki ID aur role save hoga)
    const token = jwt.sign(
        { id: user._id, role: user.role }, 
        JWT_SECRET, 
        { expiresIn: "1d" } // Token 1 din baad expire ho jayega
    );

    // 4. Response bhejna (Is user object mein role mojood hoga jo frontend use karega)
    res.status(200).json({
      message: "Login Successful",
      user, 
      token, 
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { login };