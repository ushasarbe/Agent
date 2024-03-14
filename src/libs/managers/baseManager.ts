import { Request } from 'zeromq';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
export abstract class BaseManager {
  protected readonly serverUri: string;
  protected readonly serverPort: string;

  protected constructor(serverUri: string, serverPort: string) {
    this.serverUri = serverUri;
    this.serverPort = serverPort;
  }

  protected async sendRequest(): Promise<void> {
    try {
      const socket = new Request();
      const serverUrl = `${this.serverUri}:${this.serverPort}`;
      socket.connect(serverUrl);
      logger.info(`Client is connected to ${serverUrl}`);
      const message = { operation: 'getconfig' };
      const messageJSON = JSON.stringify(message);
      await socket.send(messageJSON);
      const [result] = await socket.receive();
      const resultString = result.toString('utf-8');
      logger.info(resultString);
    } catch (error) {
      console.error(error);
    }
  }

}
