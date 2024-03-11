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
    router.get('/:module', (req: Request, res: Response, next: NextFunction) => this.getStatus(req, res, next));
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.getAll(req, res, next));
    //router.get('/', (req: Request, res: Response, next: NextFunction) => this.getAll(req, res, next));
    return router;
  }
  

  private async getStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getStatus';

    try {
      // Send ZMQ request with { "operation": "getconfig" }
      const module = req.params.module;
      if (!module) {
        res.status(400).json({
          message: 'Module is required in getStatus method.',
        });
        return;
      }
      const message = { operation: 'getconfig' };
      if (!message) {
        res.status(400).json({
          message: 'Operation is required in get method.',
        });
        return;
      }
      console.log("You have passed this message", JSON.stringify(message));
      await this.zeroMQRequester.request(JSON.stringify(message),module);

      res.json({ success: true, message: 'Message sent successfully.' });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }



  private async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'get';

    try {
      const message = { operation: 'getconfig' };
      if (!message) {
        res.status(400).json({
          message: 'Operation is required in get method.',
        });
        return;
      }

      // Define the modules and corresponding ports
      const modulesAndPorts: Record<string, string> = {
        satfe: '6000',
        bbufe: '6001',
        bpmsManager: '6002',
        // Add more modules and ports as needed
      };

      // Create an array of promises for each module
      const requests = Object.entries(modulesAndPorts).map(async ([module, port]) => {
        console.log(`Sending request for ${module} to port ${port}`);
        await this.zeroMQRequester.request(JSON.stringify(message), module);
      });

      // Execute all requests simultaneously
      await Promise.all(requests);

      res.json({ success: true, message: 'Messages sent successfully.' });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}

