// Entry point: load config, start listening.
const config = require('./config');
const app = require('./app');

app.listen(config.port, () => {
  console.log(`Application is running on: http://localhost:${config.port}`);
  console.log(`Policies endpoint:          http://localhost:${config.port}/api/policies`);
});
