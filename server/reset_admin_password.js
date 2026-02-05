const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const config = require('./config');

mongoose.connect(config.MONGO_URI)
    .then(async () => {
        console.log('Connected to DB...');

        const email = 'admin@logistics.com';
        const admin = await User.findOne({ email });

        if (!admin) {
            console.log('Admin not found!');
        } else {
            console.log('Found Admin:', admin.email);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            admin.password = hashedPassword;
            await admin.save();
            console.log('Password reset to: admin123');
        }
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
