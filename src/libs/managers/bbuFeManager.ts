import { BaseManager, ResponseZeroMQ } from '#libs/managers/baseManager';

import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export class BbuFeManager extends BaseManager {
  private static instance: BbuFeManager;

  private constructor(serverUri: string) {
    super(serverUri);
  }

  public static getInstance(): BbuFeManager {
    const method = 'getInstance';

    if (!BbuFeManager.instance) {
      BbuFeManager.instance = new BbuFeManager(config.endpoints.bbufe);
      logger.info(method, 'Created BbuFeManager towards %s', config.endpoints.bbufe);
    }
    return BbuFeManager.instance;
  }

  public async requestStatus(): Promise<ResponseZeroMQ> {
    return this.sendStatus();
  }
}
