const Order = require('../model/Order'); 
const Cart = require('../model/Cart'); 
// --- NAYA: Product model import kiya taa ke stock update kar sakein ---
const Product = require('../model/cartschema'); // Apna sahi path likhein agar file ka naam different hai

const placeOrder = async (req, res) => {
    try {
        const { items, totalAmount, shippingDetails, paymentMethod } = req.body;

        const newOrder = new Order({
            userId: req.user.id,
            items: items,
            totalAmount: totalAmount,
            shippingDetails: shippingDetails,
            paymentMethod: paymentMethod
        });

        await newOrder.save();

        await Cart.findOneAndUpdate(
            { userId: req.user.id },
            { $set: { items: [] } },
            { new: true }
        );

      
    // --- STOCK MINUS LOGIC ---
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const productId = item.product._id ? item.product._id : item.product; 

            // Quantity ko force karke Number mein badlein
            const qtyToReduce = Number(item.quantity); 

            // $inc mein -qtyToReduce ka matlab hai subtract karna
            await Product.findByIdAndUpdate(
                productId,
                { $inc: { qty: -qtyToReduce } } 
            );
        }
        // ------------------------------------------------

        res.status(201).json({ 
            success: true,
            message: "Order placed successfully!", 
            order: newOrder 
        });

    } catch (error) {
        console.error("Order Place Error:", error);
        res.status(500).json({ 
            success: false,
            error: "Failed to place order.", 
            details: error.message 
        });
    }
};

const getSellerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ "items.sellerId": req.user.id })
            .populate('items.product', 'title image price')
            .sort({ createdAt: -1 }); 

        const sellerOrders = orders.map(order => {
            const myItems = order.items.filter(
                item => item.sellerId.toString() === req.user.id.toString()
            );

            return {
                _id: order._id,
                shippingDetails: order.shippingDetails,
                paymentMethod: order.paymentMethod,
                orderStatus: order.orderStatus,
                date: order.createdAt,
                items: myItems 
            };
        });

        res.status(200).json({ success: true, orders: sellerOrders });
    } catch (error) {
        console.error("Fetch Seller Orders Error:", error);
        res.status(500).json({ success: false, error: "Failed to fetch orders" });
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id })
            .populate('items.product', 'title image price') 
            .sort({ createdAt: -1 }); 

        res.status(200).json({ success: true, orders });
    } catch (error) {
        console.error("Fetch My Orders Error:", error);
        res.status(500).json({ success: false, error: "Failed to fetch orders" });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const orderId = req.params.id;

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId, 
            { orderStatus: status }, 
            { new: true }
        );

        res.status(200).json({ success: true, message: "Status Updated", order: updatedOrder });
    } catch (error) {
        console.error("Update Status Error:", error);
        res.status(500).json({ success: false, error: "Failed to update status" });
    }
};

function abc () {
    
}

module.exports = {
    placeOrder,
    getSellerOrders,
    getMyOrders,
    updateOrderStatus,
};