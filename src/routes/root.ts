import { NextFunction, Request, Response, Router } from 'express';

import { BaseRenderRoute } from '#baseRoutes/baseRenderRoute';

import { environment } from '#utils/environment';
// import { Logger } from '#utils/logger';
// const logger = new Logger(__filename);

/**
 * / route
 *
 * @class RootRoute
 */
export class RootRoute extends BaseRenderRoute {
  /**
   * Constructor
   *
   * @class RootRoute
   * @constructor
   */
  constructor() {
    super();
    this.title = environment.description;
  }

  /**
   * Create the route.
   *
   * @class RootRoute
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.getIndex(req, res, next));
    router.get('/stylesheets/*', (req: Request, res: Response, next: NextFunction) => this.getCss(req, res, next));

    return router;
  }

  private getIndex(req: Request, res: Response, next: NextFunction): void {
    // set options
    const options: object = {
      message: 'package.json version',
      version: environment.version.version,
    };

    // render template
    this.render(req, res, 'index', options);
  }

  private getCss(req: Request, res: Response, next: NextFunction): void {
    this.compileScss(req, res);
  }
}
