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
    
    router.get('/system', (req: Request, res: Response, next: NextFunction) => this.getSystem(req, res, next));
    router.get('/bbufe-interface', (req: Request, res: Response, next: NextFunction) =>
      this.getBbufeInterface(req, res, next)
    );
    router.get('/satfe-interface', (req: Request, res: Response, next: NextFunction) =>
      this.getSatfeInterface(req, res, next)
    );
    router.get('/handover-trigger', (req: Request, res: Response, next: NextFunction) =>
      this.getHandoverTrigger(req, res, next)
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
    router.get(
      '/beam/:id',
      Status.validation.validateParams('/api/v1/status/beam'),
      (req: Request, res: Response, next: NextFunction) => this.getBeam(req, res, next)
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

  private async getContact(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getContact';

    try {
      const id = req.params.id as string;
      const operation = `read:status/contact`;
      const result = await BpmsManager.getInstance().requestStst(operation, id);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getBeam';

    try {
      const id = req.params.id as string;
      const operation = `read:status/beam`;
      const result = await BpmsManager.getInstance().requestStst(operation, id);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'getSystem';

    try {
      const operation = `read:status/system`;
      const result = await BpmsManager.getInstance().requestSts(operation);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
    
  private async getBbufeInterface(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'getBbufeInterface';

    try {
      const operation = `read:status/bbufe-interface`;
      const result = await BpmsManager.getInstance().requestSts(operation);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getSatfeInterface(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'getSatfeInterface';

    try {
      const operation = `read:status/satfe-interface`;
      const result = await BpmsManager.getInstance().requestSts(operation);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getHandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'getHandoverTrigger';

    try {
      const operation = `read:status/handover-trigger`;
      const result = await BpmsManager.getInstance().requestSts(operation);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
