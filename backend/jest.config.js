module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/config/database.js'
  ],
  coverageDirectory: 'coverage',
  verbose: true
};
