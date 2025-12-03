const mongoose = require('mongoose');
const tokenSchema = new mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    token :{
        type : String,
        required : true
    },
    expiresAt : {
        type : Date,
        required : true
    },
    createdAt : {
        type : Date,
        default : Date.now
    },
    revoked : {
        type : Boolean,
        default : false
    },
});
module.exports = mongoose.model('RefreshToken',tokenSchema);