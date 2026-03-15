// @ts-nocheck
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');

        const existing = await User.findOne({ email: 'admin@pinkdiamonds.com' });
        if (existing) {
            console.log('Admin already exists!');
            process.exit();
        }

        const hashedPassword = await bcrypt.hash('admin123', 10);

        await User.create({
            name: 'Admin',
            email: 'admin@pinkdiamonds.com',
            password: hashedPassword,
            isAdmin: true
        });

        console.log('Admin created successfully!');
        console.log('Email: admin@pinkdiamonds.com');
        console.log('Password: admin123');
        process.exit();
    })
    .catch(err => {
        console.log('Error:', err);
        process.exit();
    });