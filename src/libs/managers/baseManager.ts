import { Request } from 'zeromq';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export type ResponseZeroMQ = Object | undefined;

export abstract class BaseManager {
  readonly serverUri: string;
  readonly connectTimeout = 3000; // TODO Move to configuration and init in constructor
  readonly receiveTimeout = 3000; // TODO Move to configuration and init in constructor

  protected constructor(serverUri: string) {
    this.serverUri = serverUri;
  }

  protected async sendStatus(): Promise<any> {
    const message = { operation: 'getconfig' };

    return this.sendRequest(message);
  }

  protected async sendContactReqData(operation: string, data: any): Promise<ResponseZeroMQ> {
    const message = {
      operation: operation,
      data: data,
    };

    return this.sendRequest(message);
  }

  protected async sendStatusReqId(operation: string, id: string): Promise<ResponseZeroMQ> {
    const message = {
      operation: operation,
      id: id,
    };

    return this.sendRequest(message);
  }

  protected async sendStatusReq(operation: string): Promise<ResponseZeroMQ> {
    const message = {
      operation: operation,
    };

    return this.sendRequest(message);
  }

  private async sendRequest(message: Object): Promise<ResponseZeroMQ> {
    const method = 'sendRequest';

    const request = new Request({
      connectTimeout: this.connectTimeout,
      receiveTimeout: this.receiveTimeout,
    });

    request.connect(this.serverUri);
    logger.silly(method, 'Client is connected to %s', this.serverUri);

    await request.send(JSON.stringify(message));

    const [response] = await request.receive();
    return JSON.parse(response.toString('utf-8'));
  }
}
