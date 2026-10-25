// Runs only the *.timezone.test.js files that ask for it in New York time (behind UTC), as setting process.env.TZ inside a Jest test has no effect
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
