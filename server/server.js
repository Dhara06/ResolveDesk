import 'dotenv/config';
import connectDB from './config/db.js';
import app from './app.js';

const port = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required to connect to MongoDB.');
  }

  await connectDB();

  app.listen(port, () => {
    console.log(`ResolveDesk API listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exitCode = 1;
});
