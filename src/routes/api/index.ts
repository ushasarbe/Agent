import { Application } from 'express';

import CreateV1Routes from './v1';

export function createRoutesAPI(app: Application): Application {
  CreateV1Routes('/api/v1/', app);

  return app;
}
