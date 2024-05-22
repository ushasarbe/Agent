import appRoot from 'app-root-path';
import path from 'path';
import fs from 'fs-extra';

const p = fs.readJsonSync(path.join(appRoot.path, 'package.json'));

module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'BPMS API',
    description: p.description,
    contact: {
      url: 'https://dev.azure.com/astscience/BPMS/_git/bpms-webserver',
    },
    version: p.version,
  },
  servers: [
    {
      url: 'http://localhost:3000/',
      description: 'Local server',
    },
  ],
  failOnErrors: true,
};
