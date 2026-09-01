import db from "../config/db.js"

const getAllProductsStmt = db.prepare(`
            SELECT products.id, products.name, products.price, products.image, 
            categories.id AS categoryId, categories.name AS categoryName
            FROM products 
            JOIN categories ON products.categoryId = categories.id
        `); 

const getAllProductsByCategoryStmt = db.prepare(`
            SELECT products.id, products.name, products.price, products.image, 
            categories.id AS categoryId, categories.name AS categoryName
            FROM products 
            JOIN categories ON products.categoryId = categories.id
            WHERE products.categoryId = ?
        `);           
const getSingleProductStmt = db.prepare(`
            SELECT products.id, products.name, products.price, products.image, 
            categories.id AS categoryId, categories.name AS categoryName
            FROM products 
            JOIN categories ON products.categoryId = categories.id
            WHERE products.id = ?
        `);    

export const getProducts = (req, res) => {

    try {       

        const products = getAllProductsStmt.all(); 

        return res.status(200).json({
            success: true,
            data: products
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }

}

export const getProductsByCategory = (req, res) => {
    try {
        const {id: categoryId} = req.params;     

        const products = getAllProductsByCategoryStmt.all(categoryId); 

        return res.status(200).json({
            success: true,
            data: products
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getProduct =  (req, res) => {
    try {
        const {id} = req.params;               

        const product = getSingleProductStmt.get(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}