import Ajv from 'ajv';
import AjvErrors from 'ajv-errors';
import AjvKeywords from 'ajv-keywords';
import AjvMergePatch from 'ajv-merge-patch';
import AjvFormats from 'ajv-formats';
import appRoot from 'app-root-path';
import path from 'path';
import recursiveReadSync from 'recursive-readdir-sync';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export const ajv = new Ajv({
  coerceTypes: 'array',
  allErrors: true,
  $data: true,
  useDefaults: true,
  removeAdditional: true,
});

AjvKeywords(ajv);
AjvFormats(ajv);
AjvErrors(ajv);
AjvMergePatch(ajv);

export class Schemas {
  constructor() {
    this.addKeywords();
    this.loadSchemas();
  }

  private static cache = [];

  public static validate(validate: string) {
    const method = 'validateData';

    return (
      this.cache[validate] ||
      (this.cache[validate] = async (data: object): Promise<object> => {
        const schema = ajv.getSchema(`#${validate}`);

        if (!schema)
          return Promise.reject({
            message: `error-missing-${validate}`,
          });

        // TS ajv missing promise definitions
        return (schema(data) as Promise<any>)
          .then(() => Promise.resolve(data))
          .catch((errors) => {
            logger.warn(method, '(%s) %s', validate, ajv.errorsText(errors.errors));
            return Promise.reject({
              message: `error-validate-${validate}`,
            });
          });
      })
    );
  }

  private addKeywords() {
    //
  }

  private loadSchemas() {
    const method = 'Validation';

    logger.start(method);
    logger.debug(method, 'Start loading validation schemas');
    let counter = 0;

    recursiveReadSync('schemas')
      .filter((file) => {
        return file.indexOf('.') !== 0 && file.split('.').pop() === 'json';
      })
      .forEach((file) => {
        ajv.addSchema(require(path.join(appRoot.path, file)));
        ++counter;
      });
    logger.debug(method, 'Finished loading %d validation schemas', counter);
    logger.stopDebug(method);
  }
}

export const schemas = new Schemas();
