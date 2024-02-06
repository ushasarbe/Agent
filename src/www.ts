// NOTICE: Required to enable module aliases, Do not move lines
import moduleAlias from 'module-alias';
import path from 'path';
moduleAlias.addAliases({
  '#baseRoutes': path.resolve(__dirname, 'routes', '_base'),
  '#libs': path.resolve(__dirname, 'libs'),
  '#logic': path.resolve(__dirname, 'logic'),
  '#middleware': path.resolve(__dirname, 'middleware'),
  '#shared': path.resolve(__dirname, '..', 'shared'),
  '#templates': path.resolve(__dirname, '..', 'shared', 'templates'),
  '#utils': path.resolve(__dirname, 'utils'),
});

import { ajv } from '#libs/schemas';
import express from 'express';
import http from 'http';

import { environment } from '#utils/environment';
import { Logger } from '#utils/logger';

const logger = new Logger(__filename);
logger.info(environment.systemBanner());

/**
 * Express instance.
 *
 * @class WWW
 */
class WWW {
  public static async wwwFactory(): Promise<WWW> {
    const method = 'wwwFactory';

    const result = await environment.validateConfig();

    if (result.valid) {
      logger.info(method, '(%s) Valid', result.validate);
    } else {
      if (result.errors.errors) {
        logger.error(method, '(%s) %s', result.validate, ajv.errorsText(result.errors.errors));
      } else {
        logger.error(method, '(%s) %s', result.validate, result.errors.message);
      }
      process.exit(1);
    }

    return new WWW(environment.development);
  }

  private readonly app: express.Application;
  private readonly httpServer: http.Server;

  private constructor(isDevMode: boolean) {
    this.app = require('./server').Server.bootstrap(isDevMode).app;
    this.app.set('port', environment.port);

    this.httpServer = http.createServer(this.app);
  }

  public startServer(): void {
    // event handlers
    this.httpServer.on('error', this.onError.bind(this));
    this.httpServer.on('listening', this.onListening.bind(this));

    // create server and listen on provided port (on all network interfaces).
    if (typeof environment.host !== 'undefined' && environment.host)
      this.httpServer.listen(environment.port, environment.host);
    else this.httpServer.listen(environment.port);
  }

  /**
   * Event listener for HTTP server "error" event.
   */
  private onError(error): void {
    const method = 'onError';

    if (error.syscall !== 'listen') {
      throw error;
    }

    const bind = typeof environment.port === 'string' ? 'Pipe ' + environment.port : 'Port ' + environment.port;

    // handle specific listen errors with friendly messages
    switch (error.code) {
      case 'EACCES':
        logger.error(method, '%s requires elevated privileges', bind);
        process.exit(1);
        break;
      case 'EADDRINUSE':
        logger.error(method, '%s is already in use', bind);
        process.exit(1);
        break;
      default:
        throw error;
    }
  }

  /**
   * Event listener for HTTP server "listening" event.
   */
  private onListening(): void {
    const addr = this.httpServer.address();
    const bind = typeof addr === 'string' ? 'pipe ' + addr : 'port ' + (addr ? addr.port : 'Unknown');

    logger.info('Listening on', bind);
  }
}

export const www = WWW.wwwFactory().then(async (instance) => {
  instance.startServer();
  return instance;
});
