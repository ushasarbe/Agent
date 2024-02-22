import { NextFunction, Request, Response, Router } from 'express';
//import { Socket, Message } from 'zeromq';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 *
 *
 * @class DemoRoute
 */
export class StatusRoute extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class StatusRoute
   * @constructor
   */
  constructor() {
    super();
  }

  /**
   * Create the route.
   *
   * @class StatusRoute
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.get(req, res, next));

    return router;
  }

  private async get(req: Request, res: Response, next: NextFunction): Promise<void> {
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
}
