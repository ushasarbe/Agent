import { Request } from 'zeromq';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
export abstract class BaseManager {
  protected readonly serverUri: string;
  protected readonly serverPort: string;
  protected static readonly GET_CONFIG_MESSAGE = { operation: 'getconfig' }; //will change { operation: 'getconfig' } to { operation: 'update-system-config' }
  protected serverUrl: string;

  protected constructor(serverUri: string, serverPort: string) {
    this.serverUri = serverUri;
    this.serverPort = serverPort;
    this.serverUrl = `${serverUri}:${serverPort}`;
  }

  protected async sendRequest(): Promise<any> {
    try {
      const socket = new Request();
      socket.connect(this.serverUrl);
      logger.debug(`Client is connected to ${this.serverUrl}`);
      const messageJSON = JSON.stringify(BaseManager.GET_CONFIG_MESSAGE);
      await socket.send(messageJSON);
      const [result] = await socket.receive();
      logger.debug(result.toString('utf-8'));
      return JSON.parse(result.toString('utf-8'));
    } catch (error) {
      console.error(error);
      return null;
    }
  }


}
