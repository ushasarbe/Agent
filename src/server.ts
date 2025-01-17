import appRoot from 'app-root-path';
import bodyParser from 'body-parser';
import compression from 'compression';
import express, { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status-codes';
import morgan from 'morgan';
import path from 'path';
import responsetime from 'response-time';

import createRoutes from './routes';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 * The server.
 *
 * @class Server
 */
export class Server {
  public app: express.Application;

  /**
   * Bootstrap the application.
   *
   * @class Server
   * @method bootstrap
   * @static
   * @return {Server} Returns the newly created Server.
   */
  public static bootstrap(isDevMode: boolean): Server {
    return new Server(isDevMode);
  }

  /**
   * Constructor.
   *
   * @class Server
   * @constructor
   */
  constructor(isDevMode: boolean) {
    // create expressjs application
    this.app = express();

    // configure application
    this.config(isDevMode);

    // configure paths
    this.paths();

    // add routes
    createRoutes(this.app);

    // print all routes
    try {
      if (isDevMode) {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const expressListEndpoints = require('express-list-endpoints');

        logger.silly('endpoints', JSON.stringify(expressListEndpoints(this.app), undefined, 2));
      }
    } catch (_) {}
  }

  /**
   * Configure application
   *
   * @class Server
   * @method config
   */
  private config(isDevMode: boolean) {
    //
    this.app.enable('trust proxy');

    // disable the express response
    this.app.disable('x-powered-by');

    // enable compression middleware
    this.app.use(compression());

    // enable X-Response-Time
    this.app.use(responsetime());

    // configure pug
    this.app.set('views', path.join(appRoot.path, 'views'));
    this.app.set('view engine', 'pug');

    // use logger middlware
    this.app.use(morgan('dev', isDevMode ? {} : { skip: this.morganSkip }));

    // use json form parser middlware
    this.app.use(bodyParser.json());

    // use query string parser middlware
    this.app.use(bodyParser.urlencoded({ extended: true }));

    // catch 400 and forward to error handler
    this.app.use((err: any, req: Request, res: Response, next: NextFunction) => {
      if (err.status === 400) {
        logger.error(err.message || err);
        
        res.status(httpStatus.BAD_REQUEST).json({
          error_message: `error: ${err.message || 'error-unknown'}`,
          error_type: 'JsonDecodeError',
      
        });
      } else {
        next(err); // Pass the error to the next middleware if it's not a 400 error
      }
    });

    // catch 404 and forward to error handler
    this.app.use((err: any, req: Request, res: Response, next: NextFunction) => {
      logger.error(err.message || err);
      res.status(httpStatus.NOT_FOUND).json({
        message: `error: ${err.message || 'error-unknown'}`,
      });
    });
  }

  private morganSkip(req: Request, res: Response): boolean {
    // TODO: Whitelist and Blacklist URLs
    return res.statusCode < 400;
  }

  /**
   * Create paths
   *
   * @class Server
   * @method routes
   */
  private paths() {
    // add static paths
    this.app.use(express.static('public'));

    // this.app.use(favicon('public/favicon.ico'));
  }
}
