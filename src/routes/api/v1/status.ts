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
    router.get('/cStatus', (req: Request, res: Response, next: NextFunction) => this.getCstatus(req, res, next));
    router.get('/bStatus', (req: Request, res: Response, next: NextFunction) => this.getBstatus(req, res, next));
    router.get('/:module', (req: Request, res: Response, next: NextFunction) => this.getStatus(req, res, next));
    router.post('/contactDescriptor', (req: Request, res: Response, next: NextFunction) => this.postContactDesc(req, res, next));
    //router.post('/contactStatus', (req: Request, res: Response, next: NextFunction) => this.postContactSt(req, res, next));
    //router.get('/cStatus', (req: Request, res: Response, next: NextFunction) => this.getCstatus(req, res, next));
    router.post('/beamDescriptor', (req: Request, res: Response, next: NextFunction) => this.postBeamDesc(req, res, next));
    //router.post('/beamStatus', (req: Request, res: Response, next: NextFunction) => this.postBeamSt(req, res, next));
    //router.get('/bStatus', (req: Request, res: Response, next: NextFunction) => this.getBstatus(req, res, next));
    router.post('/gwStationDescriptor', (req: Request, res: Response, next: NextFunction) => this.postgwStationDescriptor(req, res, next));
    router.post('/systemConfig', (req: Request, res: Response, next: NextFunction) => this.postsystemConfig(req, res, next));
    router.post('/systemStatus', (req: Request, res: Response, next: NextFunction) => this.postsystemStatus(req, res, next));
    router.post('/bbufeIntStatus', (req: Request, res: Response, next: NextFunction) => this.postbbufeIntStatus(req, res, next));
    router.post('/satfeIntStatus', (req: Request, res: Response, next: NextFunction) => this.postsatfeIntStatus(req, res, next));
    router.post('/operationalConfig', (req: Request, res: Response, next: NextFunction) => this.postoperationalConfig(req, res, next));
    router.post('/handoverTrigger', (req: Request, res: Response, next: NextFunction) => this.posthandoverTrigger(req, res, next));
    router.post('/handoverTriggerStatus', (req: Request, res: Response, next: NextFunction) => this.posthandoverTriggerStatus(req, res, next));
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.getAll(req, res, next)

  );
    return router;
  }

  private async getStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getStatus';
    logger.debug("inside get status");
    try {
        const module = req.params.module as string;
        let result;
        switch (module) {
            case "satfe":
                result = await this.SatFeManager.requestStatus();
                break;
            case "bbufe":
                result = await this.BbuFeManager.requestStatus();

                break;
            case "bpmsmanager":
                result = await this.BpmsManager.requestStatus();
                break;
            default:
                res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid module provided.',module });
                return;
        }

        res.json({ data: result });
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
          this.SatFeManager.requestStatus(),
          this.BbuFeManager.requestStatus(),
          this.BpmsManager.requestStatus(),
      ];

      const results = await Promise.all(asyncFunctions);
        logger.debug("after asyncfunction execution");
        
        res.json({ success: true, data: results });
    } catch (error) {
        this.defaultError(logger, method, res, error);
    } 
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

//getContactSt
private async getCstatus(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'get';
  logger.debug("inside getContact status");

  try {
    const contact_id: string = req.query.contact_id as string;
     // Check if contact_id is provided
     logger.debug("value of contact id", contact_id);
     if (!contact_id) {
      return res.status(400).json({ message: 'contact_id is required as a query parameter' });
    }
    const result = await this.BpmsManager.requestStst("STATUS_CONTACT" , contact_id);
    logger.debug("inside postContactSt value of result", result);
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}

private async getBstatus(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'getBstatus';

  try {
    const beam_id: string = req.query.beam_id as string;
     // Check if beam_id is provided
     logger.debug("value of beam id", beam_id);
     if (!beam_id) {
      return res.status(400).json({ message: 'beam_id is required as a query parameter' });
    }
    const result = await this.BpmsManager.requestStst("STATUS_BEAM" , beam_id);
    logger.debug("inside postBeamSt value of result", result);
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}

// private async postContactSt(req: Request, res: Response, next: NextFunction): Promise<any> {
//   const method = 'post';

//   try {
//     const result = await this.BpmsManager.requestSts("STATUS_CONTACT");
//     logger.debug("inside postContactSt value of result", result);
//     res.json({ data: result });
//   } catch (error) {
//     this.defaultError(logger, method, res, error);
//   }
// }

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

//postsystemstatus
private async postsystemStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    const result = await this.BpmsManager.requestSts("STATUS_SYSTEM");
    logger.debug("inside postsystemstatus value of result", result);
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}

//postbbufeIntStatus

private async postbbufeIntStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    const result = await this.BpmsManager.requestSts("STATUS_BBUFE_INTF");
    logger.debug("inside postbbufeIntStatus value of result", result);
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}

//postsatfeIntStatus

private async postsatfeIntStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    const result = await this.BpmsManager.requestSts("STATUS_SATFE_INTF");
    logger.debug("inside postsatfeIntStatus value of result", result);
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

//posthandoverTriggerStatus

private async posthandoverTriggerStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
  const method = 'post';

  try {
    const result = await this.BpmsManager.requestSts("STATUS_HAND_TRIGGER");
    logger.debug("inside posthandoverTriggerStatus value of result", result);
    res.json({ data: result });
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}
}

