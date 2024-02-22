import { NextFunction, Request, Response, Router } from 'express';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);


/**
 *
 *
 * @class Demo3Route
 */
export class Demo3Route extends BaseAPIRoute {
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
   * @class Demo3Route
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.get(req, res, next));
    router.post('/', (req: Request, res: Response, next: NextFunction) => this.post(req, res, next));
    router.put(
      '/',
      BaseAPIRoute.validation.validateBody('api/v1/demo3/data'),
      (req: Request, res: Response, next: NextFunction) => this.put(req, res, next)
    );

    return router;
  }

  private get(req: Request, res: Response, next: NextFunction): void {
    const method = 'get';

    try {
      res.json({
        message: 'get demo2',
        data: {},
      });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async put(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'put';

    try {
      const numbers: number[] = req.body.number;
      console.log("value of req",req.body.number);
      const reverseArray = numbers.reverse();
    // Send the sum as a response
    console.log("reversed array",reverseArray);
    res.status(200).json({ reverseArray});
  } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  private post(req: Request, res: Response, next: NextFunction): void {
    const method = 'post';

    try {
      res.json({
        message: 'get demo3',
        data: {},
      });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
