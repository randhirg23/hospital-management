const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // Update path

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const adminExists = await User.findOne({ email: 'admin@hospital.com' });
    if (adminExists) {
      console.log('Admin already exists!');
      process.exit();
    }

    const admin = new User({
      name: 'Super Admin',
      email: 'admin@hospital.com',
      password: 'adminpassword123',
      phone: '1234567890',
      role: 'admin',
    });

    await admin.save();
    console.log('Admin user seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
