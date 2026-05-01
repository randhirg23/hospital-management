const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const admin = await User.findOne({ email: 'admin@hospital.com' });
    if (admin) {
      admin.password = 'adminpassword123';
      await admin.save();
      console.log('Admin password explicitly reset to: adminpassword123');
    } else {
      console.log('Admin user not found in DB!');
    }
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
resetAdmin();
