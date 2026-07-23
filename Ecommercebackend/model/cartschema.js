const mongoose = require("mongoose");

const cartschema = new mongoose.Schema(
    {
        userId: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: "User", 
            required: true 
        },
        companyName: { type: String, required: true }, // NAYA FIELD ADDED
        image: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        category: { type: String, required: true },
        price: { type: Number, required: true },
      qty: {
        type: Number, // Yahan 'Number' hona chahiye, 'String' nahi!
        default: 0
    },
        isDeleted: {type: Boolean, default: false}
    },
    { 
        timestamps: true // Iski wajah se createdAt aur updatedAt automatically add hote hain
    }
);

module.exports = mongoose.model("Product", cartschema);