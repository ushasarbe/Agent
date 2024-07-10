import { NextFunction, Request, Response, Router } from 'express';
import httpStatus from 'http-status-codes';

import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { SatFeManager } from '#libs/managers/satFeManager';
import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BpmsManager } from '#libs/managers/bpmsManager';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 * @openapi
 * tags:
 *   name: Status (v1)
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
     *              - bpms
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
     *        408:
     *          description: Timeout communicating with ZeroMQ
     *        500:
     *          description: Internal Server Error
     */
    router.get('/module/:module', Status.validation.validateParams('/api/v1/status/module'), (req, res, next) =>
      this.getModule(req, res, next)
    );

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
    router.get('/module', (req, res, next) => this.getModules(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/status/contact/{id}:
     *    get:
     *      summary: Status for a contact
     *      description: |
     *        - ICD: 3.2.1.9.2
     *        - API: Contact Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      parameters:
     *        - name: id
     *          in: path
     *          description: Unique global contact id
     *          required: true
     *          type: integer
     *          example: 1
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
    router.get(
      '/contact/:id',
      Status.validation.validateParams('/api/v1/status/contact'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getContact(req, res, next)
    );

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
    router.get(
      '/beam/:id',
      Status.validation.validateParams('/api/v1/status/beam'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getBeam(req, res, next)
    );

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
    router.get('/system', Status.crud.extractCrud(), (req, res, next) => this.getSystem(req, res, next));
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
     *            - bpms
     *            - bbufe
     *            - satfe
     *      responses:
     *        200:
     *          description: Status of module
     */
    router.get(
      '/interface/:interface',
      Status.validation.validateParams('/api/v1/status/interface'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getInterface(req, res, next)
    );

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

    router.get('/handover', Status.crud.extractCrud(), (req, res, next) =>
      this.getHandoverTrigger(req, res, next)
    );

    return router;
  }

  private async getModule(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      const module = req.params.module as string;
      let result;

      switch (module) {
        case SatFeManager.name:
          result = await SatFeManager.getInstance().requestStatus();
          break;

        case BbuFeManager.name:
          result = await BbuFeManager.getInstance().requestStatus();
          break;

        case BpmsManager.name:
          result = await BpmsManager.getInstance().requestStatus();
          break;

        default:
          res.status(httpStatus.BAD_REQUEST).json({ message: 'Unknown module provided', module });
          return;
      }

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error: any) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getModules(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      let success = true;

      // Define an array of asynchronous functions to call getStatus for each module
      const asyncFunctions = [
        SatFeManager.getInstance()
          .requestStatus()
          .catch((error) => {
            success = false;
            return { message: `${SatFeManager.name} ${error.message}` };
          }),
        BbuFeManager.getInstance()
          .requestStatus()
          .catch((error) => {
            success = false;
            return { message: `${BbuFeManager.name} ${error.message}` };
          }),
        BpmsManager.getInstance()
          .requestStatus()
          .catch((error) => {
            success = false;
            return { message: `${BpmsManager.name} ${error.message}` };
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
    const method = Logger.methodName();

    try {
      const crud = {
        ...res.locals.crud,
        data: { id: req.params.id },
      } as CrudData;

      const result = await BpmsManager.getInstance().requestStatusOperationId(crud.operation, crud.data.id);
      if (result && typeof result === 'object' && 'error_code' in result) {
        BpmsManager.getInstance().handleResponseError(method, res, result);
      } else {
        logger.debug(method, 'Result %s', JSON.stringify(result));
        res.json({ data: result });
      }
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      const crud = {
        ...res.locals.crud,
        data: { id: req.params.id },
      } as CrudData;

      const result = await BpmsManager.getInstance().requestStatusOperationId(crud.operation, crud.data.id);

      if (result && typeof result === 'object' && 'error_code' in result) {
        logger.debug(' inside error code if ');
        BpmsManager.getInstance().handleResponseError( method, res, result);
      } else {
        logger.debug(' inside error code else ');
        logger.debug(method, 'Result %s', JSON.stringify(result));
        res.json({ data: result });
      }
    }  catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const crud = res.locals.crud as CrudData;

      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);
      if (result && typeof result === 'object' && 'error_code' in result) {
        logger.debug(' inside error code if ');
        BpmsManager.getInstance().handleResponseError( method, res, result);
      } else {
        logger.debug(' inside error code else ');
        logger.debug(method, 'Result %s', JSON.stringify(result));
        res.json({ data: result });
      }
    }  catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getInterface(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
        const interf = req.params.interface as string;
        let operation: string;

        switch (interf) {
            case 'bbufe':
                operation = 'read:status/bbufe-interface';
                break;

            case 'satfe':
                operation = 'read:status/satfe-interface';
                break;

            default:
                res.status(httpStatus.BAD_REQUEST).json({ message: 'Unknown module provided', interf });
                return;
        }

        const result = await BpmsManager.getInstance().requestStatusOperation(operation);

        if (result && typeof result === 'object' && 'error_code' in result) {
            logger.debug('inside if loop');
            BpmsManager.getInstance().handleResponseError(method, res, result);
        } else {
            logger.debug('inside error code else');
            logger.debug(method, 'Result %s', JSON.stringify(result));
            res.json({ data: result });
        }

    } catch (error) {
        this.defaultError(logger, method, res, error);
    }
}

  private async getHandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const crud = res.locals.crud as CrudData;
      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);

      if (result && typeof result === 'object' && 'error_code' in result) {
        logger.debug(' inside error code if ');
        BpmsManager.getInstance().handleResponseError( method, res, result);
      } else {
        logger.debug(' inside error code else ');
        logger.debug(method, 'Result %s', JSON.stringify(result));
        res.json({ data: result });
      }
    }  catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
