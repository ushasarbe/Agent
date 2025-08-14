import { Random, RandomType } from '#libs/random';

import { Secrets, Endpoints ,Aggregators } from '#templates/configuration';
import { environment } from '#utils/environment';

type TokenSecret = string | Buffer;

interface TokenSecrets {
  readonly auth: TokenSecret;
  readonly secret: TokenSecret;
}

class Config {
  public readonly secrets: TokenSecrets;
  public readonly endpoints: Endpoints;
  public readonly Aggregators: Aggregators;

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
}

export const config = new Config();
