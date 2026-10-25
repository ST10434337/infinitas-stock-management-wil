// Runs only the *.timezone.test.js files that ask for it in New York time (behind UTC), as setting process.env.TZ inside a Jest test has no effect
// Custom environment setup/teardown follows Jest configuration guidance (Jest, n.d.).
// Node.js recognises TZ identifiers such as America/New_York (Node.js, n.d.).
const ReactNativeEnv = require('@react-native/jest-preset/jest/react-native-env')

module.exports = class NewYorkTimezoneEnvironment extends ReactNativeEnv {
  constructor(config, context) {
    super(config, context)
    // Kept by name, as deleting TZ afterwards doesn't bring back the system timezone (on Windows at least)
    this.originalTz = process.env.TZ || Intl.DateTimeFormat().resolvedOptions().timeZone
    process.env.TZ = 'America/New_York'
  }

  async teardown() {
    // Other test files can run in the same worker next, so put the timezone back
    process.env.TZ = this.originalTz
    await super.teardown()
  }
}
// Jest, n.d. Configuring Jest: testEnvironment. [online] Available at: <https://jestjs.io/docs/29.7/configuration#testenvironment-string> [Accessed 25 October 2026].
// Node.js, n.d. Command-line API: TZ. [online] Available at: <https://nodejs.org/api/cli.html#tz> [Accessed 25 October 2026].
