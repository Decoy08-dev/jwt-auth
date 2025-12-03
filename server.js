const express = require('express');
const mongoose = require('mongoose');
const config = require('./config');
const authRoutes = require('./routes/auth');
const cookieParser = require('cookie-parser');

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.get('/', (req, res) => res.send('JWT Auth Service'));

async function start() {
    await mongoose.connect(config.mongoUri);
    console.log('mongo connected');
    app.listen(config.port, ()=> console.log('server listening on',config.port));
}
start().catch(err => {
    console.error('Failed to start',err);
});
