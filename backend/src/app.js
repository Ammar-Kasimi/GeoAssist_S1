import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './config/swagger.js';
import authRoutes from './routes/AuthRoutes.js';
import secteurRoutes from './routes/secteurRoutes.js';
import siteRoutes from './routes/siteRoutes.js';
import technicienRoutes from './routes/technicienRoutes.js';
import interventionRoutes from './routes/interventionRoutes.js';
import statistiqueRoutes from './routes/statistiqueRoutes.js';
import { errorMiddleware } from './middlewares/errorMiddleware.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/api/auth', authRoutes);
app.use('/api/secteurs', secteurRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/techniciens', technicienRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/statistiques', statistiqueRoutes);

app.use(errorMiddleware);

export default app;
