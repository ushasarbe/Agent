import { Request } from 'zeromq';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);
export abstract class BaseManager {
  protected readonly serverUri: string;
  protected readonly serverPort: string;
  protected static readonly GET_CONFIG_MESSAGE = { operation: 'getconfig' };   
  protected serverUrl: string;
  

  protected constructor(serverUri: string, serverPort: string) {
    this.serverUri = serverUri;
    this.serverPort = serverPort;
    this.serverUrl = `${serverUri}:${serverPort}`;
    
  }

  protected async sendRequest(messageJSON: string): Promise<any> {
    try {
        const socket = new Request();
        socket.connect(this.serverUrl);
        logger.debug(`Client is connected to ${this.serverUrl}`);

        await socket.send(messageJSON);

        const [result] = await socket.receive();
        logger.debug("Received response inside sendRequest:", result.toString('utf-8'));


        return JSON.parse(result.toString('utf-8'));
    } catch (error) {
        console.error(error);
        return null;
    }
}

protected async sendStatus(): Promise<any> {
  try {
    const messageJSON = JSON.stringify(BaseManager.GET_CONFIG_MESSAGE);
      return await this.sendRequest(messageJSON);
  } catch (error) {
      console.error(error);
      return null;
  }
}

protected async sendContactReq(operation: string, data: any): Promise<any> {
  try {
      const message = {
          operation: operation,
          data: data
      };
      const messageJSON = JSON.stringify(message);
      return await this.sendRequest(messageJSON);
  } catch (error) {
      console.error(error);
      return null;
  }
}

protected async sendStatusReqt(operation: string, id: string): Promise<any> {
  try {
      const message = {
          operation: operation,
          id: id
      };
      // logger.debug("inside sendStatusReqt");
      
      const messageJSON = JSON.stringify(message);
      return await this.sendRequest(messageJSON);
  } catch (error) {
      console.error(error);
      return null;
  }
}

protected async sendStatusReq(operation: string): Promise<any> {
  try {
      const message = {
          operation: operation
      };
      const messageJSON = JSON.stringify(message);
      return await this.sendRequest(messageJSON);
  } catch (error) {
      console.error(error);
      return null;
  }
}


}
