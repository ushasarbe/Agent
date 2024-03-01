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
      // const { operation } = req.body;
      const { operation } = req.body;
      //console.log("you have passed this message",operation);

      // if (!operation)  {
      //   res.json({
      //     operation: 'Message is required in the request body.'
      //   });
      // }
      if (!operation) {
        res.status(400).json({
          message: 'Operation and Config are required in the request body.',
        });
        return;
      }
      const message = JSON.stringify({ operation });
      console.log("You have passed this message", message);
      // const resultString = result.toString('utf-8');  // Assuming utf-8 encoding, adjust if needed
      // console.log(resultString);

      await this.zeroMQRequester.request(message);

      res.json({ success: true, message: 'Message sent successfully.' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

