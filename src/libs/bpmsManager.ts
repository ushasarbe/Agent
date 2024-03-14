import { BaseManager } from '#libs/managers/baseManager';


export class BpmsManager extends BaseManager {
  private static instance: BpmsManager;

  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
  }

  public static getInstance(): BpmsManager {
    if (!BpmsManager.instance) {
        BpmsManager.instance = new BpmsManager('tcp://localhost','8000');
    }
    return BpmsManager.instance;
  }

  public async requestStatus(message: string, module: string): Promise<void> {
    await this.sendRequest(message);
  }
}
