// controllerproduct.js ke andar
const getProducts = async (req, res) => {
    try {
        // Yahan 'ProductModel' ki jagah apne Mongoose model ka naam likhein
        const products = await ProductModel.find(); 
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "Data fetch nahi ho saka", error });
    }
};

module.exports = { Cart, getProducts };