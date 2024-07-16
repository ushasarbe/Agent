import { BaseManager, ResponseZeroMQ } from '#libs/managers/baseManager';
import { Response } from 'express';
import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export class BpmsManager extends BaseManager {
  static readonly name: string = 'bpms';
  private static instance: BpmsManager;

  public static getInstance(): BpmsManager {
    const method = Logger.methodName();

    if (!BpmsManager.instance) {
      BpmsManager.instance = new BpmsManager(config.endpoints.bpms);
      logger.info(method, 'Created towards %s', config.endpoints.bpms.uri);
    }
    return BpmsManager.instance;
  }

  public requestStatus = async (): Promise<ResponseZeroMQ> => this.sendGetConfig();
  public requestStatusOperation = async (operation: string): Promise<ResponseZeroMQ> => this.sendRequestOperation(operation);
  public requestStatusOperationId = async (operation: string, id: number): Promise<ResponseZeroMQ> =>
    this.sendRequestOperationId(operation, id);

  public requestDescriptor = async (operation: string, data: any): Promise<ResponseZeroMQ> =>
    this.sendRequestOperationData(operation, data);
  
  public handleResponseError(method: string, res: Response, error: any) {
    this.responseJsonError(logger, method, res, error);
  }

  public handleResult(method: string, res: Response, result: any) {
    if (result && typeof result === 'object' && 'error_code' in result) {
      this.handleResponseError(method, res, result);
    } else {
      logger.debug(method, 'Result %s', JSON.stringify(result));
      res.json({ data: result });
    }
  }
}
