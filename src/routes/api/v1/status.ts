import { NextFunction, Request, Response, Router } from 'express';
import httpStatus from 'http-status-codes';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';
import { SatFeManager } from '#libs/satFeManager'; 
import { BbuFeManager } from '#libs/bbuFeManager';
import { BpmsManager } from '#libs/bpmsManager'; 
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 *
 *
 * @class DemoRoute
 */
export class Status extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class UserRoute
   * @constructor
   */
  
  private SatFeManager: SatFeManager;
  private BbuFeManager: BbuFeManager;
  private BpmsManager: BpmsManager;

  constructor() {
    super();
    
    this.SatFeManager = SatFeManager.getInstance();
    this.BbuFeManager = BbuFeManager.getInstance();
    this.BpmsManager = BpmsManager.getInstance();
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
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.getAll(req, res, next)
  );
  
    return router;
  }
  

  private async getStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getStatus';

    try {
        const message = { operation: 'getconfig' };
        const module = req.params.module as string;

        switch (module) {
            case "satfe":
                await this.SatFeManager.requestStatus(JSON.stringify(message), module);
                break;
            case "bbufe":
                await this.BbuFeManager.requestStatus(JSON.stringify(message), module);
                break;
            case "bpmsmanager":
                await this.BpmsManager.requestStatus(JSON.stringify(message), module);
                break;
            default:
                res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid module provided.' });
                return;
        }

        res.json({ success: true, message: 'Message sent successfully.' });
    } catch (error) {
        this.defaultError(logger, method, res, error);
    }
}




  private async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getAll';

    try {
        logger.info("inside getall");
        const message = { operation: 'getconfig' };

        // Define an array of asynchronous functions to call getStatus for each module
        const asyncFunctions = [
            async () => this.SatFeManager.requestStatus(JSON.stringify(message),'satfe'),
            async () => this.BbuFeManager.requestStatus(JSON.stringify(message),'bbufe'),
            async () => this.BpmsManager.requestStatus(JSON.stringify(message),'bpmsmanager'),
            
        ];

        await Promise.all(asyncFunctions);

        res.json({ success: true, message: 'Messages sent successfully.' });
    } catch (error) {
        this.defaultError(logger, method, res, error);
    }
}


}

