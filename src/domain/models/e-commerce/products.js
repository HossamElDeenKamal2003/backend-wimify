const mongoose = require('mongoose');

const productsSchema = new mongoose.Schema({
    iamges: {
        type: [],
    },
    title: {
        type: String,
        required: true,
    },
    description:{
        type: String,
        required: true,
    },
    traderId: {
        type: mongoose.Types.ObjectId,
        ref: 'traders'
    },
    price: {
        type: Number,
        required: true,
    },
    discount: {
        type: Number,
        default: 0
    },
    quantity: {
        type: Number,
        default: 0
    }
});

const productsModel = mongoose.model('products', productsSchema);

module.exports = productsModel;