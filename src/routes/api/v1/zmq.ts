import { NextFunction, Request, Response, Router } from 'express';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';
import { ZeroMQRequester } from '#libs/bpmsManager'; 
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 *
 *
 * @class DemoRoute
 */
export class Zmq extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class UserRoute
   * @constructor
   */
  private zeroMQRequester: ZeroMQRequester;

  constructor() {
    super();
    this.zeroMQRequester = ZeroMQRequester.getInstance();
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
      BaseAPIRoute.validation.validateBody('api/v1/zmq/data'),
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
    try {
      const { message } = req.body;
      console.log("you have passed this message",message);

      if (!message)  {
        res.json({
          message: 'Message is required in the request body.'
        });
      }
      await this.zeroMQRequester.request(message);

      res.json({ success: true, message: 'Message sent successfully.' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

