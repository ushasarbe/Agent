import { BaseManager } from '#libs/managers/baseManager';


export class SatFeManager extends BaseManager {
  private static instance: SatFeManager;

  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
  }

  public static getInstance(): SatFeManager {
    if (!SatFeManager.instance) {
        SatFeManager.instance = new SatFeManager('tcp://localhost','6000');
    }
    return SatFeManager.instance;
  }

  public async requestStatus(message: string, module: string): Promise<void> {
    await this.sendRequest(message);
  }
}
