import { NextFunction, Request, Response, Router } from 'express';
import httpStatus, { ReasonPhrases } from 'http-status-codes';
import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
import path from 'path';
import fs from 'fs';
import { environment } from '#utils/environment';
import axios from 'axios';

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

    return router;
  }

    private buildFullUrl(req: Request): string {
      const baseTarget = 'http://172.16.91.10:3000';
      const path = `${req.baseUrl}${req.url}`.replace(/\/{2,}/g, '/');
      return `${baseTarget}${path}`;
    }
  
    
    private handleExternalResponse(method: string, res: Response, result: any): void {
      logger.info(method, 'Response received from external server: %s', JSON.stringify(result));
      //BpmsManager.getInstance().handleResult(method, res, result);
    }
    
    private handleExternalError(method: string, res: Response, error: any): void {
      const status = error.response?.status;
      const result = error.response?.data || { error: 'Unknown error from external server.' };
    
      logger.error(method, 'Error status: %s', status || 'No status');
      logger.error(method, 'Error body: %s', JSON.stringify(result));
    
      //BpmsManager.getInstance().handleResult(method, res, result);
      this.defaultError(logger, method, res, error);
    }

    private async forwardGetRequest(url: string): Promise<any> {
      return axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }
    

  private async getContactDesc(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  
  private async getContact(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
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
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req); 
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }

  private async getTle(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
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
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  

  private async getSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
      
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  
  private async getSchedule(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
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

      logger.info('value of operation', JSON.stringify(operation));


    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async getHandover(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding GET to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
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

}
  