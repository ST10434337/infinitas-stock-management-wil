import { render, renderHook } from '@testing-library/react-native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { RoleContext } from '../src/access'

// A fresh client per test so cached queries never leak between tests (no retries, so failures show at once)
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  })
}

// Wraps children in the same providers App.js uses, apart from the navigator, signed in as an admin unless a test gives another role
export function createWrapper({ queryClient = createTestQueryClient(), role = 'ADMIN' } = {}) {
  return function Wrapper({ children }) {
    return (
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <RoleContext.Provider value={role}>{children}</RoleContext.Provider>
        </QueryClientProvider>
      </SafeAreaProvider>
    )
  }
}

// Like Testing Library's render, but inside the app's providers
export function renderWithProviders(ui, { queryClient = createTestQueryClient(), role, ...options } = {}) {
  return {
    queryClient,
    ...render(ui, { wrapper: createWrapper({ queryClient, role }), ...options }),
  }
}

// Like Testing Library's renderHook, but inside the app's providers
export function renderHookWithProviders(hook, { queryClient = createTestQueryClient(), role, ...options } = {}) {
  return {
    queryClient,
    ...renderHook(hook, { wrapper: createWrapper({ queryClient, role }), ...options }),
  }
}

// Screens get navigation as a prop, so pass this in and assert on navigate / goBack
export function createNavigation() {
  return {
    navigate: jest.fn(),
    goBack: jest.fn(),
  }
}
