import appRoot from 'app-root-path';
import { Request, Response } from 'express';
import path from 'path';
import Sass from 'sass';

import { BaseRoute } from '#baseRoutes/baseRoute';

/**
 * Constructor
 *
 * @class baseRenderRoute
 */
export class BaseRenderRoute extends BaseRoute {
  /**
   * Constructor
   *
   * @class baseRenderRoute
   * @constructor
   */
  constructor() {
    super();

    // initialize variables
    this.title = 'baseRenderRoute';
  }

  protected title: string;

  /**
   * Render a page.
   *
   * @class baseRenderRoute
   * @method render
   * @param req {Request} The request object.
   * @param res {Response} The response object.
   * @param view {String} The view to render.
   * @param options {object} Additional options to append to the view's local scope.
   * @return void
   */
  public render(req: Request, res: Response, view: string, options?: object) {
    // add constants
    res.locals.BASE_URL = '/';

    // add title
    res.locals.title = this.title;

    // render view
    res.render(view, options);
  }

  /**
   * Compile a stylesheet.
   *
   * @class baseRenderRoute
   * @method compileScss
   * @param req {Request} The request object.
   * @param res {Response} The response object.
   * @return void
   */
  public compileScss(req: Request, res: Response) {
    // Build the correct path
    const filename = path.join(appRoot.path, 'styles', path.basename(req.path, path.extname(req.path)) + '.scss');

    res.send(Sass.compile(filename).css);
  }
}
