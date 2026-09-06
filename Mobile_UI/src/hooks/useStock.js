import {useMemo} from 'react';
import {
    isBatchUsable,
    filterUsableBatches,
    calculateUsableStock,
    allocateStock,
} from '..services/stockService';

export function useStockCalculator(batches =[]){
    return useMemo (()=>{
        const usableBatches = filterUsableBatches(batches);
        const totalUsebleStock = calculateUsableStock(batches);

        return {
            usableBatches,
            totalUsebleStock,
            hasStock: totalUsebleStock >0,
        };
    }, [batches]);
}

export function useStockAllocation(batches = [], requestedQuantity =0){
    return useMemo (() => {
        return allocateStock(batches, requestedQuantity);  
    }, [batches, requestedQuantity]);
}
export {isBatchUsable, filterUsableBatches,calculateUsableStock,allocateStock};
