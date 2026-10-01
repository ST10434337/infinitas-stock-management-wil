export function cleanCode(code){
    if(!code) return '';
    return String(code).trim();
}

export function validateDuplicateProduct(newProduct, existingProducts =[]){
    const errors = {};
    if(!newProduct){
        return {isValid: true, errors};
    }

    const cleanGtin = cleanCode(newProduct.gtin);
    const cleanSku = cleanCode(newProduct.sku);
    const cleanNappi = cleanCode(newProduct.nappiCode);
    const currentId = newProduct.id;

    for (const product of existingProducts){
        if(currentId && product.id === currentId){
            continue;
        }

        if(cleanGtin && cleanCode( product.gtin) === cleanGtin){
            errors.gtin = `A product with GTIN '${cleanGtin}' already exists (${product.name || 'Product'}).`;
        }

        if(cleanSku && cleanCode( product.sku) === cleanSku){
            errors.sku = `A product with SKU '${cleanSku}' already exists (${product.name || 'Product'}).`;
        }

        if(cleanNappi && cleanCode( product.nappiCode) === cleanNappi){
            errors.nappiCode = `A product with Nappi Code '${cleanNappi}' already exists (${product.name || 'Product'}).`;
        }
    }

    return {
        isValid: Object.keys(errors).length ===0,
        errors,
    };
}

export function findProductByCode(products = [], searchCode){
    const cleaned = cleanCode(searchCode);
    if(!cleaned) return null;

    return products.find(p =>
        cleanCode(p.gtin) === cleaned ||
        cleanCode(p.sku) === cleaned ||
        cleanCode(p.nappiCode) === cleaned 
    ) || null;
}