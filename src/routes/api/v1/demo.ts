import { NextFunction, Request, Response, Router } from 'express';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 *
 *
 * @class DemoRoute
 */
export class DemoRoute extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class UserRoute
   * @constructor
   */
  constructor() {
    super();
  }

  /**
   * Create the route.
   *
   * @class DemoRoute
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.get(req, res, next));
    router.put(
      '/',
      BaseAPIRoute.validation.validateBody('api/v1/demo/data'),
      (req: Request, res: Response, next: NextFunction) => this.put(req, res, next)
    );

    return router;
  }

  private get(req: Request, res: Response, next: NextFunction): void {
    const method = 'get';

    try {
      res.json({
        message: 'get demo',
        data: {},
      });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async put(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'put';

    try {
      res.json({
        message: 'put demo',
        data: req.body,
      });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
