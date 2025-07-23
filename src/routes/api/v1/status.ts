import { NextFunction, Request, Response, Router } from 'express';
//import httpStatus from 'http-status-codes';
import httpStatus, { ReasonPhrases } from 'http-status-codes';

import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { SatFeManager } from '#libs/managers/satFeManager';
import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BpmsManager } from '#libs/managers/bpmsManager';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
import path from 'path';
import fs from 'fs';
import { environment } from '#utils/environment';
import os from 'os';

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
     *      summary: Get Status for specific module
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
     *            $ref: /definitions/module-name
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
     *  /api/v1/status/fullcontact/{id}:
     *    get:
     *      summary: Get Status for a contact descriptor
     *      description: |
     *        - ICD: 3.2.1.9.2
     *        - API: Contact descriptor Status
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
     *          description: Status of the contact descriptor
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The status data of the contact descriptor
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
      '/fullcontact/:id',
      Status.validation.validateParams('/api/v1/status/contact'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getContactDesc(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/status/contact/{id}:
     *    get:
     *      summary: Get Status for a contact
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
     *  /api/v1/status/contact/{contactId}/beam/{beamId}:
     *    get:
     *      summary: Get status for a specific beam
     *      description: |
     *        - ICD: 3.2.1.9.2
     *        - API: Beam Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      parameters:
     *        - name: contactId,beamId
     *          in: path
     *          description: Contact ID,Beam ID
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
      '/contact/:contactId/beam/:beamId',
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
     *      description: |
     *        - ICD: 3.2.1.9.7
     *        - API: System Status
     *        - Status: No known issues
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
     *  /api/v1/status/tle:
     *    get:
     *      summary: Get status for the entire tle
     *      description: |
     *        - ICD: 3.2.1.9.7
     *        - API: Tle Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      responses:
     *        200:
     *          description: Status of the tle
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The status data of the tle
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

    router.get('/tle', Status.crud.extractCrud(), (req, res, next) => this.getTle(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/status/gateway/{id}:
     *    get:
     *      summary: Get Status for a getway descriptor
     *      description: |
     *        - ICD: 3.2.1.9.2
     *        - API: Gateway descriptor Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      parameters:
     *        - name: id
     *          in: path
     *          description: Unique global gateway id
     *          required: true
     *          type: integer
     *          example: 1
     *      responses:
     *        200:
     *          description: Status of the gateway descriptor
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The status data of the gateway descriptor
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
      '/gateway/:id',
      Status.validation.validateParams('/api/v1/status/gateway'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getGatewayDesc(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/status/schedule:
     *    get:
     *      summary: Get status for the entire schedule
     *      description: |
     *        - ICD: 3.2.1.9.7
     *        - API: Schedule Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      responses:
     *        200:
     *          description: Status of the schedule
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The status data of the schedule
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
    router.get('/schedule', Status.crud.extractCrud(), (req, res, next) => this.getSchedule(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/status/interface/{interface}:
     *    get:
     *      summary: Get Status for specific module
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: Interface Status
     *        - Status: No known issues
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
     *  /api/v1/status/handover:
     *    get:
     *      summary: Get status for the handover trigger
     *      description: |
     *        - ICD: 3.2.1.9.10
     *        - API: Handover Status
     *        - Status: No known issues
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

    router.get('/handover', Status.crud.extractCrud(), (req, res, next) => this.getHandover(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/status/logs:
     *    get:
     *      summary: Get status for the entire logs
     *      description: |
     *        - ICD: 3.2.1.9.7
     *        - API: Logs Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      responses:
     *        200:
     *          description: Status of the logs
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The status data of the logs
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
    router.get('/logs', Status.crud.extractCrud(), (req, res, next) => this.getLogFiles(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/status/logs/{filename}:
     *    get:
     *      summary: Get Status for specific logfile
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: logfile Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *      parameters:
     *        - name: logfile
     *          in: path
     *          description: Logfile name
     *          required: true
     *          type: string
     *
     *      responses:
     *        200:
     *          description: Status of Logfile
     */
    router.get('/logs/:filename', Status.crud.extractCrud(), (req, res, next) => this.getLogsDownload(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/status/webserver-version:
     *    get:
     *      summary: Get Status for webserver version
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: webserver version Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *
     *      responses:
     *        200:
     *          description: Status of Webserver version
     */

    router.get('/webserver-version', Status.crud.extractCrud(), (req, res, next) => {
      res.status(httpStatus.OK).json({ 'bpms-webserver': environment.version.toString() });
    });

    /**
     * @openapi
     *
     *  /api/v1/status/version:
     *    get:
     *      summary: Get Status for version of bpms-manager, satfe,bbufe,fpga,petalinux and webserver
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: all apps version Status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *
     *      responses:
     *        200:
     *          description: Status of Logfile
     */
    router.get('/version', Status.crud.extractCrud(), (req, res, next) => this.getVersion(req, res, next));

        /**
     * @openapi
     *
     *  /api/v1/status/mcstat:
     *    get:
     *      summary: Get Status for M&C lock status
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: M&C lock status
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *
     *      responses:
     *        200:
     *          description: Status of M&C lock status
     */
      router.get('/mcstat', Status.crud.extractCrud(), (req, res, next) => this.getMcstat(req, res, next));

      /**
     * @openapi
     *
     *  /api/v1/status/satfeconfig:
     *    get:
     *      summary: Get configuration for satfe
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: configuration for satfe
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *
     *      responses:
     *        200:
     *          description: Status of satfe configuration
     */
      router.get('/satfeconfig', Status.crud.extractCrud(), (req, res, next) => this.getSatfeConfig(req, res, next));

      /**
     * @openapi
     *
     *  /api/v1/status/bbufeconfig:
     *    get:
     *      summary: Get configuration for bbufe
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: configuration for bbufe
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *
     *      responses:
     *        200:
     *          description: Status of bbufe configuration
     */
      router.get('/bbufeconfig', Status.crud.extractCrud(), (req, res, next) => this.getBbufeConfig(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/status/bpmsconfig:
     *    get:
     *      summary: Get configuration for bpms
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: configuration for bpms
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *
     *      responses:
     *        200:
     *          description: Status of bpms configuration
     */
      router.get('/bpmsconfig', Status.crud.extractCrud(), (req, res, next) => this.getBpmsConfig(req, res, next));

      /**
     * @openapi
     *
     *  /api/v1/status/ltemode:
     *    get:
     *      summary: Get ltemode configuration in BPMS
     *      description: |
     *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
     *        - API: ltemode configuration in BPMS
     *        - Status: No known issues
     *      tags:
     *        - Status (v1)
     *      produces:
     *        - application/json
     *
     *      responses:
     *        200:
     *          description: Status of ltemode configuration
     */
      router.get('/ltemode', Status.crud.extractCrud(), (req, res, next) => this.getLteModeConfig(req, res, next));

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

      logger.info(method, 'Result %s', JSON.stringify(result));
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

      logger.info(method, 'Result %s', JSON.stringify(result));
      res.json({ success, data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  //getContactDesc
  private async getContactDesc(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      const crud = {
        ...res.locals.crud,
        data: { id: req.params.id },
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperationId(crud.operation, crud.data.id);
      BpmsManager.getInstance().handleResult(method, res, result);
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
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperationId(crud.operation, crud.data.id);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getLogsDownload(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { ReasonPhrases } = require('http-status-codes');
    const method = Logger.methodName();
    const logDirectory = '/home/bpms/logs';
    const filename = req.params.filename;
    const filePath = path.join(logDirectory, filename);

    try {
      if (!filename || filename.includes('..')) {
        logger.error(`${method}: Invalid file request`);
        res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid file request' });
        return; // ✅ Ensure the function returns void
      }
      if (!fs.existsSync(filePath)) {
        logger.error(`${method}: File not found - ${filename}`);
        res.status(httpStatus.NOT_FOUND).json({ message: 'File not found' });
        return; // ✅ Ensure the function returns void
      }
      logger.info(`${method}: Downloading file - ${filename}`);

      res.download(filePath, filename, (err) => {
        if (err) {
          logger.error(`${method}: Error sending file - ${err.message}`);
          res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Error downloading file', error: err.message });
        }
      });

      return; // ✅ Explicitly return void
    } catch (error) {
      logger.error(`${method}: Unexpected error - ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
        message: ReasonPhrases.INTERNAL_SERVER_ERROR,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return; // ✅ Ensure the function does not return a Response object
    }
  }

  private async getBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      const { contactId, beamId } = req.params;

      const crud = {
        ...res.locals.crud,
        data: { contactId, beamId },
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperationId(crud.operation, crud.data);

      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getTle(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getGatewayDesc(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      const id = decodeURIComponent(req.params.id);
      const crud = {
        ...res.locals.crud,
        data: { id, ...req.body },
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperationId(crud.operation, crud.data.id);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getSchedule(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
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
          operation = 'read:status/bbufe';
          break;

        case 'satfe':
          operation = 'read:status/satfe';
          break;

        default:
          res.status(httpStatus.BAD_REQUEST).json({ message: 'Unknown module provided', interf });
          return;
      }

      const result = await BpmsManager.getInstance().requestStatusOperation(operation);
      logger.info('value of operation', JSON.stringify(operation));

      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getHandover(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);

      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getLogFiles(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    const logDirectory = '/home/bpms/logs';

    try {
      if (!fs.existsSync(logDirectory)) {
        logger.error(`${method}: Log directory not found`);
        return res.status(httpStatus.NOT_FOUND).json({ message: 'Log directory not found' });
      }
      fs.readdir(logDirectory, (err, files) => {
        if (err) {
          logger.error(`${method}: Error reading log directory - ${err.message}`);
          return res
            .status(httpStatus.INTERNAL_SERVER_ERROR)
            .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR, error: err.message });
        }

        logger.info(`${method}: Successfully retrieved log files`);
        return res.status(httpStatus.OK).json({ logFiles: files });
      });
    } catch (error) {
      if (error instanceof Error) {
        logger.error(`${method}: Unexpected error - ${error.message}`);
        return res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR, error: error.message });
      } else {
        logger.error(`${method}: Unknown error`);
        return res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .json({ message: ReasonPhrases.INTERNAL_SERVER_ERROR, error: 'Unknown error occurred' });
      }
    }
  }

  private async readVersionFromFile(filename: string): Promise<string | null> {
    if (fs.existsSync(filename)) {
      return new Promise((resolve, reject) => {
        return fs.readFile(filename, 'utf-8', (err, data) => {
          if (err) {
            logger.error(`Cannot open ${filename}`);
            reject('error');
          }

          if (data.trim().length > 0) {
            resolve(data.trim());
          }

          reject('missing');
        });
      });
    }

    return null;
  }

  private async getLinuxVersion(): Promise<string> {
    let version;

    version = await this.readVersionFromFile('/etc/petalinux/version');
    if (version) return version;

    if (fs.existsSync('/etc/os-release')) return os.release();

    return 'unknown';
  }

  /**
   * Reads the fpga version
   */
  private async getFpgaVersion(): Promise<string> {
    const fpgaInfo = '/sys/kernel/fpga_info';
    if (fs.existsSync(fpgaInfo)) {
      return new Promise((resolve, reject) => {
        return fs.readFile(fpgaInfo, 'utf-8', (err, data) => {
          if (err) {
            logger.error(`Cannot open ${fpgaInfo}`);
            reject('error');
          }

          const lines = data.split('\n');
          for (const line of lines) {
            const [key, value] = line.split(':');
            if (key.trim() === 'Build version') {
              logger.info(`fpga version found: ${value.trim()}`);
              resolve(value.trim());
              return;
            }
          }

          reject('missing');
        });
      });
    }

    return 'unknown';
  }

  private async getReleaseVersion(): Promise<string> {
    let version;

    version = await this.readVersionFromFile('/opt/ast/config/bpms_version');
    if (version) return version;

    if (fs.existsSync('/etc/os-release')) return os.release();

    return 'unknown';
  }

  private async getVersion(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const crud = res.locals.crud as CrudData;
      const response = {
        board: environment.boardName,
        serial: environment.serialNumber,
        uptime: os.uptime().toFixed(0),
        last_reboot: new Date(Date.now() - 1000 * os.uptime()).toISOString(),
        run_time: process.uptime().toFixed(0),
        release: await this.getReleaseVersion(),
        linux: await this.getLinuxVersion(),
        fpga: await this.getFpgaVersion(),
        versions: {
          //TODO :- implement version extract for CLI
          // 'bpms-cli': {
          //   version: 'TODO',
          // },
          'bpms-webserver': {
            version: environment.version.toString(),
          },
          'bpms-manager': (await BpmsManager.getInstance().requestStatusOperation(crud.operation)) || 'unknown',
          'bbufe-manager': (await BbuFeManager.getInstance().requestStatusOperation(crud.operation)) || 'unknown',
          'satfe-manager': (await SatFeManager.getInstance().requestStatusOperation(crud.operation)) || 'unknown',
        },
      };

      res.status(httpStatus.OK).json(response);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getMcstat(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    
    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await SatFeManager.getInstance().requestStatusOperation(crud.operation);

      SatFeManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getSatfeConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    
    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await SatFeManager.getInstance().requestStatusOperation(crud.operation);

      SatFeManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getBbufeConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    
    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BbuFeManager.getInstance().requestStatusOperation(crud.operation);

      BbuFeManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }


  private async getBpmsConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    
    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);

      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getLteModeConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    
    try {
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestStatusOperation(crud.operation);

      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

}
  