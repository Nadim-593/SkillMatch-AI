require('dotenv').config();
const connectDB = require('./db');
const { seedLearningResources } = require('./seedResources');
const { seedSampleJobs } = require('./seedJobs');

const run = async () => {
  try {
    console.log('[INFO] Starting database seed process...');
    await connectDB();
    await seedLearningResources();
    await seedSampleJobs();
    console.log('[INFO] Database seed completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('[FATAL] Database seed failed:', error);
    process.exit(1);
  }
};

run();
