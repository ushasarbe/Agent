import { NextFunction, Request, Response, Router } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import appRoot from 'app-root-path';
import path from 'path';
import fs from 'fs';

import { BaseRoute } from '#baseRoutes/baseRoute';

import { environment } from '#utils/environment';
import * as swaggerOptions from '#utils/swaggerOptions';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 * /docs route
 *
 * @class SwaggerRoute
 */
export class SwaggerRoute extends BaseRoute {
  static readonly options = {
    definition: {
      ...swaggerOptions,
    },

    apis: [path.join(appRoot.path, 'src', 'routes', '**', '*.ts')],
  };

  protected readonly swaggerSpec;

  /**
   * Constructor
   *
   * @class SwaggerRoute
   * @constructor
   */
  constructor() {
    super();

    const method = Logger.methodName();

    if (environment.packaged) {
      const specFile = path.join(appRoot.path, 'build', 'swagger.json');

      if (fs.existsSync(specFile)) {
        logger.info(method, 'Loading swaggerSpec from %s', specFile);
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        this.swaggerSpec = require(specFile);
      } else {
        logger.warn(method, 'No swaggerSpec at %s', specFile);
        this.swaggerSpec = swaggerJsdoc(SwaggerRoute.options);
      }
    } else {
      logger.info(method, 'Generating swaggerSpec from code');
      this.swaggerSpec = swaggerJsdoc(SwaggerRoute.options);
    }
  }

  /**
   * Create the route.
   *
   * @class RootRoute
   * @method use
   * @static
   */
  public use(router: Router): Router {
    // Swagger page
    router.use('/docs', swaggerUi.serve, swaggerUi.setup(this.swaggerSpec));

    // Swagger documentation in JSON format
    router.get('/docs.json', (req: Request, res: Response, next: NextFunction) => this.getSwaggerJson(req, res, next));

    return router;
  }

  private getSwaggerJson(req: Request, res: Response, next: NextFunction): void {
    res.json(this.swaggerSpec);
  }
}
