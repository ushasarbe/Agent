import jwt from 'jsonwebtoken';

import { config } from '#utils/config';
import { environment } from '#utils/environment';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

const JsonWebTokenError = jwt.JsonWebTokenError;
const NotBeforeError = jwt.NotBeforeError;
const TokenExpiredError = jwt.TokenExpiredError;

export interface LoginTokenData {
  user: {
    uuid: string;
    session: number;
  };
}

export enum TokenType {
  Auth,
}

export class Token {
  public static readonly Version = 1;

  private static readonly baseToken = {
    environment: environment.env,
    version: Token.Version,
  };

  public static signAuth(data: LoginTokenData, expiresIn: number) {
    const payload = {
      ...data,
      ...this.baseToken,
      timestamp: new Date(),
      type: TokenType.Auth,
    };

    const options = Token.getOptions(expiresIn);
    return jwt.sign(payload, Token.tokenSecret(TokenType.Auth), options);
  }

  public static sign(type: TokenType, data: any, expiresIn: number) {
    const payload = { ...data, ...this.baseToken, timestamp: new Date(), type };

    const options = Token.getOptions(expiresIn);
    return jwt.sign(payload, Token.tokenSecret(type), options);
  }

  public static verify(type: TokenType, token: string) {
    return Token.verifyToken(type, token)
      .then((decoded) => Token.verifyVersion(decoded))
      .then((decoded) => Token.verifyEnvironment(decoded));
  }

  private static getOptions(expiresIn: number) : jwt.SignOptions{
    if (expiresIn) {
      return { expiresIn };
    } else {
      return {};
    }
  }

  private static tokenSecret(type: TokenType): string | Buffer {
    switch (type) {
      case TokenType.Auth:
        return config.secrets.auth;

      default:
        return 'INVALID';
    }
  }

  private static verifyToken(type: TokenType, token: string) {
    const method = Logger.methodName();

    return new Promise((resolve, reject) =>
      jwt.verify(token.trim(), Token.tokenSecret(type), (err, decoded) => {
        if (err) {
          switch (err.name) {
            case JsonWebTokenError.name:
              logger.warn(method, 'Token error: %s', err.message);
              break;

            case NotBeforeError.name:
              logger.warn(method, 'Token not valid yet error: %s', err.message);
              break;

            case TokenExpiredError.name:
              logger.warn(method, 'Token expired error: %s', err.message);
              break;

            default:
              logger.warn(method, 'Unknown error(%s):%s', err.name, err.message);
          }
          reject({ message: 'error-invalid-token' });
        } else resolve(decoded);
      })
    );
  }

  private static verifyEnvironment(decodedToken) {
    const method = Logger.methodName();

    if (decodedToken.environment === environment.env) return Promise.resolve(decodedToken);

    switch (decodedToken.environment) {
      case null:
      case undefined:
        return Promise.reject({
          message: 'error-environment-missing',
        });

      default:
        logger.error(method, 'mismatch environment: %s', decodedToken.environment);
        return Promise.reject({
          message: 'error-environment-mismatch',
        });
    }
  }

  private static verifyVersion(decodedToken) {
    const method = Logger.methodName();

    if (!Boolean(decodedToken.version))
      return Promise.reject({
        message: 'error-token-version-missing',
      });

    // TODO: Check actual versions instead of simply mismatching with an error
    switch (decodedToken.version) {
      case Token.Version:
        return Promise.resolve(decodedToken);

      default:
        logger.error(method, 'mismatch version: %s', decodedToken.version);
        return Promise.reject({
          message: 'error-token-version-mismatch',
        });
    }
  }
}
