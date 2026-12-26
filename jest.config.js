module.exports = {
    // Specify the testing environment
    testEnvironment: 'node',

    // Specify the location of backend test files
    testMatch: ['**/tests/**/*.test.js'],

    // Enable code coverage collection
    collectCoverage: true,

    // Collect coverage for Update Recipe feature
    collectCoverageFrom: [
        'utils/LimYiXuanUtil.js'
    ],

    // Directory where coverage reports will be saved
    coverageDirectory: 'coverage/backend',

    // Generate terminal and HTML coverage reports
    coverageReporters: ['text', 'html'],

    // Set minimum coverage thresholds
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 80,
            lines: 80,
            statements: 80,
        },
    },
};