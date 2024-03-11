import { Application, Router } from 'express';
import url from 'url';
import { Zmq } from './zmq';

export default (urlBase: string, app: Application): void => {
  app.use(url.resolve(urlBase, 'zmq'), new Zmq().use(Router()));
};
