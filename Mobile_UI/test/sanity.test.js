import { useState } from 'react'
import { Pressable, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { render, screen, userEvent } from '@testing-library/react-native'
import { renderWithProviders } from './utils'

function Counter() {
  const [n, setN] = useState(0)
  return (
    <Pressable accessibilityRole="button" onPress={() => setN(n + 1)}>
      <Ionicons name="add" size={16} />
      <Text>Clicked {n}</Text>
    </Pressable>
  )
}

function Greeting() {
  const insets = useSafeAreaInsets()
  const { data } = useQuery({ queryKey: ['greeting'], queryFn: async () => 'Hello' })
  return <Text>{data ?? 'Loading'} (top inset {insets.top})</Text>
}

describe('Mobile_UI test setup', () => {
  it('renders and handles presses', async () => {
    const user = userEvent.setup()
    render(<Counter />)
    await user.press(screen.getByRole('button'))
    expect(screen.getByText('Clicked 1')).toBeOnTheScreen()
  })

  it('renders inside the app providers', async () => {
    renderWithProviders(<Greeting />)
    expect(await screen.findByText('Hello (top inset 0)')).toBeOnTheScreen()
  })
})
