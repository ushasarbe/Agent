import { NextFunction, Request, Response, Router } from 'express';
import httpStatus from 'http-status-codes';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';
//import { SatFeManager } from '#libs/managers/satFeManager'; 
//import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BpmsManager } from '#libs/managers/bpmsManager'; 
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 *
 *
 * @class DemoRoute
 */
export class Config extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class UserRoute
   * @constructor
   */
  
  //private SatFeManager: SatFeManager;
  //private BbuFeManager: BbuFeManager;
  private BpmsManager: BpmsManager;

  constructor() {
    super();
    
    //this.SatFeManager = SatFeManager.getInstance();
    //this.BbuFeManager = BbuFeManager.getInstance();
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

    router.post('/contact-descriptor', (req: Request, res: Response, next: NextFunction) => this.postContactDesc(req, res, next));
    //router.post('/contactStatus', (req: Request, res: Response, next: NextFunction) => this.postContactSt(req, res, next));
    //router.get('/cStatus', (req: Request, res: Response, next: NextFunction) => this.getCstatus(req, res, next));
    router.post('/beam-descriptor', (req: Request, res: Response, next: NextFunction) => this.postBeamDesc(req, res, next));
    //router.post('/beamStatus', (req: Request, res: Response, next: NextFunction) => this.postBeamSt(req, res, next));
    //router.get('/bStatus', (req: Request, res: Response, next: NextFunction) => this.getBstatus(req, res, next));
    router.post('/gwstation-descriptor', (req: Request, res: Response, next: NextFunction) => this.postgwStationDescriptor(req, res, next));
    router.post('/system-config', (req: Request, res: Response, next: NextFunction) => this.postsystemConfig(req, res, next));
    
    router.post('/operational-config', (req: Request, res: Response, next: NextFunction) => this.postoperationalConfig(req, res, next));
    router.post('/handover-trigger', (req: Request, res: Response, next: NextFunction) => this.posthandoverTrigger(req, res, next));
  
    return router;
  }


private async postContactDesc(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    // Extract data from the request body
    const postData = req.body;
    logger.debug("inside post contact desc");
    logger.debug("value of contct desc", postData);
    if (!req.body) {

      logger.debug("inside if");
      return res.status(httpStatus.BAD_REQUEST).json({ message: 'The "data" field is required.' });
    }
    logger.debug("data in post request payload",JSON.stringify(postData));
    const result = await this.BpmsManager.requestDescriptor("UPDATE_CONTACT", postData);
    logger.debug("inside postContactDesc value of result", JSON.stringify(result));
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}


private async postBeamDesc(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    // Extract data from the request body
    const postData = req.body;
    if (!req.body) {
      logger.debug("inside if");
      return res.status(httpStatus.BAD_REQUEST).json({ message: 'The "data" field is required.' });
    }
    logger.debug("data in post request payload",JSON.stringify(postData));
    const result = await this.BpmsManager.requestDescriptor("UPDATE_BEAM", postData);
    logger.debug("inside postBeamDesc value of result", JSON.stringify(result));
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}

// private async postBeamSt(req: Request, res: Response, next: NextFunction): Promise<any> {
//   const method = 'post';

//   try {
//     const result = await this.BpmsManager.requestSts("STATUS_BEAM");
//     logger.debug("inside postBeamSt value of result", result);
//     res.json({ data: result });
//   } catch (error) {
//     this.defaultError(logger, method, res, error);
//   }
// }

private async postgwStationDescriptor(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    // Extract data from the request body
    const postData = req.body;
    if (!req.body) {
      logger.debug("inside if postgwStationDescriptor");
      return res.status(httpStatus.BAD_REQUEST).json({ message: 'The "data" field is required.' });
    }
    logger.debug("data in post request payload",JSON.stringify(postData));
    const result = await this.BpmsManager.requestDescriptor("UPDATE_GWDESC", postData);
    logger.debug("inside postgwStationDescriptor value of result", JSON.stringify(result));
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}
//postsystemConfig

private async postsystemConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    // Extract data from the request body
    const postData = req.body;
    if (!req.body) {
      logger.debug("inside if postsystemConfig");
      return res.status(httpStatus.BAD_REQUEST).json({ message: 'The "data" field is required.' });
    }
    logger.debug("data in post request payload",JSON.stringify(postData));
    const result = await this.BpmsManager.requestDescriptor("UPDATE_SYSCONFIG", postData);
    logger.debug("inside postsystemConfig value of result", JSON.stringify(result));
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}


//postoperationalConfig

private async postoperationalConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    // Extract data from the request body
    const postData = req.body;
    if (!req.body) {
      logger.debug("inside if postoperationalConfig");
      return res.status(httpStatus.BAD_REQUEST).json({ message: 'The "data" field is required.' });
    }
    logger.debug("data in post request payload",JSON.stringify(postData));
    const result = await this.BpmsManager.requestDescriptor("UPDATE_OPR_CONFIG", postData);
    logger.debug("inside postoperationalConfig value of result", JSON.stringify(result));
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}

//posthandoverTrigger

private async posthandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    // Extract data from the request body
    const postData = req.body;
    if (!req.body) {
      logger.debug("inside if posthandoverTrigger");
      return res.status(httpStatus.BAD_REQUEST).json({ message: 'The "data" field is required.' });
    }
    logger.debug("data in post request payload",JSON.stringify(postData));
    const result = await this.BpmsManager.requestDescriptor("UPDATE_HAND_TRIGGER", postData);
    logger.debug("inside posthandoverTrigger value of result", JSON.stringify(result));
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}


}

