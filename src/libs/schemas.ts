import Ajv2019 from 'ajv/dist/2019';
import AjvErrors from 'ajv-errors';
import AjvFormats from 'ajv-formats';
import AjvKeywords from 'ajv-keywords';
import AjvMergePatch from 'ajv-merge-patch';
import appRoot from 'app-root-path';
import path from 'path';
import recursiveReadSync from 'recursive-readdir-sync';

import draft7MetaSchema from 'ajv/dist/refs/json-schema-draft-07.json';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export const ajv = new Ajv2019({
  coerceTypes: 'array',
  allErrors: true,
  $data: true,
  useDefaults: true,
  removeAdditional: true,
});

ajv.addMetaSchema(draft7MetaSchema);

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
    const method = Logger.methodName();

    return (
      this.cache[validate] ||
      (this.cache[validate] = async (data: object): Promise<object> => {
        const schema = ajv.getSchema(`${validate}`);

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
              message: `error-validate: ${validate}`,
            });
          });
      })
    );
  }

  private addKeywords() {
    //
  }

  private loadSchemas() {
    const method = Logger.methodName();

    const schemasPath = path.join(appRoot.path, 'schemas');

    logger.start(method);
    logger.info(method, 'Start loading validation schemas %s', schemasPath);
    let counter = 0;

    recursiveReadSync(schemasPath)
      .filter((file) => {
        return file.indexOf('.') !== 0 && file.split('.').pop() === 'json';
      })
      .forEach((file) => {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        ajv.addSchema(require(file));
        ++counter;
      });
    logger.info(method, 'Finished loading %d validation schemas', counter);
    logger.stopDebug(method);
  }
}

export const schemas = new Schemas();
