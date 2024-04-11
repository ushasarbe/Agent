import { BaseManager } from '#libs/managers/baseManager';
import * as fs from 'fs';
import * as path from 'path';

interface Config {
  serverUri: string;
}


export class BbuFeManager extends BaseManager {
  private static instance: BbuFeManager;
  protected readonly serverUri: string;


  private constructor(serverUri: string, serverPort: string) {
    super(serverUri, serverPort);
    this.serverUri = serverUri;
  }

  public static getInstance(): BbuFeManager {
    if (!BbuFeManager.instance) {
      const configPath = path.join(process.cwd(), 'config.json');
      const config: Config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      const defaultPort = '7000'; // Default port if not provided in the config file
      BbuFeManager.instance = new BbuFeManager(config.serverUri, defaultPort);
    }
    return BbuFeManager.instance;
  }

  public async requestStatus(): Promise<void> {
    const res = await this.sendStatus();
    return res;
  }
 
}