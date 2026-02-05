const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const config = require('./config');

mongoose.connect(config.MONGO_URI)
    .then(async () => {
        console.log('Connected to DB...');

        // Check for existing admin
        const existingAdmin = await User.findOne({ role: 'admin' });
        if (existingAdmin) {
            console.log('Admin already exists:', existingAdmin.email);
        } else {
            console.log('Creating Admin...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            const admin = new User({
                name: 'System Admin',
                email: 'admin@thadam.com',
                password: hashedPassword,
                role: 'admin',
                globalAlpha: 0.7,
                globalBeta: 0.3
            });
            await admin.save();
            console.log('Admin created: admin@thadam.com / admin123');
        }
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
