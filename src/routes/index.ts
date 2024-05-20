import { Application, Router } from 'express';

import { createRoutesAPI } from './api';
import { RootRoute } from './root';
import { SwaggerRoute } from './swagger';

export default function createRoutes(app: Application): Application {
  const router: Router = Router();

  // API Routes
  createRoutesAPI(app);

  app.use('/', new RootRoute().use(router));
  app.use('/', new SwaggerRoute().use(router));

  return app;
}
