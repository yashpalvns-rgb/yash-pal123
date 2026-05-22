require('dotenv').config();
const mongoose = require('mongoose');

const reset = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/team_task_manager');
    console.log('Connected to DB for reset...');
    
    await mongoose.connection.db.dropDatabase();
    console.log('Database dropped successfully!');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Reset failed:', err);
    process.exit(1);
  }
};

reset();
