const mongoose = require('mongoose');

const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is required in environment variables');
  }
  await mongoose.connect(uri, { autoIndex: true });
  return mongoose.connection;
};

module.exports = connectDB;
