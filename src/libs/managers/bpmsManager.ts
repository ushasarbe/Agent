import { BaseManager } from '#libs/managers/baseManager';
import * as fs from 'fs';
import * as path from 'path';

interface Config {
  serverUri: string;
}
 

export class BpmsManager extends BaseManager {
  private static instance: BpmsManager;
  protected readonly serverUri: string;

  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
    this.serverUri = serverUri;
  }

  public static getInstance(): BpmsManager {
    if (!BpmsManager.instance) {
      const configPath = path.join(process.cwd(), 'config.json');
      const config: Config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      const defaultPort = '5555'; // Default port if not provided in the config file
      BpmsManager.instance = new BpmsManager(config.serverUri, defaultPort);
    }
    return BpmsManager.instance;
  }

  public async requestStatus(): Promise<void> {
    const res = await this.sendStatus();
    return res;
  }
  public async requestDescriptor(operation: string, data:any): Promise<void> {
    const res = await this.sendContactReq(operation, data);
    return res;
  }
  public async requestStst(operation: string, id: string): Promise<void> {
    const res = await this.sendStatusReqt(operation, id);
    return res;
  }
  public async requestSts(operation: string): Promise<void> {
    const res = await this.sendStatusReq(operation);
    return res;
  }
}
