const Favorite = require("../model/Favorite");

// Get all favorites for the logged-in user
exports.getFavorites = async (req, res) => {
    try {
        const userId = req.user.id; // Assuming your auth middleware sets req.user.id
        let favorite = await Favorite.findOne({ userId }).populate("products");
        
        if (!favorite) {
            return res.status(200).json({ favorites: [] });
        }
        
        res.status(200).json({ favorites: favorite.products });
    } catch (error) {
        console.error("Error fetching favorites:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Toggle Favorite (Add if not exists, Remove if exists)
exports.toggleFavorite = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.body;

        let favorite = await Favorite.findOne({ userId });

        if (!favorite) {
            // Create new favorites list for user
            favorite = new Favorite({ userId, products: [productId] });
            await favorite.save();
        } else {
            // Check if product is already in favorites
            const productIndex = favorite.products.indexOf(productId);
            
            if (productIndex > -1) {
                // Remove from favorites
                favorite.products.splice(productIndex, 1);
            } else {
                // Add to favorites
                favorite.products.push(productId);
            }
            await favorite.save();
        }

        // Return updated list populated
        const updatedFavorite = await Favorite.findOne({ userId }).populate("products");
        res.status(200).json({ favorites: updatedFavorite.products });

    } catch (error) {
        console.error("Error toggling favorite:", error);
        res.status(500).json({ message: "Server error" });
    }
};