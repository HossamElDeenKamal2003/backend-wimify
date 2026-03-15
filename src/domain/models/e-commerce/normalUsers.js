const mongoose = require('mongoose');

const users = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true,
    },
    username: {
        type: String,
    },
    password: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        default: ""
    },
    verify: {
        type: Boolean,
        default: false
    }
});

const globalUsers = mongoose.model('globalUsers', users);

module.exports = globalUsers;