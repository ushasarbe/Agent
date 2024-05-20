import { NextFunction, Request, Response, Router } from 'express';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';
// import { SatFeManager } from '#libs/managers/satFeManager';
// import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BpmsManager } from '#libs/managers/bpmsManager';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 *
 *
 * @class Config
 */
export class Config extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class Config
   * @constructor
   */

  constructor() {
    super();
  }

  /**
   * Create the route.
   *
   * @class Config
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.post('/contact-descriptor', (req: Request, res: Response, next: NextFunction) =>
      this.postContactDesc(req, res, next)
    );
    //router.post('/contactStatus', (req: Request, res: Response, next: NextFunction) => this.postContactSt(req, res, next));
    //router.get('/cStatus', (req: Request, res: Response, next: NextFunction) => this.getCstatus(req, res, next));
    router.post('/beam-descriptor', (req: Request, res: Response, next: NextFunction) =>
      this.postBeamDesc(req, res, next)
    );
    //router.post('/beamStatus', (req: Request, res: Response, next: NextFunction) => this.postBeamSt(req, res, next));
    //router.get('/bStatus', (req: Request, res: Response, next: NextFunction) => this.getBstatus(req, res, next));
    router.post('/gwstation-descriptor', (req: Request, res: Response, next: NextFunction) =>
      this.postgwStationDescriptor(req, res, next)
    );
    router.post('/system', (req: Request, res: Response, next: NextFunction) => this.postsystemConfig(req, res, next));

    router.post('/operational', (req: Request, res: Response, next: NextFunction) =>
      this.postOperational(req, res, next)
    );
    router.post('/handover-trigger', (req: Request, res: Response, next: NextFunction) =>
      this.posthandoverTrigger(req, res, next)
    );

    return router;
  }

  private async postContactDesc(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postContactDesc';

    try {
      const postData = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_CONTACT', postData);

      logger.debug(method, 'inside postContactDesc value of result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postBeamDesc(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postBeamDesc';

    try {
      const postData = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_BEAM', postData);

      logger.debug(method, 'inside postBeamDesc value of result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postgwStationDescriptor(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postgwStationDescriptor';

    try {
      const postData = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_GWDESC', postData);
      logger.debug(method, 'inside postgwStationDescriptor value of result %s', JSON.stringify(result));

      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postsystemConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postsystemConfig';

    try {
      const postData = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_SYSCONFIG', postData);
      logger.debug(method, 'inside postsystemConfig value of result %s', JSON.stringify(result));

      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postOperational(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postOperational';

    try {
      const postData = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_OPR_CONFIG', postData);

      logger.debug(method, 'inside postOperational value of result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async posthandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'posthandoverTrigger';

    try {
      const postData = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_HAND_TRIGGER', postData);

      logger.debug(method, 'inside posthandoverTrigger value of result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
