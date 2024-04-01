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
    const res = await this.sendStatus();
    console.log("Response from requestStatus:", res);
    return res;
  }
  public async requestDescriptor(operation: string, data:any): Promise<void> {
    const res = await this.sendContactReq(operation, data);
    console.log("Response from requestDescriptor:", res);
    return res;
  }
  public async requestSts(operation: string): Promise<void> {
    const res = await this.sendStatusReq(operation);
    console.log("Response from requestSts:", res);
    return res;
  }
}
