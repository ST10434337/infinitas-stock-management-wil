import '@testing-library/jest-dom/vitest' // (Testing Library. n.d)
import { vi } from 'vitest'

// Never initialise the real Firebase app in tests. vi.mock matches the resolved file,
// so this also covers relative imports like "../../firebase/firebase(.ts)".
// Override per test with vi.mock / vi.mocked when a test needs specific behaviour.
vi.mock('@/firebase/firebase', () => ({
  auth: { currentUser: null },
  dataConnect: {},
}))
// Testing Library. n.d. jest-dom. [Online]. Available at: https://github.com/testing-library/jest-dom/blob/main/README.md [Accessed 2 October 2026].