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

  public async requestStatus(module: string): Promise<void> {
    await this.sendRequest();
  }
  public async requestContactDescriptor(module: string, data: any): Promise<void> {
    await this.sendRequest();
  }
}
