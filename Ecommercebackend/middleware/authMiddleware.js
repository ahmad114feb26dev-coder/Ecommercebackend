const jwt = require("jsonwebtoken");
const JWT_SECRET = "mera_super_secret_key_123"; // Wahi secret jo login mein use kiya

const authMiddleware = (req, res, next) => {
    try {
        // Frontend header mein token aise bhejega: "Bearer <token>"
        const token = req.header("Authorization")?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Access Denied. Please Login First!" });
        }

        // Token ko verify karein
        const verifiedUser = jwt.verify(token, JWT_SECRET);
        
        // Verified user ka data (id aur role) req.user mein daal dein taake aagay controllers mein use ho sake
        req.user = verifiedUser;
        
        next(); // Agar token theek hai toh aglay function (Cart) ki taraf bhej do
    } catch (err) {
        res.status(400).json({ message: "Invalid or Expired Token." });
    }
};

module.exports = authMiddleware;