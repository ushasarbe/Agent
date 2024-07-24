import { Application, Router } from 'express';

import { RootRoute } from './root';
import { SwaggerRoute } from './swagger';
import { SchemasRoute } from './schemas';

export default (app: Application): void => {
  app.use('/', new SwaggerRoute().use(Router()));
  app.use('/', new SchemasRoute().use(Router()));
  app.use('/', new RootRoute().use(Router()));
};
