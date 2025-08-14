import axios from 'axios';
import { NextFunction, Request, Response, Router } from 'express';
import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
import httpStatus, { ReasonPhrases } from 'http-status-codes';
import path from 'path';
import fs from 'fs';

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
    /**
     * @openapi
     *
     *  /api/v1/config/contact:
     *    post:
     *      summary: Create a new contact configuration
     *      description: |
     *        - ICD: 3.2.1.9.1
     *        - API: Contact Config
     *        - Status: No known issues
     *      tags:
     *        - Create (v1)
     *      requestBody:
     *        description: Contact data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                ContactID:
     *                  type: string
     *                  description: Id of the contact
     *                SatelliteID:
     *                  type: string
     *                  description: Id of the satellite
     *                SatelliteQvStartOfContact:
     *                  type: string
     *                  description: SatelliteQvStartOfContact
     *              required:
     *                - ContactID
     *                - SatelliteID
     *                - SatelliteQvStartOfContact
     *      responses:
     *        200:
     *          description: Successfully created contact
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created contact data
     */
    router.post('/contact', Config.crud.extractCrud(), (req, res, next) => this.postContact(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/config/tle:
     *    post:
     *      summary: Create a new tle configuration
     *      description: |
     *        - ICD: 3.2.1.9.6
     *        - API: Tle Config
     *        - Status: No known issues
     *      tags:
     *        - Create (v1)
     *      requestBody:
     *        description: Tle data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                satellite_id:
     *                  type: string
     *                  description: satellite_id
     *                satellite_position_data:
     *                  type: string
     *                  description: satellite_position_data
     *              required:
     *                - satellite_id
     *                - satellite_position_data
     *      responses:
     *        200:
     *          description: Successfully created tle
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created tle data
     */
    router.post('/tle', Config.crud.extractCrud(), (req, res, next) => this.postTle(req, res, next));

    /**
     * openapi
     *
     *  /api/v1/config/beam:
     *    post:
     *      summary: Create a new beam configuration
     *      description: |
     *        - ICD: 3.2.1.9.3
     *        - API: Beam config
     *        - Status: No known issues
     *      tags:
     *        - Create (v1)
     *      requestBody:
     *        description: beam data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                GWID:
     *                  type: string
     *                  description: GWID
     *                BEAMID:
     *                  type: integer
     *                  description: Id of the beam
     *              required:
     *                - GWID
     *                - BEAMID
     *      responses:
     *        200:
     *          description: Successfully created beam
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created beam data
     */

    /**
     * @openapi
     *
     *  /api/v1/config/gateway-station:
     *    post:
     *      summary: Create a new gateway-station configuration
     *      description: |
     *        - ICD: 3.2.1.9.5
     *        - API: Gateway Config
     *        - Status: No known issues
     *      tags:
     *        - Create (v1)
     *      requestBody:
     *        description: gateway-station data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                GWId:
     *                  type: string
     *                  description: Id of the gateway
     *                GWDlLatency:
     *                  type: string
     *                  description: GWDlLatency
     *              required:
     *                - GWId
     *                - GWDlLatency
     *      responses:
     *        200:
     *          description: Successfully created gateway-station
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created gateway-station data
     */
    router.post('/gateway', Config.crud.extractCrud(), (req, res, next) => {
      // Call the actual handler function
      this.postGatewayStation(req, res, next);
    });

    /**
     * @openapi
     *
     *  /api/v1/config/handover-trigger:
     *    post:
     *      summary: Create a new handover-trigger configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Handover Config
     *        - Status: No known issues
     *      tags:
     *        - Create (v1)
     *      requestBody:
     *        description: handover-trigger data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                SettingCellPciId:
     *                  type: integer
     *                  description: SettingCellPciId
     *                RisingCellPciId:
     *                  type: integer
     *                  description: RisingCellPciId
     *
     *              required:
     *                - SettingCellPciId
     *                - RisingCellPciId
     *      responses:
     *        200:
     *          description: Successfully created handover-trigger
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created handover-trigger data
     */
    router.post('/handover', Config.crud.extractCrud(), (req, res, next) => this.postHandoverTrigger(req, res, next));
    /**
     * @openapi
     *
     *  /api/v1/config/contact/{id}:
     *    put:
     *      summary: Update a new contact configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Contact Config
     *        - Status: No known issues
     *      tags:
     *        - Update (v1)
     *      requestBody:
     *        description: contact data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                SettingCellPciId:
     *                  type: integer
     *                  description: SettingCellPciId
     *                RisingCellPciId:
     *                  type: integer
     *                  description: RisingCellPciId
     *
     *              required:
     *                - SettingCellPciId
     *                - RisingCellPciId
     *      responses:
     *        200:
     *          description: Successfully created handover-trigger
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created handover-trigger data
     */

    router.put(
      '/contact/:id',
      Config.validation.validateParams('/api/v1/config/contact'),
      Config.crud.extractCrud(),
      async (req, res, next) => this.updateContact(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/config/contact/{contactId}/beam/{beamId}:
     *    put:
     *      summary: Update a new beam configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Beam Config
     *        - Status: No known issues
     *      tags:
     *        - Update (v1)
     *      requestBody:
     *        description: beam data to be updated
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                SettingCellPciId:
     *                  type: integer
     *                  description: SettingCellPciId
     *                RisingCellPciId:
     *                  type: integer
     *                  description: RisingCellPciId
     *
     *              required:
     *                - SettingCellPciId
     *                - RisingCellPciId
     *      responses:
     *        200:
     *          description: Successfully updated beam
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The updated beam data
     */
    router.put(
      '/contact/:contactId/beam/:beamId',
      Config.validation.validateParams('/api/v1/config/beam'),
      Config.crud.extractCrud(),
      async (req, res, next) => this.updateBeam(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/config/gateway/{id}:
     *    put:
     *      summary: Update a new gateway configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Gateway Config
     *        - Status: No known issues
     *      tags:
     *        - Update (v1)
     *      requestBody:
     *        description: gateway data to be updated
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                SettingCellPciId:
     *                  type: integer
     *                  description: SettingCellPciId
     *                RisingCellPciId:
     *                  type: integer
     *                  description: RisingCellPciId
     *
     *              required:
     *                - SettingCellPciId
     *                - RisingCellPciId
     *      responses:
     *        200:
     *          description: Successfully updated gateway
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The updated gateway data
     */

    router.put('/gateway/:id', Config.crud.extractCrud(), (req, res, next) => this.updateGateway(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/config/system:
     *    put:
     *      summary: Update a new system configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: System Config
     *        - Status: No known issues
     *      tags:
     *        - Update (v1)
     *      requestBody:
     *        description: system data to be updated
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                SettingCellPciId:
     *                  type: integer
     *                  description: SettingCellPciId
     *                RisingCellPciId:
     *                  type: integer
     *                  description: RisingCellPciId
     *
     *              required:
     *                - SettingCellPciId
     *                - RisingCellPciId
     *      responses:
     *        200:
     *          description: Successfully updated system
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The updated system data
     */

    router.put('/system', Config.crud.extractCrud(), (req, res, next) => this.updateSystem(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/config/operational:
     *    put:
     *      summary: Update a operational configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Operational Config
     *        - Status: No known issues
     *      tags:
     *        - Update (v1)
     *      requestBody:
     *        description: config data to be updated
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *
     *      responses:
     *        200:
     *          description: Successfully updated operational config
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The updated operational data
     */
    router.put('/operational', Config.crud.extractCrud(), (req, res, next) => this.updateOperational(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/config/contact/{id}:
     *    delete:
     *      summary: Delete a contact configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Contact Config
     *        - Status: No known issues
     *      tags:
     *        - Delete (v1)
     *      requestBody:
     *        description: contact data to be deleted
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                SettingCellPciId:
     *                  type: integer
     *                  description: SettingCellPciId
     *                RisingCellPciId:
     *                  type: integer
     *                  description: RisingCellPciId
     *
     *              required:
     *                - SettingCellPciId
     *                - RisingCellPciId
     *      responses:
     *        200:
     *          description: Successfully deleted contact
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The deleted contact data
     */

    router.delete(
      '/contact/:id',
      Config.validation.validateParams('/api/v1/config/contact'),
      Config.crud.extractCrud(),
      async (req, res, next) => this.deleteContact(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/config/contact/{contactId}/beam/{beamId}:
     *    delete:
     *      summary: Delete a beam configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Beam Config
     *        - Status: No known issues
     *      tags:
     *        - Delete (v1)
     *      requestBody:
     *        description: beam data to be deleted
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                SettingCellPciId:
     *                  type: integer
     *                  description: SettingCellPciId
     *                RisingCellPciId:
     *                  type: integer
     *                  description: RisingCellPciId
     *
     *              required:
     *                - SettingCellPciId
     *                - RisingCellPciId
     *      responses:
     *        200:
     *          description: Successfully deleted beam
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The deleted beam data
     */
    router.delete(
      '/contact/:contactId/beam/:beamId',
      Config.validation.validateParams('/api/v1/config/beam'),
      Config.crud.extractCrud(),
      (req, res, next) => this.deleteBeam(req, res, next)
    );

    /**
     * @openapi
     *
     *  /api/v1/config/gateway/{id}:
     *    delete:
     *      summary: Delete a gateway configuration
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Gateway Config
     *        - Status: No known issues
     *      tags:
     *        - Delete (v1)
     *      requestBody:
     *        description: gateway data to be deleted
     *        required: true
     *        content:
     *          application/json:
     *      responses:
     *        200:
     *          description: Successfully deleted gateway
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The deleted gateway data
     */
    router.delete('/gateway/:id', Config.crud.extractCrud(), (req, res, next) => this.deleteGateway(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/config/logs/{filename}:
     *    delete:
     *      summary: Delete a log file
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Log Config
     *        - Status: No known issues
     *      tags:
     *        - Delete (v1)
     *      requestBody:
     *        description: log file to be deleted
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *
     *              required:
     *                - Filename
     *      responses:
     *        200:
     *          description: Successfully deleted a log file
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The deleted logfile
     */
    router.delete('/logs/:filename', Config.crud.extractCrud(), (req, res, next) => this.deleteLogFile(req, res, next));
    return router;
  }

  private async forwardDeleteRequest(url: string): Promise<any> {
    return axios.delete(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
  

  private async forwardPutRequest(url: string, data: any): Promise<any> {
    return axios.put(url, data, {
      headers: {
        'Content-Type': 'application/json',
      }
    });
  }  
  
  private async forwardRequest(url: string, data: any): Promise<any> {
    return axios.post(url, data, {
      headers: {
        'Content-Type': 'application/json',
      }
    });
  }

  private buildFullUrl(req: Request, ip?: string): string {
    const finalIp = ip && ip.trim() !== "" ? ip : "172.16.91.10"; // fallback
    const baseTarget = `http://${finalIp}:3000`;
    const path = `${req.baseUrl}${req.url}`.replace(/\/{2,}/g, "/");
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

  private async postTle(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding POST to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardRequest(fullUrl, postData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  
  private async postContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding POST to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardRequest(fullUrl, postData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  
  private async postGatewayStation(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<any> {
    const method = Logger.methodName();
    const results: any[] = [];
  
    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const aggs = config.Aggregators.aggregators_ip_mac;
  
      for (const agg of aggs) {
        const fullUrl = this.buildFullUrl(req, agg.ip);
  
        try {
          logger.info(method, 'Forwarding POST to: %s', fullUrl);
          const forwardedResponse = await this.forwardRequest(fullUrl, postData);
          results.push({
            ip: agg.ip,
            success: true,
            data: forwardedResponse.data
          });
        } catch (err: any) {
          const result = err.response?.data || { error: 'Unknown error from external server.' };
        logger.error(method, `Error forwarding to ${agg.ip}: %s`, JSON.stringify(result));

          results.push({
            ip: agg.ip,
            success: false,
            error: result
          });
        }
      }
  
      // Send one final response after all are processed
      res.status(200).json({ results });
  
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }
  
  

  private async postHandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding POST to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardRequest(fullUrl, postData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }

  private async updateContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const id = decodeURIComponent(req.params.id);
      const putData = req.body;
  
      const crud = {
        ...res.locals.crud,
        data: { id, ...putData },
      } as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding PUT to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardPutRequest(fullUrl, putData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }

  private async updateBeam(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const { contactId, beamId } = req.params;
      const putData = req.body;
  
      const crud = {
        ...res.locals.crud,
        data: { contactId, beamId, ...putData },
      } as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding PUT to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardPutRequest(fullUrl, putData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }  

  private async updateGateway(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const id = decodeURIComponent(req.params.id);
      const putData = req.body;
  
      // Construct CRUD with ID injected into data
      const crud = {
        ...res.locals.crud,
        data: { id, ...putData },
      } as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding PUT to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardPutRequest(fullUrl, putData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  

  private async updateSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const putData = req.body;
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding PUT to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardPutRequest(fullUrl, putData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }  

  private async updateOperational(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const putData = req.body;
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding PUT to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardPutRequest(fullUrl, putData);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }

  private async deleteContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding DELETE to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardDeleteRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }

  private async deleteBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding DELETE to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardDeleteRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  
  private async deleteGateway(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
  
    try {
      const crud = res.locals.crud as CrudData;
  
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));
  
      const fullUrl = this.buildFullUrl(req);
      logger.info(method, 'Forwarding DELETE to: %s', fullUrl);
  
      const forwardedResponse = await this.forwardDeleteRequest(fullUrl);
      this.handleExternalResponse(method, res, forwardedResponse.data);
  
    } catch (error: any) {
      this.handleExternalError(method, res, error);
    }
  }
  

  private async deleteLogFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    const logDirectory = '/home/bpms/logs';
    const filename = req.params.filename;
    const filePath = path.join(logDirectory, filename);

    try {
      if (!filename || filename.includes('..')) {
        logger.error(`${method}: Invalid file request`);
        res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid file request' });
        return;
      }

      if (!fs.existsSync(filePath)) {
        logger.error(`${method}: File not found - ${filename}`);
        res.status(httpStatus.NOT_FOUND).json({ message: 'File not found' });
        return;
      }

      fs.unlinkSync(filePath);
      logger.info(`${method}: File deleted successfully - ${filename}`);
      res.status(httpStatus.OK).json({ message: `File '${filename}' deleted successfully` });
    } catch (error) {
      logger.error(`${method}: Unexpected error - ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
        message: ReasonPhrases.INTERNAL_SERVER_ERROR,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
