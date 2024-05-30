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
    router.get('/handover-trigger', (req: Request, res: Response, next: NextFunction) =>
      this.getHandoverTrigger(req, res, next)
    );


     /**
     * @openapi
     *
     *  /api/v1/status/interface/{interface}:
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
          '/interface/:interf',
          Status.validation.validateParams('/api/v1/status/interface'),
          (req: Request, res: Response, next: NextFunction) => this.getInterface(req, res, next)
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
     *  /api/v1/status/beam/{id}:
     *    get:
     *      summary: Status for a beam
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      parameters:
     *        - name: id
     *          in: path
     *          description: Beam ID
     *          required: true
     *          type: integer
     *          minimum: 1
     *      responses:
     *        200:
     *          description: Status of beam
     */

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


    router.get('/module', (req: Request, res: Response, next: NextFunction) => this.getModules(req, res, next));

    return router;
  }

 /**
 * @openapi
 *
 *  /api/v1/status/module/{module}:
 *    get:
 *      summary: Status for all modules
 *      tags:
 *        - Status (v1)
 *      produces:
 *        - application/json
 *      parameters:
 *        - name: module
 *          in: path
 *          description: Module name
 *          required: true
 *          schema:
 *            type: string
 *            enum:
 *              - bpmsmanager
 *              - bbufe
 *              - satfe
 *      responses:
 *        200:
 *          description: Status of module
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  data:
 *                    type: object
 *                    description: The status data of the module
 *        400:
 *          description: Bad Request - Unknown module provided
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  message:
 *                    type: string
 *                    description: Error message
 *                  module:
 *                    type: string
 *                    description: Provided module name
 *        500:
 *          description: Internal Server Error
 */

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

  /**
 * @openapi
 *
 *  /api/v1/status/modules:
 *    get:
 *      summary: Get status for all modules
 *      tags:
 *        - Status (v1)
 *      produces:
 *        - application/json
 *      responses:
 *        200:
 *          description: Status of all modules
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  success:
 *                    type: boolean
 *                    description: Indicates if all module status requests were successful
 *                  data:
 *                    type: array
 *                    items:
 *                      type: object
 *                      description: The status data of each module or error message if failed
 *        500:
 *          description: Internal Server Error
 */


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

 /**
 * @openapi
 *
 *  /api/v1/status/contact/{id}:
 *    get:
 *      summary: Get status for a specific contact
 *      tags:
 *        - Status (v1)
 *      produces:
 *        - application/json
 *      parameters:
 *        - name: id
 *          in: path
 *          description: Contact ID
 *          required: true
 *          schema:
 *            type: string
 *      responses:
 *        200:
 *          description: Status of the contact
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  data:
 *                    type: object
 *                    description: The status data of the contact
 *        400:
 *          description: Bad Request
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  message:
 *                    type: string
 *                    description: Error message
 *        500:
 *          description: Internal Server Error
 */

  private async getContact(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getContact';

    try {
      const id = parseInt(req.params.id as string);
      const operation = 'read:status/contact';
      logger.debug('value of id is', id);
      logger.debug('value of operation is ', operation);
      const result = await BpmsManager.getInstance().requestStatusById(operation, id);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  /**
 * @openapi
 *
 *  /api/v1/status/beam/{id}:
 *    get:
 *      summary: Get status for a specific beam
 *      tags:
 *        - Status (v1)
 *      produces:
 *        - application/json
 *      parameters:
 *        - name: id
 *          in: path
 *          description: Beam ID
 *          required: true
 *          schema:
 *            type: string
 *      responses:
 *        200:
 *          description: Status of the beam
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  data:
 *                    type: object
 *                    description: The status data of the beam
 *        400:
 *          description: Bad Request
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  message:
 *                    type: string
 *                    description: Error message
 *        500:
 *          description: Internal Server Error
 */


  private async getBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getBeam';

    try {
      const id = parseInt(req.params.id as string);
      const operation = 'read:status/beam';
      logger.debug('value of id is', id);
      logger.debug('value of operation is ', operation);
      const result = await BpmsManager.getInstance().requestStatusById(operation, id);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  /**
 * @openapi
 *
 *  /api/v1/status/system:
 *    get:
 *      summary: Get status for the entire system
 *      tags:
 *        - Status (v1)
 *      produces:
 *        - application/json
 *      responses:
 *        200:
 *          description: Status of the system
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  data:
 *                    type: object
 *                    description: The status data of the system
 *        400:
 *          description: Bad Request
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  message:
 *                    type: string
 *                    description: Error message
 *        500:
 *          description: Internal Server Error
 */


  private async getSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'getSystem';

    try {
      const operation = 'read:status/system';
      //logger.debug("value of id is", id);
      logger.debug('value of operation is ', operation);
      const result = await BpmsManager.getInstance().fetchStatus(operation);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getInterface(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'getInterface';
  
    try {
      const interf = req.params.interf as string;
      let result;
  
      switch (interf) {
  
        case 'bbufe-interface':
          const bbufeOperation = 'read:status/bbufe-interface';
          logger.debug('value of operation is ', bbufeOperation);
          result = await BpmsManager.getInstance().fetchStatus(bbufeOperation);
          break;
  
        case 'satfe-interface':
          const satfeOperation = 'read:status/satfe-interface';
          logger.debug('value of operation is ', satfeOperation);
          result = await BpmsManager.getInstance().fetchStatus(satfeOperation);
          break;
  
        default:
          res.status(httpStatus.BAD_REQUEST).json({ message: 'Unknown module provided', interf });
          return;
      }
  
      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  

/**
 * @openapi
 *
 *  /api/v1/status/handover-trigger:
 *    get:
 *      summary: Get status for the handover trigger
 *      tags:
 *        - Status (v1)
 *      produces:
 *        - application/json
 *      responses:
 *        200:
 *          description: Status of the handover trigger
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  data:
 *                    type: object
 *                    description: The status data of the handover trigger
 *        400:
 *          description: Bad Request
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  message:
 *                    type: string
 *                    description: Error message
 *        500:
 *          description: Internal Server Error
 */


  private async getHandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'getHandoverTrigger';

    try {
      const operation = 'read:status/handover-trigger';
      //logger.debug("value of id is", id);
      logger.debug('value of operation is ', operation);
      const result = await BpmsManager.getInstance().fetchStatus(operation);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
