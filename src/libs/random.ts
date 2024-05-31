import { nodeCrypto, Random as RandomJS } from 'random-js';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export enum RandomType {
  RandomString,
}

export class Random {
  private static readonly random = new RandomJS(nodeCrypto);

  public static generate(randomType: RandomType, length?: number): string {
    const method = Logger.methodName();

    switch (randomType) {
      case RandomType.RandomString:
        if (length) return this.random.string(length);

        logger.error(method, 'Invalid length for ', randomType);
        return '';

      default:
        logger.error(method, 'Unsupported random type: ', randomType);
        return '';
    }
  }
}
