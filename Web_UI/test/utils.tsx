import type { ReactElement, ReactNode } from 'react'
import { render, renderHook, type RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'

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
}

/** Wraps children in the same providers the app uses (React Query + router) (Testing Library. 2024). */
export function createWrapper({
  queryClient = createTestQueryClient(),
  initialEntries = ['/'],
}: ProviderOptions = {}) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
      </QueryClientProvider>
    )
  }
}

/** Like Testing Library's render, but inside the app's providers (Testing Library. 2025). */
export function renderWithProviders(
  ui: ReactElement,
  { queryClient = createTestQueryClient(), initialEntries, ...options }: ProviderOptions &
    Omit<RenderOptions, 'wrapper'> = {},
) {
  return {
    queryClient,
    ...render(ui, { wrapper: createWrapper({ queryClient, initialEntries }), ...options }),
  }
}

/** Like Testing Library's renderHook, but inside the app's providers (Testing Library. 2025). */
export function renderHookWithProviders<Result, Props>(
  hook: (props: Props) => Result,
  { queryClient = createTestQueryClient(), initialEntries }: ProviderOptions = {},
) {
  return {
    queryClient,
    ...renderHook(hook, { wrapper: createWrapper({ queryClient, initialEntries }) }),
  }
}
/*
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
Testing Library. 2023. Setup. [Online]. Available at: https://testing-library.com/docs/user-event/setup/ [Accessed 2 October 2026].
*/