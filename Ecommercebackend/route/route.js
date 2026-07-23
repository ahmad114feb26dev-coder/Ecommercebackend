const express = require('express');
const exp = express.Router();

const upload = require('../middleware/multer'); 
const authMiddleware = require('../middleware/authMiddleware');

// --- Product / Seller Controllers ---
const { Cart, getProducts, deleteProduct, updateProduct , getAllProducts } = require('../controller/controllerproduct');

// --- Auth Controllers ---
const { signup } = require('../controller/controllersignup');
const { login } = require('../controller/controllerlogin');
const { verifyOtp } = require('../controller/verifyOtp');

// --- NAYA: Shopping Cart Controllers Import karein ---
const { getCart, addToCart, updateQuantity, removeFromCart } = require('../controller/cartController');
const { placeOrder, getSellerOrders, getMyOrders , updateOrderStatus } = require('../controller/orderController');
const favoriteController = require("../controller/favoriteController");
const { getProductsByCategory } = require("../controller/controllerproduct");

// ==========================================
// AUTH ROUTES
// ==========================================
exp.post('/signup', signup);
exp.post('/login', login);
exp.post('/verify-otp', verifyOtp);

// ==========================================
// SELLER / PRODUCT ROUTES 
// (Aapne inka naam '/cart' rakha hua hai product k liye)
// ==========================================
exp.post('/cart', authMiddleware, upload.single('image'), Cart); // Add Product
exp.get('/cart', authMiddleware, getProducts); // Get User Products
exp.delete('/cart/:id', authMiddleware, deleteProduct); // Delete Product
exp.put('/cart/:id', authMiddleware, upload.single('image'), updateProduct); // Update Product

exp.get('/all-products', getAllProducts);

// ==========================================
// NAYA: SHOPPING CART ROUTES (Buyer Dashboard k liye)
// ==========================================
// Note: GET '/cart' pehle se products fetch k liye use ho raha hai,
// is liy shopping cart item mangwany k liye hum '/my-cart' use kar rahy hain.
exp.get('/my-cart', authMiddleware, getCart); 
exp.post('/cart/add', authMiddleware, addToCart);
exp.put('/cart/update/:itemId', authMiddleware, updateQuantity);
exp.delete('/cart/remove/:itemId', authMiddleware, removeFromCart);
// --- PLACE ORDER ROUTE ---
exp.post('/order', authMiddleware, placeOrder);
exp.get('/seller-orders', authMiddleware, getSellerOrders);
exp.get('/my-orders', authMiddleware, getMyOrders);
exp.put('/order/status/:id', authMiddleware, updateOrderStatus);



exp.get("/favorites", authMiddleware, favoriteController.getFavorites);
exp.post("/favorites/toggle", authMiddleware, favoriteController.toggleFavorite);
exp.get('/category-products', getProductsByCategory);

module.exports = exp;