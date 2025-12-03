const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const config = require('../config');

const SALT_ROUNDS = 10;

function generateAccessToken(user) {
    return jwt.sign(
        { sub : user._id,
            email : user.email
        },
        config.accessTokenSecret,
        {expiresIn : config.accessTokenExpiry
        }
    );
}

function generateRefreshToken(user) {
    return jwt.sign(
        { sub : user._id},
        config.refreshTokenSecret,
        { expiresIn : config.refreshTokenExpiry}
    );
}

async function saveRefreshToken(userId, token) {
    const decoded = jwt.decode(token);
    const expiresAt = new Date(decoded.exp * 1000);
    const rt = new RefreshToken({ user : userId, token, expiresAt});
    return rt.save();
}

exports.register = async (req, res) => {
    try{
        const { email, password } = req.body;
        if(!email || !password ) return res.status(400).json({message:'email and password required'});
        const existing = await User.findOne({email});
        if (existing) return res.status(409).json({message : 'User already exist'});
        const hash = await bcrypt.hash(password, SALT_ROUNDS);
        const user = await User.create({email, passwordHash : hash});
        return res.status(201).json({ message : 'User Created', userId : user._id});
    } catch (err) {
        console.error(err);
        return res.status(500).json({message: 'Server Error'});
    }
};

exports.login = async (req, res) => {
    try {
         const { email, password } = req.body;
        if(!email || !password ) return res.status(400).json({message:'email and password required'});
        const user = await User.findOne({email});
        if(!user) return res.status(401).json({message : 'Invalid Credentials'});
        const ok = await bcrypt.compare(password, user.passwordHash);
        if(!ok) return res.status(401).json({message : 'Invalid Credentials'});
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);
        await saveRefreshToken(user._id, refreshToken);
        return res.status(500).json({accessToken, refreshToken});
    } catch (err) {
        console.error(err);
        return res.status(500).json({message : ' Server error'});
    }
};

exports.refreshToken = async (req, res) => {
    try{
        const { refreshToken} = req.body;
        if(!refreshToken) return res.status(400).json({message: ' Refresh Token Required'});
        let payload;
        try{
            payload = jwt.verify(refreshToken, config.refreshTokenSecret);
        } catch (e) {
            return res.status(401).json({message : 'Invalid Refrest Token'});
        }
        const stored = await RefreshToken.findOne({token : refreshToken, revoked : false});
        if(!stored) return res.status(401).json({message: "Refresh token revoked or not found "});
        const user = await User.findById(payload.sub);
        if(!user) return res.status(401).json({message: "User no longer exist"});
        stored.revoked = true;
        await stored.save();
        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = generateRefreshToken(user);
        await saveRefreshToken(user._id, newRefreshToken);
        return res.json({ accessToken : newAccessToken, refreshToken : newRefreshToken });
    } catch (err) {
        console.error(err);
        return res.status(500).json({message : 'Server Error'});
    }
};

exports.me = async (req,res)=>{
    const user = await User.findById(req.user.sub).select('-passwordHash');
    res.json({ user });
};


