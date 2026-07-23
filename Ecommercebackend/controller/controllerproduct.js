const Product = require("../model/cartschema");

// ------------------------------------------
// Naya Product Add karne wala function (Fixed)
// ------------------------------------------
const Cart = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Product image is required" });
        }

        const { title, description, category, price, qty, companyName } = req.body;
        const imagePath = req.file.path; 

        const userId = req.user.id; 

        const newProduct = await Product.create({
            userId,
            image: imagePath,
            title,
            description,
            category, 
            price,
            qty,
            companyName,
            isDeleted: false // FIX: Default false set kiya hai taake API easily filter kar sake
        });

        res.status(201).json({ message: "Product Add Successful", product: newProduct });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


// Seller ke Products Fetch karne ke liye


const getProducts = async (req, res) => {
    try {
        const userId = req.user.id; 
        const page = parseInt(req.query.page) || 1;
        
        const limit = 6; 
        
     
        const skip = (page - 1) * limit; 
        const query = { 
            userId: userId, 
            isDeleted: { $ne: true } 
        };
        const totalProducts = await Product.countDocuments(query);
        const totalPages = Math.ceil(totalProducts / limit);

        const userProducts = await Product.find(query)
            .sort({ _id: -1 })
            .skip(skip)
            .limit(limit);

     
        res.status(200).json({
            success: true,
            currentPage: page,
            totalPages: totalPages,
            totalProducts: totalProducts,
            products: userProducts 
        });

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};


// Product Delete Karne Ka Logic

const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const userId = req.user.id;

        // 👇 Database se permanently delete karne ke liye findOneAndDelete use karein
        const deletedProduct = await Product.findOneAndDelete(
            { _id: productId, userId: userId }
        );

        if (!deletedProduct) {
            return res.status(404).json({ message: "Product not found or unauthorized" });
        }

        res.status(200).json({ message: "Product deleted permanently from database" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting product", error: error.message });
    }
};


// Product Update Karne Ka Logic

const updateProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const userId = req.user.id;
        
        const { title, description, category, price, qty, companyName } = req.body;

        let updateData = { title, description, category, price, qty, companyName };
      
        if (req.file) {
            updateData.image = req.file.path;
        }

        const updatedProduct = await Product.findOneAndUpdate(
            { _id: productId, userId: userId },
            updateData,
            { returnDocument: 'after' } // 👈 Mongoose warning fixed here
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: "Product not found or unauthorized" });
        }

        res.status(200).json({ message: "Product updated successfully", product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: "Error updating product", error: error.message });
    }
};


// All Products Fetch Karne ka logic (Pagination)

const getAllProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        // Total products count for pagination
        const query = { isDeleted: { $ne: true } };
        const totalProducts = await Product.countDocuments(query);
        const totalPages = Math.ceil(totalProducts / limit);

        // Aggregation Pipeline
        const products = await Product.aggregate([
            // 1. Sirf active products ko filter karein
            { $match: query },
            
            // 2. Har seller ki products ko group karke unko rank karein
            {
                $setWindowFields: {
                    partitionBy: "$sellerId", // Yahan apna seller field name dalein (e.g., "$seller", "$vendorId")
                    sortBy: { _id: -1 },      // Latest product sab se upar
                    output: {
                        rank: { $documentNumber: {} } // Latest ko rank 1 milega, purani ko 2, 3...
                    }
                }
            },
            
            // 3. Sorting logic ke liye fields add karein
            {
                $addFields: {
                    // Agar rank 1 hai (latest), toh isLatest = 1, warna 0
                    isLatestOfSeller: { $cond: [{ $eq: ["$rank", 1] }, 1, 0] },
                    // Baki products ko shuffle karne ke liye random number generate karein
                    randomOrder: { $rand: {} } 
                }
            },
            
            // 4. Products ko sort karein
            {
                $sort: {
                    isLatestOfSeller: -1, // Rank 1 wale (Latest) sab se top par aayenge
                    randomOrder: 1        // Baki bache hue products randomly shuffle honge
                }
            },
            
            // 5. Pagination apply karein
            { $skip: skip },
            { $limit: limit },

            // 6. Extra fields (rank, randomOrder) ko response se remove karein (Optional)
            {
                $project: {
                    rank: 0,
                    isLatestOfSeller: 0,
                    randomOrder: 0
                }
            }
        ]);

        res.status(200).json({
            success: true,
            currentPage: page,
            totalPages: totalPages,
            totalProducts: totalProducts,
            products: products
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching products", error: error.message });
    }
};




// --- BACKEND CONTROLLER ---
const getProductsByCategory = async (req, res) => {
    try {
        const categoryQuery = req.query.category;
        
        // 1. Pagination ke variables set karna
        const page = parseInt(req.query.page) || 1; 
        const limit = parseInt(req.query.limit) || 12; // Ek page par 12 products
        const skip = (page - 1) * limit; // Pichli products ko skip karne ka formula

        // 2. Query filter banana
        let filter = {};
        if (categoryQuery) {
            // Case-insensitive search
            filter.category = { $regex: new RegExp(`^${categoryQuery}$`, "i") };
        }

        // 3. Database se products aur total count mangwana
        // .skip() purani products chhor deta hai aur .limit() sirf 12 uthata hai
        const products = await Product.find(filter).skip(skip).limit(limit);
        
        // Total products count karna taake total pages nikal sakein
        const totalProducts = await Product.countDocuments(filter);
        const totalPages = Math.ceil(totalProducts / limit);

        // 4. Frontend ko response bhejna
        res.status(200).json({ 
            success: true, 
            products: products,
            pagination: {
                currentPage: page,
                totalPages: totalPages,
                totalProducts: totalProducts
            }
        });

    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({ 
            success: false,
            message: "Server Error", 
            error: error.message 
        });
    }
};

module.exports = { getProductsByCategory }; // Export karna na bhooliyega

module.exports = { Cart, getProducts, deleteProduct, updateProduct, getAllProducts,getProductsByCategory };