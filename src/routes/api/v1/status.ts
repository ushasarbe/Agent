import { NextFunction, Request, Response, Router } from 'express';
import httpStatus from 'http-status-codes';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';
import { SatFeManager } from '#libs/managers/satFeManager'; 
import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BpmsManager } from '#libs/managers/bpmsManager'; 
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
    router.post('/', (req: Request, res: Response, next: NextFunction) => this.post(req, res, next));
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.getAll(req, res, next)
  );
    return router;
  }
  

  private async getStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getStatus';

    try {
        const module = req.params.module as string;
        let result;
        switch (module) {
            case "satfe":
                result = await this.SatFeManager.requestStatus(module);
                logger.debug("value of result",result);
                break;
            case "bbufe":
                result = await this.BbuFeManager.requestStatus(module);

                break;
            case "bpmsmanager":
                result = await this.BpmsManager.requestStatus(module);
                break;
            default:
                res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid module provided.',module });
                return;
        }

        res.json({ success: true, data: result });
    } catch (error) {
        this.defaultError(logger, method, res, error);
    }
}

  private async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getAll';

    try {
        logger.debug("inside getall");

        // Define an array of asynchronous functions to call getStatus for each module
        const asyncFunctions = [
          this.SatFeManager.requestStatus("satfe"),
          this.BbuFeManager.requestStatus("bbufe"),
          this.BpmsManager.requestStatus("bpmsmanager"),
      ];

      const results = await Promise.all(asyncFunctions);
        logger.debug("after asyncfunction execution");
        
        res.json({ success: true, data: results });
    } catch (error) {
        this.defaultError(logger, method, res, error);
    }
}

private async post(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    // Extract data from the request body
    const postData = req.body;
    logger.debug("data in post request payload",JSON.stringify(postData));
    const result = await this.BpmsManager.requestContactDescriptor("bpmsmanager",postData);
    res.json({ success: true, data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}


}

