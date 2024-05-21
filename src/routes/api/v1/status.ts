import { NextFunction, Request, Response, Router } from 'express';
import httpStatus from 'http-status-codes';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';
import { SatFeManager } from '#libs/managers/satFeManager';
import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BpmsManager } from '#libs/managers/bpmsManager';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 * @openapi
 * tags:
 *   name: Status (V1)
 *   description: Status for various modules and objects
 */
export class Status extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class Status
   * @constructor
   */

  constructor() {
    super();
  }

  /**
   * Create the route.
   *
   * @class Status
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.get('/beam', (req: Request, res: Response, next: NextFunction) => this.getBstatus(req, res, next));
    router.post('/contact-descriptor', (req: Request, res: Response, next: NextFunction) =>
      this.postContactDesc(req, res, next)
    );
    router.post('/beam-descriptor', (req: Request, res: Response, next: NextFunction) =>
      this.postBeamDesc(req, res, next)
    );
    router.post('/gwstation-descriptor', (req: Request, res: Response, next: NextFunction) =>
      this.postgwStationDescriptor(req, res, next)
    );
    //router.post('/system', (req: Request, res: Response, next: NextFunction) => this.postsystemConfig(req, res, next));
    router.post('/system', (req: Request, res: Response, next: NextFunction) => this.postsystemStatus(req, res, next));
    router.post('/bbufe-interface', (req: Request, res: Response, next: NextFunction) =>
      this.postbbufeIntStatus(req, res, next)
    );
    router.post('/satfe-interface', (req: Request, res: Response, next: NextFunction) =>
      this.postSatfeIntStatus(req, res, next)
    );
    router.post('/operational', (req: Request, res: Response, next: NextFunction) =>
      this.postOperationalConfig(req, res, next)
    );
    //router.post('/handover-trigger', (req: Request, res: Response, next: NextFunction) => this.posthandoverTrigger(req, res, next));
    router.post('/handover-trigger', (req: Request, res: Response, next: NextFunction) =>
      this.postHandoverTriggerStatus(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/status/contact/{id}:
     *    get:
     *      summary: Status for a contact
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      parameters:
     *        - name: id
     *          in: path
     *          description: Contact ID
     *          required: true
     *          type: integer
     *          minimum: 1
     *      responses:
     *        200:
     *          description: Status of contact
     */
    router.get(
      '/contact/:id',
      Status.validation.validateParams('/api/v1/status/contact'),
      (req: Request, res: Response, next: NextFunction) => this.getContact(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/status/module/{module}:
     *    get:
     *      summary: Status for specific module
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      parameters:
     *        - name: module
     *          in: path
     *          description: Module name
     *          required: true
     *          type: string
     *          enum:
     *            - bpmsmanager
     *            - bbufe
     *            - satfe
     *      responses:
     *        200:
     *          description: Status of module
     */
    router.get(
      '/module/:module',
      Status.validation.validateParams('/api/v1/status/module'),
      (req: Request, res: Response, next: NextFunction) => this.getModule(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/status/module:
     *    get:
     *      summary: Status for all modules
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      responses:
     *        200:
     *          description: Status of module
     */
    router.get('/module', (req: Request, res: Response, next: NextFunction) => this.getModules(req, res, next));

    return router;
  }

  private async getModule(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getModule';

    try {
      const module = req.params.module as string;
      let result;

      switch (module) {
        case 'satfe':
          result = await SatFeManager.getInstance().requestStatus();
          break;

        case 'bbufe':
          result = await BbuFeManager.getInstance().requestStatus();
          break;

        case 'bpmsmanager':
          result = await BpmsManager.getInstance().requestStatus();
          break;

        default:
          res.status(httpStatus.BAD_REQUEST).json({ message: 'Unknown module provided', module });
          return;
      }

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getModules(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getModules';

    try {
      let success = true;

      // Define an array of asynchronous functions to call getStatus for each module
      const asyncFunctions = [
        SatFeManager.getInstance()
          .requestStatus()
          .catch((error) => {
            success = false;
            return { message: `satfe ${error.message}` };
          }),
        BbuFeManager.getInstance()
          .requestStatus()
          .catch((error) => {
            success = false;
            return { message: `bbufe ${error.message}` };
          }),
        BpmsManager.getInstance()
          .requestStatus()
          .catch((error) => {
            success = false;
            return { message: `bpmsmanager ${error.message}` };
          }),
      ];

      const result = await Promise.all(asyncFunctions);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ success, data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postContactDesc(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'post';

    try {
      const data = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_CONTACT', data);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getContact(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getContact';

    try {
      const id = req.query.id as string;

      const result = await BpmsManager.getInstance().requestStst('STATUS_CONTACT', id);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getBstatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'getBstatus';

    try {
      const beamId = req.query.id as string;

      const result = await BpmsManager.getInstance().requestStst('STATUS_BEAM', beamId);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postBeamDesc(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'post';

    try {
      // Extract data from the request body
      const data = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_BEAM', data);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postgwStationDescriptor(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'post';

    try {
      const data = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_GWDESC', data);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postsystemStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postsystemStatus';

    try {
      const result = await BpmsManager.getInstance().requestSts('STATUS_SYSTEM');

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postbbufeIntStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postbbufeIntStatus';

    try {
      const result = await BpmsManager.getInstance().requestSts('STATUS_BBUFE_INTF');

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postSatfeIntStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postsatfeIntStatus';

    try {
      const result = await BpmsManager.getInstance().requestSts('STATUS_SATFE_INTF');

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postOperationalConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postOperationalConfig';

    try {
      const data = req.body;

      const result = await BpmsManager.getInstance().requestDescriptor('UPDATE_OPR_CONFIG', data);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postHandoverTriggerStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postHandoverTriggerStatus';

    try {
      const result = await BpmsManager.getInstance().requestSts('STATUS_HAND_TRIGGER');

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
