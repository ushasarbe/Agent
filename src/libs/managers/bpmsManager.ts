import { BaseManager } from '#libs/managers/baseManager';
 

export class BpmsManager extends BaseManager {
  private static instance: BpmsManager;

  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
  }

  public static getInstance(): BpmsManager {
    if (!BpmsManager.instance) {
        BpmsManager.instance = new BpmsManager('tcp://localhost','5555');
    }
    return BpmsManager.instance;
  }

  public async requestStatus(): Promise<void> {
    await this.sendStatus();
  }
  public async requestContactDescriptor(operation: string, data:any): Promise<void> {
    await this.sendContactReq(operation, data);
  }
  public async requestSts(operation: string): Promise<void> {
    await this.sendStatusReq(operation);
  }
}
