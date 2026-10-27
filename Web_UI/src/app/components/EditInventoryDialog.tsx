import { useState } from "react";
import { BatchStatus, type ListProductsData } from "@dataconnect/generated";
import { useUpdateInventoryItem, useUpdateInventoryProduct } from "@dataconnect/generated/react";
import { useInventoryLookups } from "../hooks/useInventoryLookups";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

type Product = ListProductsData["products"][number];
type Batch = Product["productBatches"][number];
type Props = { product: Product; onClose: () => void; onSaved: () => Promise<void> };
const text = (value: string | number | null | undefined) => value == null ? "" : String(value);
const optionalText = (value: string) => value.trim() || null;
const optionalNumber = (value: string) => value.trim() ? Number(value) : null;

function batchValues(batch?: Batch, stockIndex = 0) {
  const stock = batch?.inventory[stockIndex];
  return {
    batchNumber: batch?.batchNumber ?? "", lotNumber: batch?.lotNumber ?? "", serialNumber: batch?.serialNumber ?? "",
    supplierId: batch?.supplier.id ?? "", status: batch?.status ?? BatchStatus.AVAILABLE,
    manufactureDate: batch?.manufactureDate ?? "", expiryDate: batch?.expiryDate ?? "", receivedDate: batch?.receivedDate ?? "",
    quantityReceived: text(batch?.quantityReceived), purchasePrice: text(batch?.purchasePrice),
    batchLandedCost: text(batch?.landedCost),
    locationId: stock?.location.id ?? "", quantity: text(stock?.quantity ?? 0),
  };
}

