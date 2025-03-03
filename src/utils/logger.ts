import appRoot from 'app-root-path';
import path from 'path';
import winston, { Profiler } from 'winston';

import { environment } from '#utils/environment';

// Define log file path
const logFilePath = path.join('/home/pkumari/develop/logs', 'bpms-webserver.log');

const logger = winston.createLogger({
  level: environment.logLevel,
  levels: winston.config.npm.levels,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.colorize({ all: true }),
    winston.format.splat(),
    winston.format.printf(({ timestamp, level, message }) => {
      return `${timestamp} ${level}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
    }),
    new winston.transports.File({ filename: logFilePath }),
  ],
  exitOnError: false,
});

export const stream = {
  write(message: string, encoding) {
    logger.info(message);
  },
};

export const log = logger.log;

/**
 * Parses and returns info about the call stack at the given index.
 */
function getStackInfo(stackIndex: number = 1) {
  // get call stack, and analyze it
  // get all file, method, and line numbers
  const stacklist = (new Error().stack || '').split('\n').slice(3);

  // stack trace format:
  // http://code.google.com/p/v8/wiki/JavaScriptStackTraceApi
  // do not remove the regex expresses to outside of this method (due to a BUG in node.js)
  const stackReg = /at\s+(.*)\s+\((.*):(\d*):(\d*)\)/gi;
  const stackReg2 = /at\s+()(.*):(\d*):(\d*)/gi;

  const s = stacklist[stackIndex] || stacklist[0];
  const sp = stackReg.exec(s) || stackReg2.exec(s);

  if (sp && sp.length === 5) {
    return {
      method: sp[1],
      relativePath: path.relative(appRoot.path, sp[2]),
      line: sp[3],
      pos: sp[4],
      file: path.basename(sp[0]),
      stack: stacklist.join('\n'),
    };
  } else {
    return {
      method: '',
      relativePath: '',
      line: -1,
      pos: -1,
      file: '',
      stack: stacklist.join('\n'),
    };
  }
}

const rootPath = path.join(appRoot.path, 'build/');

export class Logger {
  public readonly moduleName: string;
  public readonly stackTrace: boolean;
  public readonly logger = logger;

  constructor(filename: string, stackTrace: boolean = false) {
    const parse = path.parse(filename.replace(rootPath, ''));

    this.moduleName = path.join(parse.dir, parse.name);
    this.stackTrace = stackTrace;
  }

  private profilingTimers = {};

  public static methodName(): string {
    const stackReg = /at (\w+|new)[\.|\s]?(\w+|\<anonymous\>)/i;

    const stackPosition = 2;

    const stackList = (new Error().stack || '').split('\n');
    if (stackList.length <= stackPosition) {
      return 'ERROR unknown';
    }

    const currentMethod = stackList[stackPosition];
    const methodName = stackReg.exec(currentMethod);

    if (!methodName || methodName.length < 3) return `FIXME ${currentMethod}`;

    switch (methodName[1]) {
      case 'Object':
        return '<node.js>'; // `run_main` of Node.JS

      case 'new': // Constructor in case we want to format differently
      default:
        return methodName[2];
    }
  }

  public logTrace(level: string, method: string, ...args: any) {
    const stackInfo = getStackInfo();
    const message = args.shift() || '';

    logger.log(
      level,
      `[${this.moduleName}] ${method} (${stackInfo.relativePath}:${stackInfo.line}) ${message}`,
      ...args
    );
  }

  public log(level: string, method: string, ...args: any) {
    if (this.stackTrace) {
      this.logTrace(level, method, ...args);
    } else {
      const message = args.shift() || '';
      logger.log(level, `[${this.moduleName}] (${method}) ${message}`, ...args);
    }
  }

  public start(id: string) {
    if (this.profilingTimers[id]) {
      this.error(id, 'Profiler already started: %s', id);
    } else {
      this.profilingTimers[id] = logger.startTimer();
    }
  }

  public stop(level: string, id: string) {
    if (this.profilingTimers[id] === undefined) {
      this.error(id, 'Profiler not started: %s', id);
    } else {
      const profiler = this.profilingTimers[id] as Profiler;
      delete this.profilingTimers[id];
      profiler.done({ level, message: `[${this.moduleName}] ${id}` });
    }
  }

  public silly(method: string, ...args) {
    this.log('silly', method, ...args);
  }

  public debug(method: string, ...args) {
    this.log('debug', method, ...args);
  }

  public info(method: string, ...args) {
    this.log('info', method, ...args);
  }

  public warn(method: string, ...args) {
    this.log('warn', method, ...args);
  }

  public error(method: string, ...args) {
    this.log('error', method, ...args);
  }

  public stopDebug(id: string) {
    this.stop('debug', id);
  }

  public stopInfo(id: string) {
    this.stop('info', id);
  }

  public stopWarn(id: string) {
    this.stop('warn', id);
  }

  public stopError(id: string) {
    this.stop('error', id);
  }
}
