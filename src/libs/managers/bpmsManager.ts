import { BaseManager, ResponseZeroMQ } from '#libs/managers/baseManager';

import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export class BpmsManager extends BaseManager {
  private static instance: BpmsManager;

  private constructor(serverUri: string) {
    super(serverUri);
  }

  public static getInstance(): BpmsManager {
    const method = 'getInstance';

    if (!BpmsManager.instance) {
      BpmsManager.instance = new BpmsManager(config.endpoints.bpms);
      logger.info(method, 'Created BpmsManager towards %s', config.endpoints.bpms);
    }
    return BpmsManager.instance;
  }

  public async requestStatus(): Promise<ResponseZeroMQ> {
    return this.sendStatus();
  }
  public async requestDescriptor(operation: string, data: any): Promise<ResponseZeroMQ> {
    return this.sendContactReqData(operation, data);
  }
  public async requestStst(operation: string, id: string): Promise<ResponseZeroMQ> {
    return this.sendStatusReqId(operation, id);
  }
  public async requestSts(operation: string): Promise<ResponseZeroMQ> {
    return this.sendStatusReq(operation);
  }
}
