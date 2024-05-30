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
    router.post('/contact', (req: Request, res: Response, next: NextFunction) =>
      this.postContact(req, res, next)
    );
    router.post('/beam', (req: Request, res: Response, next: NextFunction) =>
      this.postBeamDesc(req, res, next)
    );
    router.post('/gateway-station', (req: Request, res: Response, next: NextFunction) =>
      this.postGatewayStation(req, res, next)
    );
    router.post('/system', (req: Request, res: Response, next: NextFunction) => this.postsystemConfig(req, res, next));

    router.post('/operational', (req: Request, res: Response, next: NextFunction) =>
      this.postOperational(req, res, next)
    );
    router.post('/handover-trigger', (req: Request, res: Response, next: NextFunction) =>
      this.postHandoverTrigger(req, res, next)
    );

    return router;
  }

  /**
 * @openapi
 *
 *  /api/v1/config/contact:
 *    post:
 *      summary: Create a new contact configuration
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


  private async postContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postContact';

    try {
      const postData = req.body;
      const operation = 'create:config/contact';
      
      logger.debug('value of operation ', operation);
      const result = await BpmsManager.getInstance().requestDescriptor(operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  /**
 * @openapi
 *
 *  /api/v1/config/beam:
 *    post:
 *      summary: Create a new beam configuration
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

  private async postBeamDesc(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postBeamDesc';

    try {
      const postData = req.body;
      const operation = 'create:config/beam';
      logger.debug('value of operation ', operation);
      const result = await BpmsManager.getInstance().requestDescriptor(operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  /**
 * @openapi
 *
 *  /api/v1/config/gateway-station:
 *    post:
 *      summary: Create a new gateway-station configuration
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

  private async postGatewayStation(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postGatewayStation';

    try {
      const postData = req.body;
      const operation = 'create:config/gwstation';
      logger.debug('value of operation ', operation);
      const result = await BpmsManager.getInstance().requestDescriptor(operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  /**
 * @openapi
 *
 *  /api/v1/config/system:
 *    post:
 *      summary: Create a new system configuration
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

  private async postsystemConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postsystemConfig';

    try {
      const postData = req.body;
      const operation = 'create:config/system';
      logger.debug('value of operation ', operation);
      const result = await BpmsManager.getInstance().requestDescriptor(operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  
  /**
 * @openapi
 *
 *  /api/v1/config/operational:
 *    post:
 *      summary: Create a new operational configuration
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

  private async postOperational(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postOperational';

    try {
      const postData = req.body;
      const operation = 'create:config/operational';
      logger.debug('value of operation ', operation);
      const result = await BpmsManager.getInstance().requestDescriptor(operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  /**
 * @openapi
 *
 *  /api/v1/config/handover-trigger:
 *    post:
 *      summary: Create a new handover-trigger configuration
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

  private async postHandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = 'postHandoverTrigger';

    try {
      const postData = req.body;
      const operation = 'create:config/handover-trigger';
      logger.debug('value of operation ', operation);
      const result = await BpmsManager.getInstance().requestDescriptor(operation, postData);

      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
}
