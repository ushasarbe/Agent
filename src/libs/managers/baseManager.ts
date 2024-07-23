import { Request } from 'zeromq';
import { Response } from 'express';
import httpStatus from 'http-status-codes';
import { Logger } from '#utils/logger';
import { CrudData } from '#middleware/crudBuilder';
import { Endpoint } from '#templates/configuration';
const logger = new Logger(__filename);

export type ResponseZeroMQ = Object | undefined;

export enum ErrorCode {
  Success,
  Error,
  InvalidRequest,
  InvalidOperation,
  UnknownOperation,
  ValidationError,
  JsonDecodeError,
  JsonEncodeError,
  NoFileExists,
  AlreadyExists,
  InvalidTime,
  SystemError,
  NotImplemented,
}

export abstract class BaseManager {
  static readonly name: string = 'unknown';
  readonly server: Endpoint;

  public request = async (data: CrudData): Promise<ResponseZeroMQ> => this.request(data);
  protected constructor(server: Endpoint) {
    this.server = server;
  }

  protected async sendGetConfig(): Promise<any> {
    const message = { operation: 'getconfig' };

    return this.sendRequest(message);
  }

  protected sendRequestOperationData = async (operation: string, data: any): Promise<ResponseZeroMQ> =>
    this.sendRequest({ operation, data });
  protected sendRequestOperationId = async (operation: string, id: number): Promise<ResponseZeroMQ> =>
    this.sendRequest({ operation, id });

  protected sendRequestOperation = async (operation: string): Promise<ResponseZeroMQ> =>
    this.sendRequest({ operation });

  protected responseJsonError(logger: Logger, method: string, res: Response, error: any) {
    const message = error.error_message || error;
    const statusCode = error.status || httpStatus.BAD_REQUEST;

    if (error.hasOwnProperty('error_code')) {
      switch (error.error_code) {
        case ErrorCode.InvalidRequest:
          res.status(httpStatus.BAD_REQUEST).json({ message });
          break;

        case ErrorCode.InvalidOperation:
          res.status(httpStatus.METHOD_NOT_ALLOWED).json({ message });
          break;

        case ErrorCode.UnknownOperation:
          res.status(httpStatus.BAD_REQUEST).json({ message });
          break;

        case ErrorCode.ValidationError:
          res.status(httpStatus.UNPROCESSABLE_ENTITY).json({ message });
          break;

        case ErrorCode.JsonDecodeError:
          res.status(httpStatus.NOT_FOUND).json({ message });
          break;

        case ErrorCode.JsonEncodeError:
          res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message });
          break;

        case ErrorCode.NoFileExists:
          res.status(httpStatus.NOT_FOUND).json({ message });
          break;

        case ErrorCode.AlreadyExists:
          res.status(httpStatus.CONFLICT).json({ message });
          break;

        case ErrorCode.InvalidTime:
          res.status(httpStatus.BAD_REQUEST).json({ message });
          break;

        case ErrorCode.SystemError:
          res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message });
          break;

        case ErrorCode.NotImplemented:
          res.status(httpStatus.NOT_IMPLEMENTED).json({ message });
          break;

        default:
          res.status(statusCode).json({ message });
      }
    } else {
      // Default handling
      res.status(statusCode).json({ message });
    }
  }

  private async sendRequest(message: Object): Promise<ResponseZeroMQ> {
    const method = Logger.methodName();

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
