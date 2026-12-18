import cors from 'cors';
import express from 'express';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import apiRoutes from './routes/index.js';

const app = express();

app.use(express.json());

const clientUrl = process.env.CLIENT_URL;
if (clientUrl) {
  app.use(cors({ origin: clientUrl }));
} else if (process.env.NODE_ENV !== 'test') {
  throw new Error('CLIENT_URL is required to configure CORS.');
}

app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
