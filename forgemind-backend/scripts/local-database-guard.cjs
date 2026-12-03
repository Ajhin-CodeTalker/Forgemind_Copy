const { config } = require('dotenv');
config();
function assertLocalDatabase(env = process.env) {
  if (!['127.0.0.1', 'localhost'].includes(env.DB_HOST) || env.NODE_ENV !== 'development' || !/_(dev|test)$/.test(env.DB_NAME || '')) {
    throw new Error('Refusing database access: require localhost/127.0.0.1, NODE_ENV=development and DB_NAME ending _dev or _test.');
  }
}
module.exports = { assertLocalDatabase };
