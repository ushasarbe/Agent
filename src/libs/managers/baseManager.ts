import { Request } from 'zeromq';
import { Logger } from '#utils/logger';
import { Endpoint } from '#templates/configuration';
const logger = new Logger(__filename);

export type ResponseZeroMQ = Object | undefined;

export abstract class BaseManager {
  readonly server: Endpoint;

  protected constructor(server: Endpoint) {
    this.server = server;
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
      data: {
        id: parseInt(id, 10), // Convert the id to an integer, if necessary
      },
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
      ...(this.server.connect_timeout && { connectTimeout: this.server.connect_timeout }),
      ...(this.server.receive_timeout && { receiveTimeout: this.server.receive_timeout }),
    });

    request.connect(this.server.uri);
    logger.silly(method, 'Client is connected to %s', this.server.uri);

    await request.send(JSON.stringify(message));

    const [response] = await request.receive();
    return JSON.parse(response.toString('utf-8'));
  }
}
