// NOTE: Not used anywhere yet and not tested. Known bug: the exported functions have the same
// names as the imported generated hooks (SyntaxError on import), and each one calls itself.
// Rename the imports (e.g. `useGetProductBySku as useGeneratedGetProductBySku`) before using.


import {
    useGetProductByGtin,
    useGetProductBySku,
    useGetProductByNappi,
    useGetProductByBarcode,
} from '../dataconnect-generated/react';
import {cleanCode, findProductByCode} from  '@dataconnect/generated/react';

export function useGetProductBySku(sku, options){
    const cleaned = cleanCode(sku);
    return useGetProductBySku(
        cleaned? {sku:cleaned}: undefined,
        options
    );
}

export function useGetProductByNappi(nappiCode, options){
    const cleaned = cleanCode(nappiCode);
    return useGetProductByNappi(
        cleaned ? {nappiCode: cleaned}: undefined,
        options
    );
}

export function useGetProductByBarcode(barcode, options){
    const cleaned = cleanCode(barcode);
    return useGetProductByBarcode(
        cleaned ? {barcode:cleaned}: undefined,
        options
    );
}

export function useGetProductByGtin(gtin, options){
    const cleaned = cleanCode(gtin);
    return useGetProductByGtin(
        cleaned ? {gtin:cleaned}: undefined,
        options
    );
}

export {findProductByCode};