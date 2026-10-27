import { describe, it, expect, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import { Routes, Route } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import InventoryDetails from './InventoryDetails'

const state = vi.hoisted(() => ({ serialNumber: ' TEST-SN-001 ' as string | null }))
vi.mock('@dataconnect/generated/react', () => ({
  useListProducts: () => ({ data: { products: [{
    id: 'product', name: 'Test Dressing', sku: 'TEST-001', unit: 'item', minimumStock: 0,
    manufacturer: { name: 'Test Manufacturer' },
    productBatches: [{
      id: 'batch', batchNumber: 'B-001', serialNumber: state.serialNumber,
      status: 'AVAILABLE', purchasePrice: 100, inventory: [],
    }],
  }] }, isLoading: false, error: null }),
}))

describe('Inventory Details serial number', () => {
  it.each([' TEST-SN-001 ', null, '', '   '])('shows the saved serial or a missing-value fallback for %s', (value) => {
    state.serialNumber = value
    renderWithProviders(<Routes>
      <Route path="/inventory/:id" element={<InventoryDetails />} />
    </Routes>, { initialEntries: ['/inventory/product'] })
    const field = screen.getByText('Serial Number').parentElement!
    expect(within(field).getByText(value?.trim() || 'Not recorded')).toBeInTheDocument()
  })
})
