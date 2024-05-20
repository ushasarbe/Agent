import { NextFunction, Request, Response, Router } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import { BaseRoute } from '#baseRoutes/baseRoute';

import { environment } from '#utils/environment';

/**
 * /docs route
 *
 * @class SwaggerRoute
 */
export class SwaggerRoute extends BaseRoute {
  protected readonly swaggerSpec;

  /**
   * Constructor
   *
   * @class SwaggerRoute
   * @constructor
   */
  constructor() {
    super();
    this.swaggerSpec = swaggerJsdoc(SwaggerRoute.options);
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

  protected static readonly options = {
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'BPMS API',
        description: environment.description,
        contact: {
          url: 'https://dev.azure.com/astscience/BPMS/_git/bpms-webserver',
        },
        version: environment.version.version,
      },
      servers: [
        {
          url: 'http://localhost:3000/',
          description: 'Local server',
        },
      ],
      failOnErrors: true,
    },

    apis: ['./src/routes/*.ts'],
  };
}
