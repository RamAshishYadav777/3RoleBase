const mongoose = require('mongoose');

const connectDB = () => {
    const MONGO_URI = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/rolebase_db';
    mongoose.connect(MONGO_URI)
        .then(() => console.log('Connected to MongoDB'))
        .catch(err => console.error('MongoDB Connection Error:', err));
};

module.exports = connectDB;
