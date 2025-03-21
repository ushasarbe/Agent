import appRoot from 'app-root-path';
import fs from 'fs-extra';
import path from 'path';
import { SemVer } from 'semver';

import { Command } from 'commander';
const program = new Command();

const p = fs.readJsonSync(path.join(appRoot.path, 'package.json'));

program.name(p.name).description(p.description).version(p.version);

program
  .command('version')
  .description('Print version information')
  .action(() => {
    console.log(`Version: ${new SemVer(p.version)}`);
    process.exit(0);
  });

program.action(() => {
  // Do nothing
});

program.parse(process.argv);
