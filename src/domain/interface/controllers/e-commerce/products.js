const productsService = require('../../../../application/services/e-commerce/products');
const { validationResult } = require('express-validator');
const path = require('path');

class ProductsController {
    
    /**
     * Create new product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async createProduct(req, res) {
        try {
            // Check for validation errors
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                // Clean up uploaded images if validation fails
                if (req.files && req.files.length > 0) {
                    req.files.forEach(file => {
                        const filePath = path.join(__dirname, '../../uploads/products', file.filename);
                        require('fs').unlink(filePath, (err) => {
                            if (err) console.error('Error deleting file:', err);
                        });
                    });
                }
                
                return res.status(400).json({
                    success: false,
                    message: "validation_error",
                    errors: errors.array()
                });
            }

            const productData = {
                title: req.body.title,
                description: req.body.description,
                price: req.body.price,
                discount: req.body.discount,
                quantity: req.body.quantity
            };

            // Get traderId from decoded token (set by auth middleware)
            const traderId = req.user.id; // or req.traderId depending on your auth middleware

            // Get uploaded images
            const images = req.files;

            const result = await productsService.createProduct(productData, images, traderId);

            if (result.success) {
                return res.status(201).json({
                    success: true,
                    message: result.message,
                    data: result.data
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: result.message
                });
            }

        } catch (error) {
            console.error('Error in createProduct controller:', error);
            
            // Clean up uploaded images if error occurs
            if (req.files && req.files.length > 0) {
                req.files.forEach(file => {
                    const filePath = path.join(__dirname, '../../uploads/products', file.filename);
                    require('fs').unlink(filePath, (err) => {
                        if (err) console.error('Error deleting file:', err);
                    });
                });
            }

            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }

    /**
     * Update product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async updateProduct(req, res) {
        try {
            // Check for validation errors
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                // Clean up uploaded images if validation fails
                if (req.files && req.files.length > 0) {
                    req.files.forEach(file => {
                        const filePath = path.join(__dirname, '../../uploads/products', file.filename);
                        require('fs').unlink(filePath, (err) => {
                            if (err) console.error('Error deleting file:', err);
                        });
                    });
                }
                
                return res.status(400).json({
                    success: false,
                    message: "validation_error",
                    errors: errors.array()
                });
            }

            const productId = req.params.id;
            const traderId = req.user.id; // or req.traderId

            const updateData = {};
            if (req.body.title) updateData.title = req.body.title;
            if (req.body.description) updateData.description = req.body.description;
            if (req.body.price) updateData.price = req.body.price;
            if (req.body.discount !== undefined) updateData.discount = req.body.discount;
            if (req.body.quantity !== undefined) updateData.quantity = req.body.quantity;

            // Get new images if any
            const newImages = req.files;

            const result = await productsService.updateProduct(productId, updateData, newImages, traderId);

            if (result.success) {
                return res.status(200).json({
                    success: true,
                    message: result.message,
                    data: result.data
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: result.message
                });
            }

        } catch (error) {
            console.error('Error in updateProduct controller:', error);
            
            // Clean up uploaded images if error occurs
            if (req.files && req.files.length > 0) {
                req.files.forEach(file => {
                    const filePath = path.join(__dirname, '../../uploads/products', file.filename);
                    require('fs').unlink(filePath, (err) => {
                        if (err) console.error('Error deleting file:', err);
                    });
                });
            }

            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }

    /**
     * Delete product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async deleteProduct(req, res) {
        try {
            const productId = req.params.id;
            const traderId = req.user.id; // or req.traderId

            const result = await productsService.deleteProduct(productId, traderId);

            if (result.success) {
                return res.status(200).json({
                    success: true,
                    message: result.message
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: result.message
                });
            }

        } catch (error) {
            console.error('Error in deleteProduct controller:', error);
            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }

    /**
     * Get all products for authenticated trader
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getMyProducts(req, res) {
        try {
            const traderId = req.user.id; // or req.traderId

            const result = await productsService.getTraderProducts(traderId);

            if (result.success) {
                return res.status(200).json({
                    success: true,
                    data: result.data,
                    fromCache: result.fromCache || false
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: result.message
                });
            }

        } catch (error) {
            console.error('Error in getMyProducts controller:', error);
            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }

    /**
     * Get single product by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getProductById(req, res) {
        try {
            const productId = req.params.id;
            const traderId = req.user.id; // or req.traderId

            const result = await productsService.getProductById(productId, traderId);

            if (result.success) {
                return res.status(200).json({
                    success: true,
                    data: result.data,
                    fromCache: result.fromCache || false
                });
            } else {
                return res.status(404).json({
                    success: false,
                    message: result.message
                });
            }

        } catch (error) {
            console.error('Error in getProductById controller:', error);
            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }

    /**
     * Get public product details (no auth required)
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getPublicProduct(req, res) {
        try {
            const productId = req.params.id;

            // Get product without trader ownership check
            const product = await productsModel.findById(productId)
                .populate('traderId', 'name email phone storeName');

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "product_not_found"
                });
            }

            return res.status(200).json({
                success: true,
                data: product
            });

        } catch (error) {
            console.error('Error in getPublicProduct controller:', error);
            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }

    /**
     * Update product quantity
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async updateQuantity(req, res) {
        try {
            const productId = req.params.id;
            const traderId = req.user.id;
            const { quantity } = req.body;

            if (quantity === undefined || quantity < 0) {
                return res.status(400).json({
                    success: false,
                    message: "invalid_quantity"
                });
            }

            const result = await productsService.updateProduct(
                productId, 
                { quantity }, 
                null, 
                traderId
            );

            if (result.success) {
                return res.status(200).json({
                    success: true,
                    message: "quantity_updated_successfully",
                    data: result.data
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: result.message
                });
            }

        } catch (error) {
            console.error('Error in updateQuantity controller:', error);
            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }

    /**
     * Toggle product discount
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async toggleDiscount(req, res) {
        try {
            const productId = req.params.id;
            const traderId = req.user.id;
            const { discount } = req.body;

            if (discount === undefined || discount < 0 || discount > 100) {
                return res.status(400).json({
                    success: false,
                    message: "invalid_discount_value"
                });
            }

            const result = await productsService.updateProduct(
                productId,
                { discount },
                null,
                traderId
            );

            if (result.success) {
                return res.status(200).json({
                    success: true,
                    message: "discount_updated_successfully",
                    data: result.data
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: result.message
                });
            }

        } catch (error) {
            console.error('Error in toggleDiscount controller:', error);
            return res.status(500).json({
                success: false,
                message: "internal_server_error",
                error: error.message
            });
        }
    }
}

module.exports = new ProductsController();