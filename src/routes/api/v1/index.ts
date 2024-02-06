import { Application, Router } from 'express';
import url from 'url';

import { DemoRoute } from './demo';

export default (urlBase: string, app: Application): void => {
  app.use(url.resolve(urlBase, 'demo'), new DemoRoute().use(Router()));
};
