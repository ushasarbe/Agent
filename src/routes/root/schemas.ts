import { NextFunction, Request, Response, Router } from 'express';
import httpStatus from 'http-status-codes';
import appRoot from 'app-root-path';
import path from 'path';
import fs from 'fs';

import { BaseRenderRoute } from '#baseRoutes/baseRenderRoute';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

/**
 * / route
 *
 * @class SchemasRoute
 */
export class SchemasRoute extends BaseRenderRoute {
  static readonly schemasPath = fs.existsSync(path.join(appRoot.path, 'submodules', 'schemas'))
    ? path.join(appRoot.path, 'submodules')
    : appRoot.path; // TODO Modify to appRoot.path once submodules schemas are included

  public static verify() {
    const method = Logger.methodName();
    const schemaRegExp = RegExp(/^\/schemas\/\S+/i);

    return (req: Request, res: Response, next: NextFunction): void => {
      // Verify against injection of relative path
      const url = path.resolve(req.url);
      if (schemaRegExp.test(url)) {
        req.url = url;
        next();
      } else {
        logger.warn(method, `Invalid schema url: ${req.url} -> ${url}`);
        res.status(httpStatus.FORBIDDEN).send({
          message: `error-invalid-schema-url ${req.url}`,
        });
      }
    };
  }

  public static redirect() {
    return (req: Request, res: Response, next: NextFunction): void => {
      req.url = path.join('/schemas', req.url);
      next();
    };
  }

  /**
   * Create the route.
   *
   * @class SchemasRoute
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.get('/definitions/*', SchemasRoute.redirect(), (req: Request, res: Response, next: NextFunction) =>
      this.getSchemas(req, res, next)
    );
    router.get('/models/*', SchemasRoute.redirect(), (req: Request, res: Response, next: NextFunction) =>
      this.getSchemas(req, res, next)
    );
    router.get('/schemas/*', SchemasRoute.verify(), (req: Request, res: Response, next: NextFunction) =>
      this.getSchemas(req, res, next)
    );

    return router;
  }

  private getSchemas(req: Request, res: Response, next: NextFunction): void {
    const method = Logger.methodName();

    // const schema = path.join(appRoot.path, 'submodules', req.url);
    const schema = path.join(SchemasRoute.schemasPath, req.url);

    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      res.send(require(schema));
    } catch (error: any) {
      logger.error(method, `Schema not found: ${schema}`);
      res.status(httpStatus.NOT_FOUND).send({
        message: `error-schema-not-found ${req.url}`,
      });
    }
  }
}
