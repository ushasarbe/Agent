import { Application } from 'express';

import { createRoutesAPI } from './api';
import createRoot from './root';

export default function createRoutes(app: Application): Application {
  // API Routes
  createRoutesAPI(app);
  createRoot(app);

  return app;
}
