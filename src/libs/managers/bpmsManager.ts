import { BaseManager, ResponseZeroMQ } from '#libs/managers/baseManager';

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

  public requestStatus = async (): Promise<ResponseZeroMQ> => this.sendStatus();
  public requestStatusOperation = async (operation: string): Promise<ResponseZeroMQ> => this.sendStatusReq(operation);
  public requestStatusOperationId = async (operation: string, id: number): Promise<ResponseZeroMQ> =>
    this.sendStatusById(operation, id);

  public requestDescriptor = async (operation: string, data: any): Promise<ResponseZeroMQ> =>
    this.sendContactReqData(operation, data);
}
