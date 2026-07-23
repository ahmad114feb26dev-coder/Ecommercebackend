const multer = require('multer');
const path = require('path');

// --- Multer Storage Configuration ---
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Yeh images ko 'uploads' folder mein save karega
        cb(null, './uploads'); 
    },
    filename: function (req, file, cb) {
        // Image ka unique naam set karne ke liye (Date + Original Extension)
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});

// Multer ko initialize kiya
const upload = multer({ storage: storage });

module.exports = upload;