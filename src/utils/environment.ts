import { ajv } from '#libs/schemas';
import appRoot from 'app-root-path';
import fs from 'fs-extra';
import path from 'path';
import { SemVer } from 'semver';

import { Configuration } from '#templates/configuration';
import { Aggregators } from '#templates/configuration';


let configData;
let agentConfigData;
const defaultPath = '/opt/ast/config';
const defaultLog = path.join('/home/bpms/logs', 'bpms-webserver.log');

class Environment {
  public readonly env: string;
  public readonly configFile: string;
  public readonly agentConfigFile: string;

  public readonly development: boolean;
  public readonly production: boolean;
  public readonly test: boolean;

  public readonly logFile: string;
  public readonly logLevel: string;

  public readonly version: SemVer;
  public readonly description: string;

  public readonly port: any;
  public readonly host: string;

  public readonly packaged: boolean;

  public readonly serialNumber: string;
  public readonly boardName: string;

  constructor() {
    this.env = process.env.NODE_ENV || 'development';
    const configPath = process.env.CONFIGDIR || defaultPath;
    this.configFile = path.join(configPath, process.env.CONFIGFILE || 'bpms-webserver.json');
    this.agentConfigFile = path.join(configPath, process.env.CONFIGFILE || 'agent-config.json');

    this.development = this.env === 'development';
    this.production = this.env === 'production';

    this.test = this.env === 'test';

    this.logFile = process.env.LOGFILE || defaultLog;

    const logVerbose = process.env.VERBOSE_LOGGING === 'true';
    this.logLevel = (logVerbose ? 'debug' : undefined) || process.env.LOG_LEVEL || 'info';

    this.port = this.serverPort();
    this.host = process.env.IP || '';

    this.version = this.loadVersion();
    this.description = this.loadDescription();
    this.packaged = __dirname.startsWith('/snapshot/');

    this.serialNumber = this.readSerialNumber();
    this.boardName = this.readBoardName();
  }

  public get config(): Configuration {
    return configData || {};
  }


  public get agentConfig(): Aggregators {
    return agentConfigData || {};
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

  public async validateAgentConfig(): Promise<{ valid: boolean; validate: string; errors?: any }> {
    const validate = '/runtime/agent-config';

    try {
      //agentConfigData = await ajv.validate(`${validate}`, this.resolveAgentConfig());
      agentConfigData = this.resolveAgentConfig();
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

  private resolveAgentConfig(): Aggregators {
    const configEnv = process.env.EXPRESS_CONFIG;

    if (typeof configEnv === 'object') return configEnv;
    else if (configEnv) return JSON.parse(configEnv);
    else return fs.readJsonSync(this.agentConfigFile);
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

  private readSerialNumber(): string {
    const EEPROM_PATH = '/sys/bus/i2c/devices/6-0054/eeprom';
    const SERIAL_OFFSET = 0;
    const SERIAL_LENGTH = 18;

    if (fs.existsSync(EEPROM_PATH)) {
      try {
        // Read EEPROM data
        const buffer = fs.readFileSync(EEPROM_PATH);

        // Extract and convert the serial number to ASCII
        const serialBuffer = buffer.subarray(SERIAL_OFFSET, SERIAL_OFFSET + SERIAL_LENGTH);

        return serialBuffer.toString('ascii').trim() || 'unknown';
      } catch (error: any) {
        // Fallback
      }
    }

    return process.env.SERIAL_NUMBER || 'generic';
  }

  private readBoardName(): string {
    const EEPROM_PATH = '/sys/bus/i2c/devices/6-0054/eeprom';
    const BOARD_OFFSET = 0xd0;
    const BOARD_LENGTH = 6;

    if (fs.existsSync(EEPROM_PATH)) {
      try {
        // Read EEPROM data
        const buffer = fs.readFileSync(EEPROM_PATH);

        // Extract and convert the serial number to ASCII
        const boardBuffer = buffer.subarray(BOARD_OFFSET, BOARD_OFFSET + BOARD_LENGTH);

        return boardBuffer.toString('ascii').trim() || 'unknown';
      } catch (error: any) {
        // Fallback
      }
    }

    return process.env.BOARD || 'generic';
  }
}

export const environment = new Environment();
