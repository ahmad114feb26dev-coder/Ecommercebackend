const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    products: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product" // Make sure this matches your Product model name
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model("Favorite", favoriteSchema);