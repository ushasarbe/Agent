import { Application, Router } from 'express';
import url from 'url';
import { Status } from './status';
import { Config } from './config';

export default (urlBase: string, app: Application): void => {
  app.use(url.resolve(urlBase, 'status'), new Status().use(Router()));
  app.use(url.resolve(urlBase, 'config'), new Config().use(Router()));
};
