const Cart = require('../model/Cart');

// 1. GET CART: User ka cart fetch karne k liye
exports.getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ userId: req.user.id }).populate('items.product');
        
        // Agar cart nahi hai to naya empty cart bana do
        if (!cart) {
            cart = await Cart.create({ userId: req.user.id, items: [] });
        }
        
        res.status(200).json({ cart: cart.items });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch cart", details: error.message });
    }
};

// 2. ADD TO CART: Product ko cart main add karne k liye
// ADD TO CART CONTROLLER
exports.addToCart = async (req, res) => {
    try {
        // NAYA: Frontend se aane wali 'quantity' ko bhi receive karein. 
        // Agar quantity na bheji ho tou default 1 rakhy.
        const { productId, quantity = 1 } = req.body; 
        
        let cart = await Cart.findOne({ userId: req.user.id });
        
        if (!cart) {
            cart = new Cart({ userId: req.user.id, items: [] });
        }

        // Check karein k kya product pehle se cart main majood hai?
        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
        
        if (itemIndex > -1) {
            // Agar pehle se hai to pichli quantity mein nayi quantity add (plus) kar do
            cart.items[itemIndex].quantity += quantity; 
        } else {
            // Agar nahi hai to naya product cart items main push kar do aur modal wali quantity lagao
            cart.items.push({ product: productId, quantity: quantity });
        }

        await cart.save();
        await cart.populate('items.product'); // Product ki details populate karein
        
        res.status(200).json({ cart: cart.items });
    } catch (error) {
        res.status(500).json({ error: "Failed to add to cart", details: error.message });
    }
};

// 3. UPDATE QUANTITY: + ya - button se quantity update karne k liye
exports.updateQuantity = async (req, res) => {
    try {
        const { quantity } = req.body;
        const { itemId } = req.params;

        const cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) return res.status(404).json({ error: "Cart not found" });

        const item = cart.items.id(itemId);
        if (item) {
            item.quantity = quantity;
        }

        await cart.save();
        await cart.populate('items.product');
        
        res.status(200).json({ cart: cart.items });
    } catch (error) {
        res.status(500).json({ error: "Failed to update quantity", details: error.message });
    }
};

// 4. REMOVE FROM CART: Cross (X) icon click karne par item delete karne k liye
exports.removeFromCart = async (req, res) => {
    try {
        const { itemId } = req.params;
        
        const cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) return res.status(404).json({ error: "Cart not found" });

        // Item ko array se filter/remove kar dein
        cart.items = cart.items.filter(item => item._id.toString() !== itemId);
        
        await cart.save();
        await cart.populate('items.product');
        
        res.status(200).json({ cart: cart.items });
    } catch (error) {
        res.status(500).json({ error: "Failed to remove item", details: error.message });
    }
};