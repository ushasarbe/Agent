import { ajv } from '#libs/schemas';
import appRoot from 'app-root-path';
import fs from 'fs-extra';
import path from 'path';
import { SemVer } from 'semver';

import { Configuration } from '#templates/configuration';

let configData;

class Environment {
  public readonly env: string;
  public readonly configFile: string;

  public readonly development: boolean;
  public readonly production: boolean;
  public readonly test: boolean;

  public readonly logLevel: string;

  public readonly version: SemVer;
  public readonly description: string;

  public readonly port: any;
  public readonly host: string;

  public readonly packaged: boolean;

  constructor() {
    this.env = process.env.NODE_ENV || 'development';
    // const snapshotRegExp = RegExp('/snapshot/.*', 'i'); // INFO To override default folder when using snaphot (yao-pkg)
    // const configPath = process.env.CONFIGDIR || snapshotRegExp.test(appRoot.path) ? '.' : appRoot.path;
    const configPath = '/home/bpms'; // Fixed path to the config directory
    this.configFile = path.join(configPath, process.env.CONFIGFILE || 'config/config.json');

    this.development = this.env === 'development';
    this.production = this.env === 'production';

    this.test = this.env === 'test';

    const logVerbose = process.env.VERBOSE_LOGGING === 'true';
    this.logLevel = (logVerbose ? 'debug' : undefined) || process.env.LOG_LEVEL || 'info';

    this.port = this.serverPort();
    this.host = process.env.IP || '';

    this.version = this.loadVersion();
    this.description = this.loadDescription();
    this.packaged = __dirname.startsWith('/snapshot/');
  }

  public get config(): Configuration {
    return configData || {};
  }

  public async validateConfig(): Promise<{ valid: boolean; validate: string; errors?: any }> {
    const validate = '/runtime/config';

    try {
      configData = await ajv.validate(`${validate}`, this.resolveConfig());
      return { valid: true, validate };
    } catch (errors) {
      return { valid: false, validate, errors };
    }
  }

  public systemBanner(): string {
    return `NODE_ENV=${environment.env}`;
  }

  public configBanner(): string {
    return `ConfigFile=${environment.configFile}`;
  }

  private resolveConfig(): Configuration {
    const configEnv = process.env.EXPRESS_CONFIG;

    if (typeof configEnv === 'object') return configEnv;
    else if (configEnv) return JSON.parse(configEnv);
    else return fs.readJsonSync(this.configFile);
  }

  private loadVersion(): SemVer {
    const p = fs.readJsonSync(path.join(appRoot.path, 'package.json'));

    return new SemVer(p.version);
  }

  private loadDescription(): string {
    const p = fs.readJsonSync(path.join(appRoot.path, 'package.json'));

    return p.description;
  }

  private serverPort(): number | string | boolean {
    const env = process.env.PORT || '3000';
    const port = parseInt(env, 10);

    if (isNaN(port)) {
      // named pipe
      return env;
    }

    if (port >= 0) {
      // port number
      return port;
    }

    return false;
  }
}

export const environment = new Environment();
