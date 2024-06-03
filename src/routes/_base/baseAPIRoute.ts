import { Response } from 'express';
import httpStatus from 'http-status-codes';

import { Validation } from '#middleware/validation';
import { CrudBuilder } from '#middleware/crudBuilder';
export { CrudData } from '#middleware/crudBuilder';

import { BaseRoute } from '#baseRoutes/baseRoute';
export { AuthenticationData } from '#baseRoutes/baseRoute';

import { Logger } from '#utils/logger';

/**
 * Constructor
 *
 * @class BaseAPIRoute
 */
export class BaseAPIRoute extends BaseRoute {
  protected static readonly validation = Validation;
  protected static readonly crud = CrudBuilder;

  /**
   * Constructor
   *
   * @class BaseAPIRoute
   * @constructor
   */
  constructor() {
    super();

    // Initialize variables
  }

  protected defaultError(logger: Logger, method: string, res: Response, error) {
    logger.error(method, error.message || error);
    res.status(error.status || httpStatus.BAD_REQUEST).json({
      message: error.message || error,
    });
  }
}
