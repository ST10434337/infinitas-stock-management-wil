// jest-expo sets up the React Native mocks, Expo module mocks and Babel (babel-preset-expo, same as Metro)
module.exports = {
  preset: 'jest-expo',
  // Swaps gesture handler's native module for its Jest mocks (the drawer navigator needs it)
  setupFiles: ['react-native-gesture-handler/jestSetup'],
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  // The first run on a new machine transforms every file with Babel, so typing-heavy screen tests can pass 5 s
  testTimeout: 15000,
}
