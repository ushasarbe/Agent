// NOTICE: Required to enable module aliases, Do not move lines
import 'module-alias/register';

import swaggerJsdoc from 'swagger-jsdoc';
import appRoot from 'app-root-path';
import path from 'path';
import { program } from 'commander';
import fs from 'fs';

import * as swaggerOptions from '#utils/swaggerOptions';

const swaggerSpec = swaggerJsdoc({
  definition: {
    ...swaggerOptions,
  },
  apis: [path.join(appRoot.path, 'src', 'routes', '**', '*.ts')],
});

const output: string[] = [];

const info = swaggerSpec.info;

const icdRegExp = RegExp(/- ICD:\s?(.*)/i);
const apiRegExp = RegExp(/- API:\s?(.*)/i);
const statusRegExp = RegExp(/- Status:\s?(.*)/i);
const commentRegExp = RegExp(/- Comment:\s?(.*)/i);

output.push(`# ${info.description}`);
output.push('');

output.push(`Exported from v${info.version} on ${new Date().toISOString()}`);
output.push('');

// Header
output.push('|ICD|API|Method|URL|Status|Comment|Notes|');
output.push('|:--|:--|:----:|:--|:-----|:------|:----|');

for (const [url, methods] of Object.entries(swaggerSpec.paths)) {
  for (const [method, detail] of Object.entries(methods as Object)) {
    const icd = icdRegExp.exec(detail.description);
    const api = apiRegExp.exec(detail.description);
    const status = statusRegExp.exec(detail.description);
    const comment = commentRegExp.exec(detail.description);

    const data: string[] = [
      icd ? icd[1] : 'MISSING',
      api ? api[1] : 'MISSING',
      method.toUpperCase(),
      url,
      status ? status[1] : 'UNKNOWN',
      comment ? comment[1] : '', // Valid to have no comment
      '',
    ];
    output.push(`|${data.join('|')}|`);
  }
}

output.push('');

program
  .name('export')
  .description('Export API status summary')
  .version(
    (
      swaggerOptions as {
        info: {
          version: string;
        };
      }
    ).info.version
  );

program.option('-o, --output <filename>', 'Output filename');

program.action((options) => {
  if (options.output) {
    fs.writeFile(options.output, output.join('\n'), (error) => {
      if (error) program.error(error.message);
    });
  } else {
    // eslint-disable-next-line no-console
    console.log(output.join('\n'));
  }
});

program.parse(process.argv);
