import { NextFunction, Request, Response, Router } from 'express';

import { BaseAPIRoute } from '#baseRoutes/baseAPIRoute';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
/**
 *
 *
 * 
 */
export class Storage extends BaseAPIRoute {
  /**
   * Constructor
   *
   * @class UserRoute
   * 
   */
  // constructor() {
  //   super();
  // }
  private myArray: any[] = [1, 2, 3, 4, 5];

  private constructor(){
    super();
  }
  private static instance: Storage;
  public static getInstance(): Storage {
    if (!Storage.instance) {
      Storage.instance = new Storage();
    }

    return Storage.instance;
  }

  /**
   * Create the route.
   *
   * @class Storage
   * @method use
   * @static
   */
  public use(router: Router): Router {
    router.get('/:id', (req: Request, res: Response, next: NextFunction) => this.get(req, res, next));
    router.get('/', (req: Request, res: Response, next: NextFunction) => this.getAll(req, res, next));
    router.delete('/:id', (req: Request, res: Response, next: NextFunction) => this.delete(req, res, next));
    router.put(
      '/',
      BaseAPIRoute.validation.validateBody('api/v1/storage/data'),
      (req: Request, res: Response, next: NextFunction) => this.put(req, res, next)
    );

    return router;
  }

  private getAll(req: Request, res: Response, next: NextFunction): void {
    const method = 'get';

    try {    
      res.json({
        message: 'get demo2',
        data: this.myArray,
      });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private get(req: Request, res: Response, next: NextFunction): void {
    const method = 'get';

  try {
    const id = req.params.id; // Access the id parameter from the URL path
    
    const queryNumber = parseInt(id, 10);
    
    if (!isNaN(queryNumber) && this.myArray.includes(queryNumber)) {
      res.json({
        message: 'the number is present',
        number: queryNumber,
        existsInArray: true,
      });
    } else {
      res.json({
        message: 'the number is not present in the array',
        existsInArray: false,
      });
    }
  } catch (error) {
    this.defaultError(logger, method, res, error);
  }
}

  private delete(req: Request, res: Response, next: NextFunction): void {
    const method = 'delete';
    try {
      const id = req.params.id; // Access the id parameter from the URL path
      const queryNumber = parseInt(id, 10);
  
      if (!isNaN(queryNumber) && this.myArray.includes(queryNumber)) {
        this.myArray = this.myArray.filter(num => num !== queryNumber);
        res.json({
          message: 'Deleted',
          success: true,
          array: queryNumber,
        });
      } else {
        res.json({
          message: 'The number is not present in your array and hence cannot be deleted',
          success: false,
          array: [],
        });
      }
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

  private async put(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = 'put';
  
    try {
      const newValues = req.body.number;

      const uniqueNewValues = [...new Set(newValues)];

      // Filter out values already present in the array
      const valuesToAdd = uniqueNewValues.filter(value => !this.myArray.includes(value));
  
      // Add the new values to the array
      this.myArray = [...this.myArray, ...valuesToAdd];
      this.myArray.sort((a, b) => a - b);
      console.log("value of new array is ", this.myArray);
  
      res.json({
        message: 'put demo',
        success: true,
        array: this.myArray,
      });
    } catch (error) {
      this.defaultError(logger, method, res, error);
    }
  }

}



