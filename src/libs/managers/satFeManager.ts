import { BaseManager } from '#libs/managers/baseManager';
import * as fs from 'fs';
import * as path from 'path';

interface Config {
  serverUri: string;
}


export class SatFeManager extends BaseManager {
  private static instance: SatFeManager;
  protected readonly serverUri: string;


  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
    this.serverUri = serverUri;
  }

  public static getInstance(): SatFeManager {
    if (!SatFeManager.instance) {
      const configPath = path.join(process.cwd(), 'ipaddr.json');
      const config: Config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      const defaultPort = '6000'; // Default port if not provided in the config file
      SatFeManager.instance = new SatFeManager(config.serverUri, defaultPort);
    }
    return SatFeManager.instance;
  }

  public async requestStatus(): Promise<void> {
    const res = await this.sendStatus();
    return res;
  }
  
}
