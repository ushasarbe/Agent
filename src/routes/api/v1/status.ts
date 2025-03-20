import { NextFunction, Request, Response, Router } from 'express';
import httpStatus from 'http-status-codes';

import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { SatFeManager } from '#libs/managers/satFeManager';
import { BbuFeManager } from '#libs/managers/bbuFeManager';
import { BpmsManager } from '#libs/managers/bpmsManager';
import appRoot from 'app-root-path';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
import path from 'path';
import fs from 'fs';
import { environment } from '#utils/environment';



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

    // Implement the HEAD method

    /**
   * @openapi
   *
   *  /api/v1/status/contact/{id}:
   *    head:
   *      summary: Head for a contact
   *      description: |
   *        - ICD: 3.2.1.9.2
   *        - API: Contact Head
   *        - Status: No known issues
   *      tags:
   *        - Head (v1)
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


    router.head(
      '/contact/:id',
      Status.validation.validateParams('/api/v1/status/contact'),
      Status.crud.extractCrud(),
      (req, res, next) => {
        this.getContact(req, res, () => {
          res.end(); // End the response without sending the body.
        });
      }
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
       *  /api/v1/status/contact/{contactId}/beam/{beamId}:
       *    head:
       *      summary: Head status for a specific beam
       *      description: |
       *        - ICD: 3.2.1.9.2
       *        - API: Beam Status
       *        - Status: No known issues
       *      tags:
       *        - Head (v1)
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
    router.head(
      '/contact/:contactId/beam/:beamId',
      Status.validation.validateParams('/api/v1/status/beam'),
      Status.crud.extractCrud(),
      (req, res, next) => {
        this.getBeam(req, res, () => {
          res.end(); // End the response without sending the body.
        });
      }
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
   *  /api/v1/status/system:
   *    head:
   *      summary: Head status for the entire system
   *      description: |
   *        - ICD: 3.2.1.9.7
   *        - API: System Status
   *        - Status: No known issues
   *      tags:
   *        - Head (v1)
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


    router.head(
      '/system',
      Status.crud.extractCrud(),
      (req, res, next) => {
        this.getSystem(req, res, () => {
          res.end(); // End the response without sending the body.
        });
      }
    );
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
   *  /api/v1/status/interface/{interface}:
   *    head:
   *      summary: Head Status for specific module
   *      description: |
   *        - ICD: 3.2.1.9.7.1/3.2.1.9.7.2
   *        - API: Interface Status
   *        - Status: No known issues
   *      tags:
   *        - Head (v1)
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
    router.head(
      '/interface/:interface',
      Status.crud.extractCrud(),
      (req, res, next) => {
        this.getInterface(req, res, () => {
          res.end(); // End the response without sending the body.
        });
      }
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
    router.get(
      '/logs/:filename',
      Status.crud.extractCrud(),
      (req, res, next) => this.getLogsDownload(req, res, next)
    );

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

    router.get('/webserver-version', Status.crud.extractCrud(), (req, res, next) => this.getVersionFile(req, res, next));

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
     *  /api/v1/status/handover:
     *    head:
     *      summary: Head status for the handover trigger
     *      description: |
     *        - ICD: 3.2.1.9.10
     *        - API: Handover 
     *      tags:
     *        - Head (v1)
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
    router.head(
      '/handover',
      Status.crud.extractCrud(),
      (req, res, next) => {
        this.getHandover(req, res, () => {
          res.end(); // End the response without sending the body.
        });
      }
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
    const method = Logger.methodName();
    //const logDirectory = '/home/bpms/logs';
    const logDirectory = '/home/bpms/logs';
    const filename = req.params.filename;
    const filePath = path.join(logDirectory, filename);

    try {
      // Security check: Prevent directory traversal attacks
      if (!filename || filename.includes("..")) {
        logger.error(`${method}: Invalid file request`);
        res.status(400).json({ message: "Invalid file request" });
        return; // ✅ Ensure the function returns void
      }

      // Check if the file exists
      if (!fs.existsSync(filePath)) {
        logger.error(`${method}: File not found - ${filename}`);
        res.status(404).json({ message: "File not found" });
        return; // ✅ Ensure the function returns void
      }

      // Log the download action
      logger.info(`${method}: Downloading file - ${filename}`);

      // Send the file for download
      res.download(filePath, filename, (err) => {
        if (err) {
          logger.error(`${method}: Error sending file - ${err.message}`);
          res.status(500).json({ message: "Error downloading file", error: err.message });
        }
      });

      return; // ✅ Explicitly return void

    } catch (error) {
      logger.error(`${method}: Unexpected error - ${error instanceof Error ? error.message : "Unknown error"}`);
      res.status(500).json({ message: "Internal Server Error", error: error instanceof Error ? error.message : "Unknown error" });
      return; // ✅ Ensure the function does not return a Response object
    }
  }

  private async fetchVersionFromPackageJson(): Promise<{ [key: string]: string }> {
    try {
      const packageJsonPath = path.join(appRoot.path, 'package.json');
      const packageData = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
      return { [packageData.name]: `v${packageData.version}` };
    } catch (error) {
      logger.error(`Error while fetching version from package.json: ${error}`);
      throw new Error('Failed to retrieve version');
    }
  }

  private async getVersionFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const versionInfo = await this.fetchVersionFromPackageJson();
      res.status(200).json(versionInfo);
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve version' });
    }
  }

  private async getBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();

    try {
      // Extract contactId and beamId from the request parameters
      const { contactId, beamId } = req.params;

      const crud = {
        ...res.locals.crud,
        data: { contactId, beamId },  // Include both IDs in the CRUD data
      } as CrudData;
      logger.info('value of crud', JSON.stringify(crud));
      // Assuming the operation uses both contactId and beamId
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
      // Check if the log directory exists
      if (!fs.existsSync(logDirectory)) {
        logger.error(`${method}: Log directory not found`);
        return res.status(404).json({ message: "Log directory not found" });
      }

      // Read the log directory
      fs.readdir(logDirectory, (err, files) => {
        if (err) {
          logger.error(`${method}: Error reading log directory - ${err.message}`);
          return res.status(500).json({ message: "Error reading log directory", error: err.message });
        }

        logger.info(`${method}: Successfully retrieved log files`);
        return res.status(200).json({ logFiles: files });
      });

    } catch (error) {
      if (error instanceof Error) {
        logger.error(`${method}: Unexpected error - ${error.message}`);
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
      } else {
        logger.error(`${method}: Unknown error`);
        return res.status(500).json({ message: "Internal Server Error", error: "Unknown error occurred" });
      }
    }
  }

  private async getPetalinuxVersion(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      fs.readFile(filePath, 'utf-8', (err, data) => {
        if (err) {
          logger.error(`Error: Cannot open ${filePath}`);
          reject('Error reading file');
          return;
        }

        const lines = data.split('\n');
        if (lines.length > 0) {
          logger.info(`Petalinux version found: ${lines[0].trim()}`);
          resolve(lines[0].trim());
          return;
        }

        reject('Petalinux version not found');
      });
    });

  }

  /**
 * Reads the build version from the specified file.
 */
  private async getFileVersion(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      fs.readFile(filePath, 'utf-8', (err, data) => {
        if (err) {
          logger.error(`Error: Cannot open ${filePath}`);
          reject('Error reading file');
          return;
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

        reject('Build version not found');
      });
    });
  }

  // private async getVersion(req: Request, res: Response, next: NextFunction): Promise<any> {
  //   const method = Logger.methodName();

  //   try {
  //     const crud = res.locals.crud as CrudData;
  //     logger.info('value of crud', JSON.stringify(crud));

  //     // Send requests with error handling
  //     const [resultApp1, resultApp2, resultApp3, fpgaVersion, petalinuxVersion, packageVersion] = await Promise.allSettled([
  //       BbuFeManager.getInstance().requestStatusOperation(crud.operation),
  //       BpmsManager.getInstance().requestStatusOperation(crud.operation),
  //       SatFeManager.getInstance().requestStatusOperation(crud.operation),
  //       this.getFileVersion('/sys/kernel/fpga_info'), // Read file version
  //       this.getPetalinuxVersion('/etc/petalinux/version'),
  //       this.fetchVersionFromPackageJson()
  //     ]);

  //     const response = {
  //       ...(
  //         resultApp1.status === 'fulfilled'
  //           ? resultApp1.value
  //           : { error_code: 4, error_message: "BBuFe Failed", error_type: "UnknownOperation" }
  //       ),
  //       ...(
  //         resultApp2.status === 'fulfilled'
  //           ? resultApp2.value
  //           : { errorCode: "Failed", errorMessage: "bpms-manager failed" }
  //       ),
  //       ...(
  //         resultApp3.status === 'fulfilled'
  //           ? resultApp3.value
  //           : { errorCode: "Failed", errorMessage: "SatFe failed" }
  //       ),
  //       ...(packageVersion.status === 'fulfilled' ? packageVersion.value : { error: "Webserver version Read Failed" }),
  //       FPGA: fpgaVersion.status === 'fulfilled' ? fpgaVersion.value : "fpga file version Read Failed",
  //       Petalinux: petalinuxVersion.status === 'fulfilled' ? petalinuxVersion.value : "petaLinux file version Read Failed"

  //     };


  //     //BpmsManager.getInstance().handleResult(method, res, combinedResult);
  //     res.status(200).json(response);
  //   }
  //   catch (error) {
  //     this.defaultError(logger, method, res, error);
  //   }
  // }
  
