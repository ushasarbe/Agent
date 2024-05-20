import { BaseManager, ResponseZeroMQ } from '#libs/managers/baseManager';

import { config } from '#utils/config';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export class SatFeManager extends BaseManager {
  private static instance: SatFeManager;

  private constructor(serverUri: string) {
    super(serverUri);
  }

  public static getInstance(): SatFeManager {
    const method = 'getInstance';

    if (!SatFeManager.instance) {
      SatFeManager.instance = new SatFeManager(config.endpoints.satfe);
      logger.info(method, 'Created SatFeManager towards %s', config.endpoints.satfe);
    }
    return SatFeManager.instance;
  }

  public async requestStatus(): Promise<ResponseZeroMQ> {
    return this.sendStatus();
  }
}
