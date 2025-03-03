import { NextFunction, Request, Response, Router } from 'express';

// import { SatFeManager } from '#libs/managers/satFeManager';
// import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { BpmsManager } from '#libs/managers/bpmsManager';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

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
    *    options:
    *      summary: Option for contact
    *      description: |
    *        - ICD: 3.2.1.9.1
    *        - API: Contact Option
    *        - Status: No known issues
    *      tags:
    *        - Option (v1)
    * 
    *      responses:
    *        200:
    *          description: Successfully checked options for contact
    *          content:
    *            application/json:
    *              schema:
    *                type: object
    *                properties:
    *                  data:
    *                    type: object
    *                    description: The created contact data
    */

    // Define the OPTIONS route for /contact/:id
    router.options('/contact', (req, res) => {
      // List of available methods for the /contact/:id endpoint
      const availableMethods = ['GET', 'OPTIONS', 'POST', 'PUT', 'DELETE', 'HEAD'];
      // Set the Allow header with the available methods
      res.setHeader('Allow', availableMethods.join(', '));
      // Respond with the allowed methods
      res.status(200).json({ availableMethods });
    });

    /**
    * @openapi
    *
    *  /api/v1/config/beam:
    *    options:
    *      summary: Option for beam
    *      description: |
    *        - ICD: 3.2.1.9.3
    *        - API: Beam config
    *        - Status: No known issues
    *      tags:
    *        - Option (v1)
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

    router.options('/beam', (req, res) => {
      const availableMethods = ['GET', 'OPTIONS', 'PUT', 'DELETE', 'HEAD'];
      res.setHeader('Allow', availableMethods.join(', '));
      res.status(200).json({ availableMethods });
    });

    /**
    * @openapi
    *
    *  /api/v1/config/gateway-station:
    *    options:
    *      summary: Option for gateway-station
    *      description: |
    *        - ICD: 3.2.1.9.5
    *        - API: Gateway Option
    *        - Status: No known issues
    *      tags:
    *        - Option (v1)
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

    router.options('/gateway-station', (req, res) => {
      const availableMethods = ['OPTIONS', 'POST', 'PUT', 'DELETE', 'HEAD'];
      res.setHeader('Allow', availableMethods.join(', '));
      res.status(200).json({ availableMethods });
    });

    /**
     * @openapi
     *
     *  /api/v1/config/system:
     *    options:
     *      summary: Options for system
     *      description: |
     *        - ICD: 3.2.1.9.6
     *        - API: System Config
     *        - Status: No known issues
     *      tags:
     *        - Option (v1)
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

    router.options('/system', (req, res) => {
      const availableMethods = ['GET', 'OPTIONS', 'POST', 'PUT', 'HEAD'];
      res.setHeader('Allow', availableMethods.join(', '));
      res.status(200).json({ availableMethods });
    });

    /**
     * @openapi
     *
     *  /api/v1/config/handover-trigger:
     *    options:
     *      summary: Options for handover-trigger
     *      description: |
     *        - ICD: 3.2.1.9.9
     *        - API: Handover Option
     *        - Status: No known issues
     *      tags:
     *        - Option (v1)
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
    router.options('/handover-trigger', (req, res) => {
      const availableMethods = ['GET', 'OPTIONS', 'POST', 'HEAD'];
      res.setHeader('Allow', availableMethods.join(', '));
      res.status(200).json({ availableMethods });
    });

    /**
    * @openapi
    *
    *  /api/v1/config/interface:
    *    options:
    *      summary: Options for interface
    *      description: |
    *        - ICD: 3.2.1.9.9
    *        - API: Interface Option
    *        - Status: No known issues
    *      tags:
    *        - Option (v1)
    *      responses:
    *        200:
    *          description: option for interface
    *          content:
    *            application/json:
    *              schema:
    *                type: object
    *                properties:
    *                  data:
    *                    type: object
    *                    description: option for interface
    */
    router.options('/interface', (req, res) => {
      const availableMethods = ['GET', 'OPTIONS', 'HEAD'];
      res.setHeader('Allow', availableMethods.join(', '));
      res.status(200).json({ availableMethods });
    });

    /**
  * @openapi
  *
  *  /api/v1/config/operational:
  *    options:
  *      summary: Options for operational
  *      description: |
  *        - ICD: 3.2.1.9.9
  *        - API: Operational Option
  *        - Status: No known issues
  *      tags:
  *        - Option (v1)
  *      responses:
  *        200:
  *          description: option for operatonal
  *          content:
  *            application/json:
  *              schema:
  *                type: object
  *                properties:
  *                  data:
  *                    type: object
  *                    description: option for operatonal
  */
    router.options('/operational', (req, res) => {
      const availableMethods = ['POST', 'OPTIONS'];
      res.setHeader('Allow', availableMethods.join(', '));
      res.status(200).json({ availableMethods });
    });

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
    // router.post('/gateway', Config.crud.extractCrud(), (req, res, next) => this.postGatewayStation(req, res, next));
    router.post('/gateway', Config.crud.extractCrud(), (req, res, next) => {
      // Call the actual handler function
      this.postGatewayStation(req, res, next);
    });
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
     *        - Create (v1)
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
     *        - Create (v1)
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
    router.delete(
      '/logs/:filename',
      // Optional validation middleware if required, uncomment and adjust if needed
      // Status.validation.validateParams('/api/v1/status/contact'),
      Config.crud.extractCrud(),
      (req, res, next) => this.deleteLogFile(req, res, next)
    );
    return router;
  }

  private async postTle(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      logger.debug('value of tle data %s', JSON.stringify(postData))
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);
      logger.info(method, 'Result %s', JSON.stringify(result));
      // res.json(result);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async postContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const postData = req.body;
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);
      //logger.info(method, 'Result %s', JSON.stringify(result));
      // res.json(result);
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
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      //logger.info(method, 'Result %s', JSON.stringify(result));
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
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      //logger.info(method, 'Result %s', JSON.stringify(result));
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
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      //logger.info(method, 'Result %s', JSON.stringify(result));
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
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().requestDescriptor(crud.operation, postData);

      // logger.info(method, 'Result %s', JSON.stringify(result));
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  private async updateContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const putData = req.body;
      const crud = {
        ...res.locals.crud,
        data: { id: req.params.id, ...req.body },  // Merge the ID with the incoming update data
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().updateDescriptor(crud.operation, putData);
      logger.info(method, 'Result %s', JSON.stringify(result));
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  private async updateBeam(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const putData = req.body;
      const { contactId, beamId } = req.params;

      const crud = {
        ...res.locals.crud,
        data: { contactId, beamId },  // Include both IDs in the CRUD data
      } as CrudData;

      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().updateDescriptor(crud.operation, putData);
      logger.info(method, 'Result %s', JSON.stringify(result));
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  private async updateGateway(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const id = decodeURIComponent(req.params.id);
      const putData = req.body;
      const crud = {
        ...res.locals.crud,
        data: { id, ...req.body },  // Merge the ID with the incoming update data
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().updateDescriptor(crud.operation, putData);

      logger.info(method, 'Result %s', JSON.stringify(result));
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async updateSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const putData = req.body;
      const crud = res.locals.crud as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().updateDescriptor(crud.operation, putData);

      logger.info(method, 'Result %s', JSON.stringify(result));
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async deleteContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {

      const crud = {
        ...res.locals.crud,
        data: { id: req.params.id },
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().deleteDescOperationId(crud.operation, crud.data.id);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  private async deleteBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      // Extract contactId and beamId from the request parameters
      const { contactId, beamId } = req.params;

      const crud = {
        ...res.locals.crud,
        data: { contactId, beamId },  // Include both IDs in the CRUD data
      } as CrudData;

      logger.info('value of crud', JSON.stringify(crud));
      // Assuming the operation involves deleting a record with both contactId and beamId
      const result = await BpmsManager.getInstance().deleteDescOperationId(crud.operation, crud.data);

      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }
  private async deleteGateway(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
      const id = decodeURIComponent(req.params.id);
      const crud = {
        ...res.locals.crud,
        data: { id, ...req.body },  // Merge the ID with the incoming update data
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      const result = await BpmsManager.getInstance().deleteOperation(crud.operation);
      BpmsManager.getInstance().handleResult(method, res, result);
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  //deleteLogFile
  private async deleteLogFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    //-----------TODO:- change the path to
    const logDirectory = '/home/pkumari/develop/logs';
    const filename = req.params.filename;
    const filePath = path.join(logDirectory, filename);

    try {
      // Security check: Prevent directory traversal attacks
      if (!filename || filename.includes("..")) {
        logger.error(`${method}: Invalid file request`);
        res.status(400).json({ message: "Invalid file request" });
        return; // Ensure the function returns void
      }

      // Check if the file exists
      if (!fs.existsSync(filePath)) {
        logger.error(`${method}: File not found - ${filename}`);
        res.status(404).json({ message: "File not found" });
        return; // Ensure the function returns void
      }

      // Delete the file
      fs.unlinkSync(filePath);
      logger.info(`${method}: File deleted successfully - ${filename}`);

      // Respond to the client
      res.status(200).json({ message: `File '${filename}' deleted successfully` });

    } catch (error) {
      logger.error(`${method}: Unexpected error - ${error instanceof Error ? error.message : "Unknown error"}`);
      res.status(500).json({ message: "Internal Server Error", error: error instanceof Error ? error.message : "Unknown error" });
    }
  }

}
