import { Application, Router } from 'express';

import { createRoutesAPI } from './api';
import { RootRoute } from './root';

export default function createRoutes(app: Application): Application {
  const router: Router = Router();

  // API Routes
  createRoutesAPI(app);

  app.use('/', new RootRoute().use(router));

  return app;
}
