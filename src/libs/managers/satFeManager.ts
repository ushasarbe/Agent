import { BaseManager, ResponseZeroMQ } from '#libs/managers/baseManager';

import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export class SatFeManager extends BaseManager {
  static readonly name: string = 'satfe';
  private static instance: SatFeManager;

  public static getInstance(): SatFeManager {
    const method = Logger.methodName();

    if (!SatFeManager.instance) {
      SatFeManager.instance = new SatFeManager(config.endpoints.satfe);
      logger.info(method, 'Created towards %s', config.endpoints.satfe.uri);
    }
    return SatFeManager.instance;
  }
  public requestStatus = async (): Promise<ResponseZeroMQ> => this.sendGetConfig();
  public requestStatusOperation = async (operation: string): Promise<ResponseZeroMQ> =>
    this.sendRequestOperation(operation);

}
