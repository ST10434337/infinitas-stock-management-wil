import type { ReactElement, ReactNode } from 'react'
import { render, renderHook, type RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { CurrentUserContext, type CurrentUser } from '../src/app/access'

// A fresh client per test so cached queries never leak between tests.
// retry: false makes failing queries fail straight away instead of retrying 3 times.
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  })
}

interface ProviderOptions {
  queryClient?: QueryClient
  /** Starting URL(s) for the in-memory router, e.g. ['/products/123']. */
  initialEntries?: string[]
  /** The signed-in user's role, as ProtectedRoute provides it; Admin unless a test says otherwise, null for nobody. */
  role?: string | null
}

// The checked profile ProtectedRoute would provide for the given role
function testUser(role: string): CurrentUser {
  return {
    id: 'test-user',
    firstName: 'Test',
    lastName: 'User',
    username: null,
    email: 'test.user@ihms.test',
    role: role as CurrentUser['role'],
    active: true,
    createdAt: '2026-10-01T08:00:00Z',
    updatedAt: '2026-10-01T08:00:00Z',
  }
}

/** Wraps children in the same providers the app uses (React Query + router + signed-in user) (Testing Library. 2024). */
export function createWrapper({
  queryClient = createTestQueryClient(),
  initialEntries = ['/'],
  role = 'ADMIN',
}: ProviderOptions = {}) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <CurrentUserContext.Provider value={role ? testUser(role) : null}>
          <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
        </CurrentUserContext.Provider>
      </QueryClientProvider>
    )
  }
}

/** Like Testing Library's render, but inside the app's providers (Testing Library. 2025). */
export function renderWithProviders(
  ui: ReactElement,
  { queryClient = createTestQueryClient(), initialEntries, role, ...options }: ProviderOptions &
    Omit<RenderOptions, 'wrapper'> = {},
) {
  return {
    queryClient,
    ...render(ui, { wrapper: createWrapper({ queryClient, initialEntries, role }), ...options }),
  }
}

/** Like Testing Library's renderHook, but inside the app's providers (Testing Library. 2025). */
export function renderHookWithProviders<Result, Props>(
  hook: (props: Props) => Result,
  { queryClient = createTestQueryClient(), initialEntries, role }: ProviderOptions = {},
) {
  return {
    queryClient,
    ...renderHook(hook, { wrapper: createWrapper({ queryClient, initialEntries, role }) }),
  }
}
/*
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
Testing Library. 2023. Setup. [Online]. Available at: https://testing-library.com/docs/user-event/setup/ [Accessed 2 October 2026].
*/