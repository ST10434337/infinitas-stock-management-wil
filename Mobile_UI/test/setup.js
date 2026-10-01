// Never initialise the real Firebase app in tests, override per test with jest.mock when needed
jest.mock('../src/firebase/firebase', () => ({
  app: {},
  auth: { currentUser: null },
  dataConnect: {},
}))

// No native safe area in Jest, so use the library's mock (zero insets, 320 x 640 frame)
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default)

// The drawer navigator loads Reanimated 4, which needs native worklets, so use the libraries' own Jest mocks
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))
