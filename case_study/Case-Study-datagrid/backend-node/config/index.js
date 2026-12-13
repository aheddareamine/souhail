// Single place where environment variables are read and given defaults.
// The rest of the app imports `config` and never touches process.env directly.
const path = require('path');
require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  // Path to the dataset. Relative paths are resolved from the backend-node folder.
  dataFile: path.resolve(
    __dirname,
    '..',
    process.env.DATA_FILE || '../../../insurance_client_data/data.csv'
  ),
};

module.exports = config;
