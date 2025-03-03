import { BaseManager, ResponseZeroMQ } from '#libs/managers/baseManager';

import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export class BbuFeManager extends BaseManager {
  static readonly name: string = 'bbufe';
  private static instance: BbuFeManager;

  public static getInstance(): BbuFeManager {
    const method = Logger.methodName();

    if (!BbuFeManager.instance) {
      BbuFeManager.instance = new BbuFeManager(config.endpoints.bbufe);
      logger.info(method, 'Created towards %s', config.endpoints.bbufe.uri);
    }
    return BbuFeManager.instance;
  }
  public requestStatus = async (): Promise<ResponseZeroMQ> => this.sendGetConfig();
  public requestStatusOperation = async (operation: string): Promise<ResponseZeroMQ> =>
    this.sendRequestOperation(operation);

}
