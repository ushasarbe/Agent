import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status-codes';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export type CrudData = Readonly<{
  operation: string;
  version: number;
  data: any;
}>;

export class CrudBuilder {
  static readonly crudRegExp = RegExp(/^\/api\/v(\d+)\/(\S+)/i);

  public static extractCrud() {
    return (req: Request, res: Response, next: NextFunction): void => {
      const method = Logger.methodName();
      const data = CrudBuilder.crudRegExp.exec(req.originalUrl);
      // const method_ = req.method;

      if (!data) {
        logger.warn(method, `Invalid url: ${req.originalUrl}`);
        res.status(httpStatus.EXPECTATION_FAILED).json({
          message: 'error-invalid-crud-api-url',
        });
        return;
      }

      switch (req.method) {
        case 'POST':
          res.locals.crud = { operation: `create:${data[2]}`, version: parseInt(data[1]) } as CrudData;
          logger.debug('method put', 'Result %s', JSON.stringify(res.locals.crud));
          break;

        case 'GET':
          res.locals.crud = { operation: `read:${data[2]}`, version: parseInt(data[1]) } as CrudData;
          logger.debug('method put', 'Result %s', JSON.stringify(res.locals.crud));
          break;

        case 'PUT':
          const decodedId = decodeURIComponent(data[2]);  // Decode the ID
          res.locals.crud = { operation: `update:${decodedId}`, version: parseInt(data[1]) } as CrudData;
          logger.debug('method put', 'Result %s', JSON.stringify(res.locals.crud));
          break;

        case 'DELETE':
          const decodedIdVal = decodeURIComponent(data[2]);  // Decode the ID
          res.locals.crud = { operation: `delete:${decodedIdVal}`, version: parseInt(data[1]) } as CrudData;
          logger.debug('method put', 'Result %s', JSON.stringify(res.locals.crud));
          break;

        case 'HEAD':
          res.locals.crud = { operation: `read:${data[2]}`, version: parseInt(data[1]) } as CrudData;
          logger.debug('method put', 'Result %s', JSON.stringify(res.locals.crud));
          break;

        default:
          logger.warn(method, `Invalid HTTP method: ${req.method}`);
          res.status(httpStatus.NOT_IMPLEMENTED).json({
            message: 'error-invalid-crud-api-method',
          });
          return;
      }

      next();
    };
  }
}
