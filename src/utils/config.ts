import { Random, RandomType } from '#libs/random';

import { Secrets, Endpoints ,Aggregators ,SystemCapabilities} from '#templates/configuration';
import { environment } from '#utils/environment';
import fs from 'fs-extra';
import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

type TokenSecret = string | Buffer;

interface TokenSecrets {
  readonly auth: TokenSecret;
  readonly secret: TokenSecret;
}

class Config {
  public readonly secrets: TokenSecrets;
  public readonly endpoints: Endpoints;
  public Aggregators: Aggregators;
  public systemCapability: SystemCapabilities = {} as SystemCapabilities;

  constructor() {
    const configData = environment.config;

    this.Aggregators = environment.agentConfig;

    this.secrets = this.loadSecrets(configData.secrets);

    this.endpoints = configData.endpoints;
  }

  private loadSecrets(secrets: Secrets): TokenSecrets {
    const auth =
      (secrets.authCert ? Buffer.from(secrets.authCert) : undefined) ||
      secrets.auth ||
      Random.generate(RandomType.RandomString, 64); // INFO Failsafe

    const secret =
      (secrets.secretCert ? Buffer.from(secrets.secretCert) : undefined) ||
      secrets.secret ||
      Random.generate(RandomType.RandomString, 64); // INFO Failsafe

    return { auth, secret };
  }

    saveAggregatorsToFile() {
    try {
      fs.writeFileSync(environment.agentConfigFile, JSON.stringify(this.Aggregators, null, 2));
      logger.info("Agent config saved successfully %s ", environment.agentConfigFile);
    } catch (err) {
      logger.error("Failed to save agent config:", err);
    }
  }

  storeCapabilities(caps: SystemCapabilities) {
    this.systemCapability = caps;
    logger.info("Stored latest SystemCapabilities snapshot.");
  }
  getCapabilities(): SystemCapabilities {
    return this.systemCapability;
  }
}

export const config = new Config();
