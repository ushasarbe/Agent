import { NextFunction, Request, Response, Router } from 'express';
import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
import axios from 'axios';
import { config } from '#utils/config';

/**
 * @openapi
 * tags:
 *   name: Status (v1)
 *   description: Status for various modules and objects
 */
export class Status extends BaseAPIRoute {
  constructor() {
    super();
  }

  public use(router: Router): Router {
    // /api/v1/status/fullcontact/:id
    router.get(
      '/fullcontact/:id',
      Status.validation.validateParams('/api/v1/status/contact'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getContactDesc(req, res, next)
    );

    // /api/v1/status/contact/:id
    router.get(
      '/contact/:id',
      Status.validation.validateParams('/api/v1/status/contact'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getContact(req, res, next)
    );

    // /api/v1/status/contact/:contactId/beam/:beamId
    router.get(
      '/contact/:contactId/beam/:beamId',
      Status.validation.validateParams('/api/v1/status/beam'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getBeam(req, res, next)
    );

    // /api/v1/status/system
    router.get('/system', Status.crud.extractCrud(), (req, res, next) => this.getSystem(req, res, next));

    // /api/v1/status/tle
    router.get('/tle', Status.crud.extractCrud(), (req, res, next) => this.getTle(req, res, next));

    // /api/v1/status/gateway/:id
    router.get(
      '/gateway/:id',
      Status.validation.validateParams('/api/v1/status/gateway'),
      Status.crud.extractCrud(),
      (req, res, next) => this.getGatewayDesc(req, res, next)
    );

    // /api/v1/status/schedule
    router.get('/schedule', Status.crud.extractCrud(), (req, res, next) => this.getSchedule(req, res, next));

    // /api/v1/status/handover
    router.get('/handover', Status.crud.extractCrud(), (req, res, next) => this.getHandover(req, res, next));

    return router;
  }

  // -----------------------------
  // Utilities
  // -----------------------------
  private get aggregators() {
    return config.Aggregators?.aggregators_ip_mac || [];
  }

  private buildFullUrl(req: Request, ip?: string): string {
    const finalIp = ip && ip.trim() !== '' ? ip : '';
    const baseTarget = `http://${finalIp}:3000`;
    const path = `${req.baseUrl}${req.url}`.replace(/\/{2,}/g, '/');
    return `${baseTarget}${path}`;
  }

  private async forwardGetRequest(url: string): Promise<any> {
    return axios.get(url, { headers: { 'Content-Type': 'application/json' } });
  }

  /**
   * Fan-out helper: GET against all aggregators.
   * Returns: Array<{ ip, success, data? , error? }>
   */
  private async fanOutGet(req: Request) {
    const method = Logger.methodName();
    const aggs = this.aggregators;

    const jobs = aggs.map(async (agg) => {
      const fullUrl = this.buildFullUrl(req, agg.ip);
      try {
        logger.info(method, 'Forwarding GET to: %s', fullUrl);
        const forwardedResponse = await this.forwardGetRequest(fullUrl);
        logger.info(method, `Success forwarding to ${agg.ip}: %s`, JSON.stringify(forwardedResponse.data));
        return { ip: agg.ip, success: true, data: forwardedResponse.data };
      } catch (err: any) {
        const result = err?.response?.data || { error: 'Unknown error from external server.' };
        logger.error(method, `Error forwarding to ${agg.ip}: %s`, JSON.stringify(result));
        return { ip: agg.ip, success: false, error: result };
      }
    });

    return Promise.all(jobs);
  }

  /**
   * Single-target helper: GET against the first aggregator.
   * Returns: { ip, success, data? , error? }
   */
  private async proxyFirstGet(req: Request) {
    const method = Logger.methodName();
    const aggs = this.aggregators;

    // Keep existing behavior of targeting index 0
    const agg = aggs[0];
    const fullUrl = this.buildFullUrl(req, agg.ip);

    logger.info(method, 'Forwarding GET to: %s', fullUrl);
    try {
      const forwardedResponse = await this.forwardGetRequest(fullUrl);
      logger.info(method, `Success forwarding to ${agg.ip}: %s`, JSON.stringify(forwardedResponse.data));
      return { ip: agg.ip, success: true, data: forwardedResponse.data };
    } catch (err: any) {
      const result = err?.response?.data || { error: 'Unknown error from external server.' };
      logger.error(method, `Error forwarding to ${agg.ip}: %s`, JSON.stringify(result));
      return { ip: agg.ip, success: false, error: result };
    }
  }

  // -----------------------------
  // Handlers (thin, logic intact)
  // -----------------------------

  private async getContactDesc(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.fanOutGet(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async getContact(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.fanOutGet(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async getBeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const result = await this.proxyFirstGet(req);
      if (result.success) res.status(200).json(result);
      else res.status(500).json(result);
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async getTle(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.fanOutGet(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async getGatewayDesc(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.fanOutGet(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async getSystem(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.fanOutGet(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async getSchedule(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.fanOutGet(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async getHandover(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    try {
      const result = await this.proxyFirstGet(req);
      if (result.success) res.status(200).json(result);
      else res.status(500).json(result);
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }
}
