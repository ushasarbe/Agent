import axios from 'axios';
import { NextFunction, Request, Response, Router } from 'express';
import { BaseAPIRoute, CrudData } from '#baseRoutes/baseAPIRoute';
import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 * @class Config
 */
export class Config extends BaseAPIRoute {
  constructor() {
    super();
  }

  public use(router: Router): Router {
    // POST /agent-config
    router.post('/agent-config', Config.crud.extractCrud(), (req, res, next) =>
      this.postAgentConfig(req, res, next)
    );

    // POST /contact
    router.post('/contact', Config.crud.extractCrud(), (req, res, next) =>
      this.postContact(req, res, next)
    );

    // POST /tle
    router.post('/tle', Config.crud.extractCrud(), (req, res, next) =>
      this.postTle(req, res, next)
    );

    // POST /gateway
    router.post('/gateway', Config.crud.extractCrud(), (req, res, next) =>
      this.postGatewayStation(req, res, next)
    );

    // POST /handover
    router.post('/handover', Config.crud.extractCrud(), (req, res, next) =>
      this.postHandoverTrigger(req, res, next)
    );

    // PUT /contact/:id
    router.put(
      '/contact/:id',
      Config.validation.validateParams('/api/v1/config/contact'),
      Config.crud.extractCrud(),
      (req, res, next) => this.updateContact(req, res, next)
    );

    // PUT /contact/:contactId/beam/:beamId
    router.put(
      '/contact/:contactId/beam/:beamId',
      Config.validation.validateParams('/api/v1/config/beam'),
      Config.crud.extractCrud(),
      (req, res, next) => this.updateBeam(req, res, next)
    );

    // PUT /gateway/:id
    router.put('/gateway/:id', Config.crud.extractCrud(), (req, res, next) =>
      this.updateGateway(req, res, next)
    );

    // PUT /system
    router.put('/system', Config.crud.extractCrud(), (req, res, next) =>
      this.updateSystem(req, res, next)
    );

    // PUT /operational
    router.put('/operational', Config.crud.extractCrud(), (req, res, next) =>
      this.updateOperational(req, res, next)
    );

    // DELETE /contact/:id
    router.delete(
      '/contact/:id',
      Config.validation.validateParams('/api/v1/config/contact'),
      Config.crud.extractCrud(),
      (req, res, next) => this.deleteContact(req, res, next)
    );

    // DELETE /contact/:contactId/beam/:beamId
    router.delete(
      '/contact/:contactId/beam/:beamId',
      Config.validation.validateParams('/api/v1/config/beam'),
      Config.crud.extractCrud(),
      (req, res, next) => this.deleteBeam(req, res, next)
    );

    // DELETE /gateway/:id
    router.delete('/gateway/:id', Config.crud.extractCrud(), (req, res, next) =>
      this.deleteGateway(req, res, next)
    );

    return router;
  }

  // -----------------------------
  // Shared forwarders
  // -----------------------------
  private async forwardDeleteRequest(url: string): Promise<any> {
    return axios.delete(url, { headers: { 'Content-Type': 'application/json' } });
  }

  private async forwardPutRequest(url: string, data: any): Promise<any> {
    return axios.put(url, data, { headers: { 'Content-Type': 'application/json' } });
  }

  private async forwardRequest(url: string, data: any): Promise<any> {
    return axios.post(url, data, { headers: { 'Content-Type': 'application/json' } });
  }

  private async forwardGetRequest(url: string): Promise<any> {
    return axios.get(url, { headers: { 'Content-Type': 'application/json' } });
  }

  private buildFullUrl(req: Request, ip?: string): string {
    const finalIp = ip && ip.trim() !== '' ? ip : '';
    const baseTarget = `http://${finalIp}:3000`;
    const path = `${req.baseUrl}${req.url}`.replace(/\/{2,}/g, '/');
    return `${baseTarget}${path}`;
  }

  // -----------------------------
  // DRY helpers to reduce dup
  // -----------------------------
  private get aggregators() {
    return config.Aggregators.aggregators_ip_mac || [];
  }

  /**
   * Fan-out helper: runs same HTTP method against ALL aggregators in parallel.
   */
  private async fanOut(
    req: Request,
    verb: 'GET' | 'POST' | 'PUT' | 'DELETE',
    body?: any
  ): Promise<Array<{ ip: string; success: boolean; data?: any; error?: any }>> {
    const method = Logger.methodName();
    const aggs = this.aggregators;

    const jobs = aggs.map(async (agg) => {
      const fullUrl = this.buildFullUrl(req, agg.ip);
      try {
        logger.info(method, `Forwarding ${verb} to: %s`, fullUrl);

        let resp;
        switch (verb) {
          case 'GET':
            resp = await this.forwardGetRequest(fullUrl);
            break;
          case 'POST':
            resp = await this.forwardRequest(fullUrl, body);
            break;
          case 'PUT':
            resp = await this.forwardPutRequest(fullUrl, body);
            break;
          case 'DELETE':
            resp = await this.forwardDeleteRequest(fullUrl);
            break;
        }

        logger.info(method, `Success forwarding to ${agg.ip}: %s`, JSON.stringify(resp.data));
        return { ip: agg.ip, success: true, data: resp.data };
      } catch (err: any) {
        const result = err?.response?.data || { error: 'Unknown error from external server.' };
        logger.error(method, `Error forwarding to ${agg.ip}: %s`, JSON.stringify(result));
        return { ip: agg.ip, success: false, error: result };
      }
    });

    return Promise.all(jobs);
  }

