import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import apiRoutes from './routes/index.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

if (!process.env.CLIENT_URL) {
  throw new Error('CLIENT_URL is required to configure CORS.');
}

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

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
