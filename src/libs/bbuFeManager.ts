import { BaseManager } from '#libs/managers/baseManager';


export class BbuFeManager extends BaseManager {
  private static instance: BbuFeManager;

  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
  }

  public static getInstance(): BbuFeManager {
    if (!BbuFeManager.instance) {
        BbuFeManager.instance = new BbuFeManager('tcp://localhost','7000');
    }
    return BbuFeManager.instance;
  }

  public async requestStatus(message: string, module: string): Promise<void> {
    await this.sendRequest(message);
  }
}