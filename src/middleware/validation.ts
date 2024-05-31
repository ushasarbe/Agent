import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status-codes';

import { ajv } from '#libs/schemas';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export class Validation {
  private static cacheHeaders = [];
  private static cacheQuery = [];
  private static cacheBody = [];

  public static validateHeaders(validate: string) {
    const method = Logger.methodName();

    return (
      this.cacheHeaders[validate] ||
      (this.cacheHeaders[validate] = (req: Request, res: Response, next: NextFunction): void => {
        const schema = ajv.getSchema(`${validate}`);

        if (!schema) {
          logger.error(method, '(%s) Missing schema', validate);
          return;
        }

        // TS ajv missing promise definitions
        (schema(req.headers) as Promise<any>)
          .then((valid) => next())
          .catch((errors) => {
            logger.warn(method, '(%s) %s', validate, ajv.errorsText(errors.errors));
            res.status(httpStatus.UNPROCESSABLE_ENTITY).json({
              message: `error-validate: ${validate}`,
            });
          });
      })
    );
  }

  public static validateQuery(validate: string) {
    const method = Logger.methodName();

    return (
      this.cacheQuery[validate] ||
      (this.cacheQuery[validate] = (req: Request, res: Response, next: NextFunction): void => {
        const schema = ajv.getSchema(`${validate}`);

        if (!schema) {
          logger.error(method, '(%s) Missing schema', validate);
          return;
        }

        // TS ajv missing promise definitions
        (schema(req.query) as Promise<any>)
          .then((valid) => next())
          .catch((errors) => {
            logger.warn(method, '(%s) %s', validate, ajv.errorsText(errors.errors));
            res.status(httpStatus.UNPROCESSABLE_ENTITY).json({
              message: `error-validate: ${validate}`,
            });
          });
      })
    );
  }

  public static validateParams(validate: string) {
    const method = Logger.methodName();

    return (
      this.cacheQuery[validate] ||
      (this.cacheQuery[validate] = (req: Request, res: Response, next: NextFunction): void => {
        const schema = ajv.getSchema(`${validate}`);

        if (!schema) {
          logger.error(method, '(%s) Missing schema', validate);
          return;
        }

        // TS ajv missing promise definitions
        (schema(req.params) as Promise<any>)
          .then((valid) => next())
          .catch((errors) => {
            logger.warn(method, '(%s) %s', validate, ajv.errorsText(errors.errors));
            res.status(httpStatus.UNPROCESSABLE_ENTITY).json({
              message: `error-validate: ${validate}`,
            });
          });
      })
    );
  }

  public static validateBody(validate: string) {
    const method = Logger.methodName();

    return (
      this.cacheBody[validate] ||
      (this.cacheBody[validate] = (req: Request, res: Response, next: NextFunction): void => {
        const schema = ajv.getSchema(`${validate}`);

        if (!schema) {
          logger.error(method, '(%s) Missing schema', validate);
          return;
        }

        // TS ajv missing promise definitions
        (schema(req.body) as Promise<any>)
          .then((valid) => next())
          .catch((errors) => {
            logger.warn(method, '(%s) %s', validate, ajv.errorsText(errors.errors));
            res.status(httpStatus.UNPROCESSABLE_ENTITY).json({
              message: `error-validate: ${validate}`,
            });
          });
      })
    );
  }
}
