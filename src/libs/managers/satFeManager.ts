import { BaseManager } from '#libs/managers/baseManager';

export class SatFeManager extends BaseManager {
  private static instance: SatFeManager;
 
  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
  }

  public static getInstance(): SatFeManager {
    if (!SatFeManager.instance) {
      SatFeManager.instance = new SatFeManager('tcp://localhost','5556');
    }
    return SatFeManager.instance;
  }

  public async requestStatus(): Promise<void> {
    const res = await this.sendStatus();
    return res;
  }

}
