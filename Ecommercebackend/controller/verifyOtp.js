// Backend (Node.js + Express + Mongoose) Controller

const User = require('../model/userschema'); // Apna Mongoose User Model yahan import karein

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // 1. User ko email ke zariye MongoDB mein dhundhein
    const user = await User.findOne({ email: email });

    if (!user) {
      return res.status(404).json({ message: "User not found! Please signup." });
    }

    // 2. Check karein ke frontend se aya OTP aur MongoDB wala OTP match kar raha hai ya nahi
    // Note: Agar aapne OTP ko hash kar ke save kiya hai, toh bcrypt.compare() use karein.
    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP! Code match nahi hua." });
    }

    // (Optional) 3. Check karein ke OTP expire to nahi ho gaya
    // if (user.otpExpiry < Date.now()) {
    //   return res.status(400).json({ message: "OTP has expired!" });
    // }

    // 4. Agar OTP match ho jaye, toh user account verify kar dein
    user.isVerified = true;
    user.otp = null; // Security ke liye purana OTP database se hata dein
    await user.save();

    // 5. Frontend ko success response bhej dein
    res.status(200).json({ message: "Verification Successful!" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { verifyOtp };