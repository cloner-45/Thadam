const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

mongoose.connect(config.MONGO_URI)
    .then(async () => {
        console.log('Connected to DB:', config.MONGO_URI);
        const users = await User.find({}, 'name email role password');
        console.log('Found Users:', users.length);
        users.forEach(u => console.log(`${u.role}: ${u.email} (Hash: ${u.password.substring(0, 10)}...)`));
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
