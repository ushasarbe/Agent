import { Authentication } from '#middleware/authentication';
export { AuthenticationData } from '#middleware/authentication';

/**
 * Constructor
 *
 * @class BaseRoute
 */
export class BaseRoute {
  protected static readonly authenticate = Authentication.verify;

  /**
   * Constructor
   *
   * @class BaseRoute
   * @constructor
   */
  constructor() {
    // Initialize variables
  }
}
