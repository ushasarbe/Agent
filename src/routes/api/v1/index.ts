import { Application, Router } from 'express';
import url from 'url';
import { Status } from './status';

export default (urlBase: string, app: Application): void => {
  app.use(url.resolve(urlBase, 'status'), new Status().use(Router()));
};