private async getUptimeInSeconds(): Promise<number> {
    const fs = await import('fs/promises');
    const data = await fs.readFile('/proc/uptime', 'utf-8');
    const seconds = parseFloat(data.split(' ')[0]);
    return Math.floor(seconds);
}

private async getLastRebootISO8601(): Promise<string> {
    const uptimeSeconds = await this.getUptimeInSeconds();
    const rebootDate = new Date(Date.now() - uptimeSeconds * 1000);
    return rebootDate.toISOString();
}

private async getReleaseVersion(): Promise<string> {
    // Example: could be from /etc/os-release or other source
    return "123456"; // replace with real implementation
}


  private async getVersion(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();

    try {
        const crud = res.locals.crud as CrudData;
        logger.info('value of crud', JSON.stringify(crud));

        // Fetch data in parallel
        const [
          //  resultApp1, // Assume this is bpms-cli
            resultApp2, // Assume this is bpms-manager
          //  resultApp3, // Unused now
          //  fpgaVersion,
          //  petalinuxVersion,
            packageVersion
        ] = await Promise.allSettled([
            BbuFeManager.getInstance().requestStatusOperation(crud.operation),
            BpmsManager.getInstance().requestStatusOperation(crud.operation),
            SatFeManager.getInstance().requestStatusOperation(crud.operation),
            this.getFileVersion('/sys/kernel/fpga_info'),
            this.getPetalinuxVersion('/etc/petalinux/version'),
            this.fetchVersionFromPackageJson()
        ]);

        const response = {
            serial: environment.serialNumber,
            uptime: this.getUptimeInSeconds(),
            last_reboot: this.getLastRebootISO8601(),
            release: this.getReleaseVersion(),
            versions: {
                "bpms-cli": {
                    version: packageVersion.status === 'fulfilled' ? packageVersion.value: "N/A"
                },
                "bpms-manager": {
                    version: resultApp2.status === 'fulfilled' ? resultApp2.value : "N/A",
                    run_time: resultApp2.status === 'fulfilled' ? resultApp2.value : "N/A",
                    instance: resultApp2.status === 'fulfilled' ? resultApp2.value: "N/A"
                }
            }
        };

        res.status(200).json(response);
    }
    catch (error) {
        this.defaultError(logger, method, res, error);
    }
}


}