export default function EditInventoryDialog({ product: initialProduct, onClose, onSaved }: Props) {
  const [product] = useState(initialProduct);
  const [batchId, setBatchId] = useState(product.productBatches[0]?.id ?? "");
  const [stockIndex, setStockIndex] = useState(0);
  const batch = product.productBatches.find(item => item.id === batchId);
  const [form, setForm] = useState(() => ({
    name: product.name, sku: product.sku, manufacturerId: product.manufacturer.id,
    gtin: product.gtin ?? "", nappiCode: product.nappiCode ?? "", manufacturerReference: product.manufacturerReference ?? "",
    category: product.category ?? "", unit: product.unit ?? "", description: product.description ?? "",
    minimumStock: text(product.minimumStock), productLandedCost: text(product.landedCost),
    active: product.active,
    ...batchValues(batch),
  }));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { manufacturers, suppliers, locations } = useInventoryLookups();
  const { mutateAsync: updateItem } = useUpdateInventoryItem();
  const { mutateAsync: updateProduct } = useUpdateInventoryProduct();
  const inputClass = "w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 disabled:opacity-60";
  const set = (key: keyof typeof form, value: string | boolean) => { setForm(prev => ({ ...prev, [key]: value })); setDirty(true); };

  const input = (key: keyof typeof form, label: string, type = "text", required = false) => (
    <div key={key}>
      <label htmlFor={`edit-stock-${key}`} className="block text-xs font-semibold text-slate-500 mb-1">{label}{required ? " *" : ""}</label>
      <input id={`edit-stock-${key}`} type={type} value={String(form[key])} onChange={e => set(key, e.target.value)}
        required={required} min={type === "number" ? 0 : undefined} step={type === "number" ? (["minimumStock", "quantityReceived", "quantity"].includes(key) ? 1 : "0.01") : undefined} className={inputClass} />
    </div>
  );
  const select = (key: "manufacturerId" | "supplierId" | "locationId", label: string, options: { id: string; name: string }[]) => (
    <div key={key}>
      <label htmlFor={`edit-stock-${key}`} className="block text-xs font-semibold text-slate-500 mb-1">{label} *</label>
      <select id={`edit-stock-${key}`} value={form[key]} onChange={e => set(key, e.target.value)} required className={inputClass}>
        <option value="">Select {label.toLowerCase()}</option>
        {options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
      </select>
    </div>
  );

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setError("");
    if (!form.name.trim() || !form.sku.trim() || !form.manufacturerId || (batch && (!form.batchNumber.trim() || !form.supplierId || !form.receivedDate || !form.locationId))) {
      setError("Please fill in all required fields. Product name, SKU and batch number cannot contain only spaces.");
      return;
    }
    const numeric = [form.minimumStock, form.productLandedCost, ...(batch ? [form.quantityReceived, form.purchasePrice, form.batchLandedCost, form.quantity] : [])];
    if (numeric.some(value => value.trim() && (!Number.isFinite(Number(value)) || Number(value) < 0)) ||
        [form.minimumStock, ...(batch ? [form.quantityReceived, form.quantity] : [])].some(value => value.trim() && !Number.isInteger(Number(value)))) {
      setError("Quantities must be whole numbers, and quantities and costs cannot be negative.");
      return;
    }
    if (batch && form.manufactureDate && form.expiryDate && form.manufactureDate > form.expiryDate) {
      setError("Manufacture date cannot be after expiry date.");
      return;
    }
    const values = {
      productId: product.id, name: form.name.trim(), sku: form.sku.trim(), manufacturerId: form.manufacturerId,
      gtin: optionalText(form.gtin), nappiCode: optionalText(form.nappiCode), manufacturerReference: optionalText(form.manufacturerReference),
      category: optionalText(form.category), unit: optionalText(form.unit), description: optionalText(form.description),
      minimumStock: optionalNumber(form.minimumStock), productLandedCost: optionalNumber(form.productLandedCost), active: form.active,
    };
    setSaving(true);
    try {
      const result = batch ? await updateItem({
        ...values, batchId: batch.id, batchNumber: form.batchNumber.trim(), supplierId: form.supplierId,
        serialNumber: optionalText(form.serialNumber), lotNumber: optionalText(form.lotNumber), status: form.status,
        manufactureDate: form.manufactureDate || null, expiryDate: form.expiryDate || null, receivedDate: form.receivedDate,
        quantityReceived: Number(form.quantityReceived), purchasePrice: Number(form.purchasePrice), batchLandedCost: optionalNumber(form.batchLandedCost),
        originalLocationId: batch.inventory[stockIndex]?.location.id ?? null, expectedQuantity: batch.inventory[stockIndex]?.quantity ?? 0,
        locationId: form.locationId, quantity: Number(form.quantity),
      }) : await updateProduct(values);
      if (!result.product_update) throw new Error("Product no longer exists.");
    } catch (err) {
      console.error("Failed to edit inventory:", err);
      setError("Could not save inventory. Check that SKU, GTIN, NAPPI code and serial are unique. If stock has changed, close the form and reload before trying again.");
      setSaving(false);
      return;
    }
    onClose();
    await onSaved();
  }

  return <Dialog open onOpenChange={open => { if (!open && !saving) onClose(); }}>
    <DialogContent className="bg-white sm:max-w-3xl max-h-[90vh] overflow-y-auto">
      <DialogTitle>Edit Inventory</DialogTitle>
      <DialogDescription>Update product details and the selected batch and stock location. Fields marked * are required.</DialogDescription>
      <form onSubmit={save} className="space-y-5">
        <fieldset disabled={saving} className="space-y-5">
          {product.productBatches.length > 1 && <div>
            <label htmlFor="edit-batch-choice" className="block text-xs font-semibold text-slate-500 mb-1">Batch to edit</label>
            <select id="edit-batch-choice" value={batchId} disabled={dirty} className={inputClass} onChange={e => {
              const selected = product.productBatches.find(item => item.id === e.target.value);
              setBatchId(e.target.value); setStockIndex(0); setForm(prev => ({ ...prev, ...batchValues(selected) })); setError("");
            }}>{product.productBatches.map(item => <option key={item.id} value={item.id}>{item.batchNumber}</option>)}</select>
          </div>}
          {batch && batch.inventory.length > 1 && <div>
            <label htmlFor="edit-location-choice" className="block text-xs font-semibold text-slate-500 mb-1">Stock location to edit</label>
            <select id="edit-location-choice" value={stockIndex} disabled={dirty} className={inputClass} onChange={e => {
              const index = Number(e.target.value); setStockIndex(index);
              setForm(prev => ({ ...prev, locationId: batch.inventory[index].location.id, quantity: text(batch.inventory[index].quantity) }));
            }}>{batch.inventory.map((stock, index) => <option key={stock.location.id} value={index}>{stock.location.name}</option>)}</select>
          </div>}
          {(product.productBatches.length > 1 || (batch?.inventory.length ?? 0) > 1) && <p className="text-xs text-slate-500">Save or cancel changes before choosing another batch or stock location.</p>}
          <h3 className="font-semibold text-sm text-slate-900">Product details</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {input("name", "Product Name", "text", true)}
            {input("sku", "SKU", "text", true)}
            {select("manufacturerId", "Manufacturer", manufacturers.data ?? [])}
            {input("category", "Category")}{input("gtin", "GTIN")}{input("nappiCode", "NAPPI Code")}
            {input("manufacturerReference", "Manufacturer Reference")}{input("unit", "Unit")}
            {input("minimumStock", "Minimum Stock", "number")}{input("productLandedCost", "Product Landed Cost", "number")}
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e => set("active", e.target.checked)} />Active product</label>
            <div className="sm:col-span-2"><label htmlFor="edit-stock-description" className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
              <textarea id="edit-stock-description" value={form.description} onChange={e => set("description", e.target.value)} className={inputClass} /></div>
          </div>
          {batch && <>
            <h3 className="font-semibold text-sm text-slate-900">Batch details</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {input("batchNumber", "Batch Number", "text", true)}{select("supplierId", "Supplier", suppliers.data ?? [])}
              {input("serialNumber", "Serial Number")}{input("lotNumber", "Lot Number")}
              <div><label htmlFor="edit-stock-status" className="block text-xs font-semibold text-slate-500 mb-1">Batch Status *</label>
                <select id="edit-stock-status" value={form.status} onChange={e => set("status", e.target.value)} required className={inputClass}>
                  {Object.values(BatchStatus).map(status => <option key={status} value={status}>{status}</option>)}
                </select></div>
              {input("manufactureDate", "Manufacture Date", "date")}{input("expiryDate", "Expiry Date", "date")}
              {input("receivedDate", "Received Date", "date", true)}{input("quantityReceived", "Quantity Received", "number", true)}
              {input("purchasePrice", "Purchase Price", "number", true)}{input("batchLandedCost", "Batch Landed Cost", "number")}
              {select("locationId", "Inventory Location", (locations.data ?? []).filter(location => !batch.inventory.some((stock, index) => index !== stockIndex && stock.location.id === location.id)))}
              {input("quantity", "Current Stock Quantity", "number", true)}
            </div>
          </>}
        </fieldset>
        {error && <p role="alert" className="rounded-lg p-3 bg-red-50 text-red-700 text-sm">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" disabled={saving} onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg text-sm bg-blue-700 text-white disabled:opacity-50">{saving ? "Saving..." : "Save Changes"}</button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}
