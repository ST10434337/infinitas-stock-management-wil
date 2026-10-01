// NOTE: Not used anywhere yet and not tested. Components import from services/stockService directly.


import { useMemo } from 'react';
import {
  isBatchUsable,
  filterUsableBatches,
  calculateUsableStock,
  allocateStock,
}  from '../services/stockService';

export function useStockCalculator(batches = []) {
  return useMemo(() => {
    const usableBatches = filterUsableBatches(batches);
    const totalUsableStock = calculateUsableStock(batches);

    return {
      usableBatches,
      totalUsableStock,
      hasStock: totalUsableStock > 0,
    };
  }, [batches]);
}

export function useStockAllocation(batches = [], requestedQuantity = 0) {
  return useMemo(() => {
    return allocateStock(batches, requestedQuantity);
  }, [batches, requestedQuantity]);
}

export { isBatchUsable, filterUsableBatches, calculateUsableStock, allocateStock };
