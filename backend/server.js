require('dotenv').config();
const { loadConfig, assertConfig } = require('./src/config');
const { openDb } = require('./src/db');
const { createApp } = require('./src/app');

const config = loadConfig();
assertConfig(config);

const db = openDb(config.databasePath);
const app = createApp({ db, config });

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});
