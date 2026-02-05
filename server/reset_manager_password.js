const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const config = require('./config');

mongoose.connect(config.MONGO_URI)
    .then(async () => {
        console.log('Connected to DB...');

        const email = 'manager@logistics.com';
        const manager = await User.findOne({ email });

        if (!manager) {
            console.log('Manager not found! Creating one...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('manager123', salt);

            const newManager = new User({
                name: 'Fleet Manager',
                email: 'manager@logistics.com',
                password: hashedPassword,
                role: 'manager'
            });
            await newManager.save();
            console.log('Created Manager: manager@logistics.com / manager123');
        } else {
            console.log('Found Manager:', manager.email);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('manager123', salt);

            manager.password = hashedPassword;
            await manager.save();
            console.log('Password reset to: manager123');
        }
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
