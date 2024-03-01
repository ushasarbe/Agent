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
    router.get('/status', (req: Request, res: Response, next: NextFunction) => this.getStatus(req, res, next));
    return router;
  }

  private async getStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getStatus';

    try {
      // Send ZMQ request with { "operation": "getconfig" }
      const message = { operation: 'getconfig' };
      if (!message) {
        res.status(400).json({
          message: 'Operation is required in get method.',
        });
        return;
      }
      //const operation = JSON.stringify({message});
      console.log("You have passed this message", JSON.stringify(message));
      await this.zeroMQRequester.request(JSON.stringify(message));

      res.json({ success: true, message: 'Message sent successfully.' });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}

