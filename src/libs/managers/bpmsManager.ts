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
  public async requestDescriptor(operation: string, data: any): Promise<ResponseZeroMQ> {
    return this.sendContactReqData(operation, data);
  }
  public async requestStatusById(operation: string, id: number): Promise<ResponseZeroMQ> {
    return this.sendStatusById(operation, id);
  }
  public async requestStatusNoId(operation: string): Promise<ResponseZeroMQ> {
    return this.sendStatusReq(operation);
  }
}
