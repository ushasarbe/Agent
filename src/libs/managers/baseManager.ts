import { Request } from 'zeromq';

export abstract class BaseManager {
  protected readonly serverUri: string;
  protected readonly serverPort: string;

  protected constructor(serverUri: string, serverPort: string) {
    this.serverUri = serverUri;
    this.serverPort = serverPort;
  }

  protected async sendRequest(message: string): Promise<void> {
    try {
      const socket = new Request();
      const serverUrl = `${this.serverUri}:${this.serverPort}`;
      socket.connect(serverUrl);
      console.log(`Client is connected to ${serverUrl}`);

      await socket.send(message);
      const [result] = await socket.receive();
      const resultString = result.toString('utf-8');
      console.log(resultString);
    } catch (error) {
      console.error(error);
    }
  }

}
