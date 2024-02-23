import { Application, Router } from 'express';
import url from 'url';

import { DemoRoute } from './demo';
//import { Demo2Route } from './demo2';
import { Storage } from './storage';
import { Demo3Route } from './demo3';
import { Zmq } from './zmq';
import { StatusRoute } from './status';

const storageInstance = Storage.getInstance();
//const zeroMQRequester = ZeroMQRequester.getInstance();
export default (urlBase: string, app: Application): void => {
  app.use(url.resolve(urlBase, 'demo'), new DemoRoute().use(Router()));
  app.use(url.resolve(urlBase, 'storage'), storageInstance.use(Router()));
  app.use(url.resolve(urlBase, 'zmq'), new Zmq().use(Router()));
  app.use(url.resolve(urlBase, 'demo3'), new Demo3Route().use(Router()));
  app.use(url.resolve(urlBase, 'status'), new StatusRoute().use(Router()));
};
