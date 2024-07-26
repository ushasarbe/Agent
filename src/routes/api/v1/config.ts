import { NextFunction, Request, Response, Router } from 'express';

// import { SatFeManager } from '#libs/managers/satFeManager';
// import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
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
     *        - Contact (v1)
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
     *  /api/v1/config/beam:
     *    post:
     *      summary: Create a new beam configuration
     *      description: |
     *        - ICD: 3.2.1.9.3
     *        - API: Beam config
     *        - Status: No known issues
     *      tags:
     *        - Beam (v1)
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
    router.post('/beam', Config.crud.extractCrud(), (req, res, next) => this.postBeam(req, res, next));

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
     *        - Contact (v1)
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
    router.post('/gateway', Config.crud.extractCrud(), (req, res, next) => this.postGatewayStation(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/config/system:
     *    post:
     *      summary: Create a new system configuration
     *      description: |
     *        - ICD: 3.2.1.9.6
     *        - API: System Config
     *        - Status: No known issues
     *      tags:
     *        - System (v1)
     *      requestBody:
     *        description: system data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                NtpServerIp:
     *                  type: string
     *                  description: NtpServerIp
     *                SocIp:
     *                  type: string
     *                  description: SocIp
     *              required:
     *                - NtpServerIp
     *                - SocIp
     *      responses:
     *        200:
     *          description: Successfully created system
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created system data
     */
    router.post('/system', Config.crud.extractCrud(), (req, res, next) => this.postsystemConfig(req, res, next));

    /**
     * @openapi
     *
     *  /api/v1/config/operational:
     *    post:
     *      summary: Create a new operational configuration
     *      description: |
     *        - ICD: 3.2.1.9.8
     *        - API: Operational Config
     *        - Status: No known issues
     *      tags:
     *        - System (v1)
     *      requestBody:
     *        description: operational data to be created
     *        required: true
     *        content:
     *          application/json:
     *            schema:
     *              type: object
     *              properties:
     *                BpmsSchedulerEnable:
     *                  type: integer
     *                  description: BpmsSchedulerEnable
     *                ClearBpmsScheduler:
     *                  type: integer
     *                  description: ClearBpmsScheduler
     *              required:
     *                - BpmsSchedulerEnable
     *                - ClearBpmsScheduler
     *      responses:
     *        200:
     *          description: Successfully created operational
     *          content:
     *            application/json:
     *              schema:
     *                type: object
     *                properties:
     *                  data:
     *                    type: object
     *                    description: The created operational data
     */
    router.post('/operational', Config.crud.extractCrud(), (req, res, next) => this.postOperational(req, res, next));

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
     *        - System (v1)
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

    return router;
  }

  private async postContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);
      logger.debug(method, 'Result %s', JSON.stringify(result));
      // res.json(result);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postBeam(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      //res.json(result);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postGatewayStation(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      //res.json(result);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postsystemConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      //res.json(result);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postOperational(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      //res.json(result);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postHandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      //res.json(result);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
