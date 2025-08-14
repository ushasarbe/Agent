// NOTICE: Required to enable module aliases, Do not move lines
import 'module-alias/register';
// NOTICE: Required to provide CLI, Do not move lines
import '#utils/cli';

import { ajv } from '#libs/schemas';
import express from 'express';
import http from 'http';

import { environment } from '#utils/environment';
import { Logger } from '#utils/logger';

const logger = new Logger(__filename);
logger.info(Logger.methodName(), environment.systemBanner());
logger.info(Logger.methodName(), environment.configBanner());

/**
 * Express instance.
 *
 * @class WWW
 */
class WWW {
  public static async wwwFactory(): Promise<WWW> {
    const method = Logger.methodName();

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

    const res = await environment.validateAgentConfig();
    if (res.valid) {
      logger.info(method, '(%s) Valid', res.validate);
    } else {
      if (res.errors.errors) {
        logger.error(method, '(%s) %s', res.validate, ajv.errorsText(res.errors.errors));
      } else {
        logger.error(method, '(%s) %s', res.validate, res.errors.message);
      }
      process.exit(1);
    }


    return new WWW(environment.development);
  }

  private readonly app: express.Application;
  private readonly httpServer: http.Server;

  private constructor(isDevMode: boolean) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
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
    const method = Logger.methodName();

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
    const method = Logger.methodName();
    const addr = this.httpServer.address();
    const bind = typeof addr === 'string' ? 'pipe ' + addr : 'port ' + (addr ? addr.port : 'Unknown');

    logger.info(method, 'Listening on %s', bind);
  }
}

export const www = WWW.wwwFactory().then(async (instance) => {
  instance.startServer();
  return instance;
});
