require('dotenv').config();
module.exports = {
    port: process.env.PORT || 4000,
    mongoUri : process.env.MONGO_URI,
    accessTokenSecret : process.env.ACCESS_TOKEN_SECRET,
    refreshTokenSecret : process.env.REFRESH_TOKEN_SECRET,
    accessTokenExpiry : process.env.ACCESS_TOKEN_EXPIRY || '60s',
    refreshTokenExpiry : process.env.REFRESH_TOKEN_EXPIRY || '7d',
};