import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

import AllRoutes from './routes';
import { setupSwagger } from './config/swagger.config';

const app = express();
app.use(express.json());

app.use('/', AllRoutes);
setupSwagger(app);

export default app;
