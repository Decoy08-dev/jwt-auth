const jwt = require('jsonwebtoken');
const config = require('../config');

exports.authenticate = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message : 'No token provided'});
    jwt.verify(token, config.accessTokenSecret, (err, payload) => {
        if (err) return res.status(401).json({ mesaage : 'Invalid or expired token'});
        req.user = payload;
        next();
    });
};