  /** Fan-out convenience wrappers */
  private postAll(req: Request, body: any) {
    return this.fanOut(req, 'POST', body);
  }
  private putAll(req: Request, body: any) {
    return this.fanOut(req, 'PUT', body);
  }
  private deleteAll(req: Request) {
    return this.fanOut(req, 'DELETE');
  }

  /**
   * Single-target proxy helper (first aggregator), preserving your current behavior.
   */
  private async proxyFirst(
    req: Request,
    verb: 'GET' | 'POST' | 'PUT' | 'DELETE',
    body?: any
  ): Promise<{ ip: string; success: boolean; data?: any; error?: any }> {
    const method = Logger.methodName();
    const aggs = this.aggregators;

    // NOTE: existing code uses index 0 — we keep that behavior
    const agg = aggs[0];
    const fullUrl = this.buildFullUrl(req, agg.ip);
    logger.info(method, 'Forwarding %s to: %s', verb, fullUrl);

    try {
      let resp;
      switch (verb) {
        case 'GET':
          resp = await this.forwardGetRequest(fullUrl);
          break;
        case 'POST':
          resp = await this.forwardRequest(fullUrl, body);
          break;
        case 'PUT':
          resp = await this.forwardPutRequest(fullUrl, body);
          break;
        case 'DELETE':
          resp = await this.forwardDeleteRequest(fullUrl);
          break;
      }
      logger.info(method, `Success forwarding to ${agg.ip}: %s`, JSON.stringify(resp.data));
      return { ip: agg.ip, success: true, data: resp.data };
    } catch (err: any) {
      const result = err?.response?.data || { error: 'Unknown error from external server.' };
      logger.error(method, `Error forwarding to ${agg.ip}: %s`, JSON.stringify(result));
      return { ip: agg.ip, success: false, error: result };
    }
  }

  // -----------------------------
  // Handlers (now thin, logic intact)
  // -----------------------------

  private async postTle(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.postAll(req, req.body);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async postAgentConfig(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const { aggregators_ip_mac } = req.body;

      if (!Array.isArray(aggregators_ip_mac) || aggregators_ip_mac.length === 0) {
        logger.error(method, 'Invalid request body: aggregators_ip_mac is required and must be a non-empty array.');
        return res
          .status(400)
          .json({ error: 'Invalid request body: aggregators_ip_mac is required and must be a non-empty array.' });
      }

      config.Aggregators.aggregators_ip_mac = aggregators_ip_mac;
      config.saveAggregatorsToFile();

      logger.info(method, 'Updated aggregators_ip_mac: %s', JSON.stringify(aggregators_ip_mac));
      res.status(200).json({ message: 'Aggregators updated successfully', aggregators_ip_mac });
    } catch (err: any) {
      logger.error(method, 'Unexpected error: %o', err);
      res.status(500).json({ error: err.message || 'Unexpected error' });
    }
  }

  private async postContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.postAll(req, req.body);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async postGatewayStation(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.postAll(req, req.body);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async postHandoverTrigger(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const result = await this.proxyFirst(req, 'POST', req.body);
      if (result.success) res.status(200).json(result);
      else res.status(500).json(result);
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async updateContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.putAll(req, req.body);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async updateBeam(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const result = await this.proxyFirst(req, 'PUT', req.body);
      if (result.success) res.status(200).json(result);
      else res.status(500).json(result);
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async updateGateway(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.putAll(req, req.body);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async updateSystem(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.putAll(req, req.body);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async updateOperational(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.putAll(req, req.body);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async deleteContact(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.deleteAll(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async deleteBeam(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const result = await this.proxyFirst(req, 'DELETE');
      if (result.success) res.status(200).json(result);
      else res.status(500).json(result);
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }

  private async deleteGateway(req: Request, res: Response, next: NextFunction): Promise<any> {
    const method = Logger.methodName();
    try {
      const crud = res.locals.crud as CrudData;
      logger.info(method, 'Received CRUD info: %s', JSON.stringify(crud));

      const results = await this.deleteAll(req);
      res.status(200).json({ results });
    } catch (outerErr: any) {
      logger.error(method, 'Unexpected error: %o', outerErr);
      res.status(500).json({ error: outerErr.message || 'Unexpected error' });
    }
  }
}
