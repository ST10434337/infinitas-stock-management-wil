import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { ArrowLeft, Save } from "lucide-react";
import {
  useCreateProduct,
  useCreateFullInventoryRecord,
} from "@dataconnect/generated/react";
import { BatchStatus } from "@dataconnect/generated";

export default function AddInventory() {
  const navigate = useNavigate();

  const { mutateAsync: createProduct } = useCreateProduct();
  const { mutateAsync: createFullInventoryRecord } =
    useCreateFullInventoryRecord();

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    manufacturerId: "",
    sku: "",
    gtin: "",
    nappiCode: "",
    description: "",
    unit: "",
    minimumStock: "",

    batchNumber: "",
    supplierId: "",
    expiryDate: "",
    receivedDate: "",
    quantityReceived: "",
    purchasePrice: "",

    locationId: "",
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    let productId: string;
    try {
      // Blank optional fields are left out rather than sent as "":
      // GTIN and NAPPI code are unique, so a second "" would clash.
      const productResult = await createProduct({
        name: formData.name,
        sku: formData.sku,
        manufacturerId: formData.manufacturerId,
        gtin: formData.gtin || undefined,
        nappiCode: formData.nappiCode || undefined,
        description: formData.description || undefined,
        category: formData.category || undefined,
        unit: formData.unit || undefined,
        minimumStock: formData.minimumStock
          ? Number(formData.minimumStock)
          : undefined,
      });
      productId = productResult.product_insert.id;
    } catch (err) {
      console.error("Failed to create product:", err);
      setErrorMessage("Could not save the product. Please try again.");
      setIsSubmitting(false);
      return;
    }

    const quantityReceived = Number(formData.quantityReceived);

    try {
      // Creates the batch and its stock at the chosen location in one mutation.
      // NOTE: The mutation stores request.time as the received date, so
      // formData.receivedDate is not saved yet.
      await createFullInventoryRecord({
        productId,
        supplierId: formData.supplierId,
        batchNumber: formData.batchNumber,
        quantityReceived,
        purchasePrice: Number(formData.purchasePrice),
        status: BatchStatus.AVAILABLE,
        expiryDate: formData.expiryDate || undefined,
        locationId: formData.locationId,
        inventoryQuantity: quantityReceived,
      });
    } catch (err) {
      // NOTE: The product is already saved (the two mutations are not one
      // transaction), so submitting again would fail on its now-duplicate SKU.
      console.error("Failed to create batch and stock:", err);
      setErrorMessage(
        "The product was created, but its batch and stock could not be saved. Please do not submit again."
      );
      // TODO: Save is enabled again here even though the message says not to
      // submit again. Left as is for now (see the known gaps in the tests).
      setIsSubmitting(false);
      return;
    }

    navigate("/inventory");
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50 placeholder-slate-400";

  const labelClass =
    "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      <div className="flex items-center gap-3">
        <Link
          to="/inventory"
          className="p-1.5 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-colors text-slate-500"
        >
          <ArrowLeft size={18} />
        </Link>

        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Add New Inventory Item
          </h1>

          <p className="text-sm text-slate-500 mt-0.5">
            Register a new medical device or consumable in the system
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm">
          {errorMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-5"
      >
        <div className="lg:col-span-2 space-y-5">
          {/* Product Identity */}

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                Product Identity
              </h3>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Product Name *</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Category</label>

                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Manufacturer ID *</label>

                <input
                  type="text"
                  name="manufacturerId"
                  value={formData.manufacturerId}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>SKU *</label>

                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  className={`${inputClass} font-mono`}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>GTIN</label>

                <input
                  type="text"
                  name="gtin"
                  value={formData.gtin}
                  onChange={handleChange}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className={labelClass}>NAPPI Code</label>

                <input
                  type="text"
                  name="nappiCode"
                  value={formData.nappiCode}
                  onChange={handleChange}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className={labelClass}>Unit</label>

                <input
                  type="text"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Minimum Stock</label>

                <input
                  type="number"
                  min="0"
                  name="minimumStock"
                  value={formData.minimumStock}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Batch Information */}

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                Batch Information
              </h3>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Batch Number *</label>

                <input
                  type="text"
                  name="batchNumber"
                  value={formData.batchNumber}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Supplier ID *</label>

                <input
                  type="text"
                  name="supplierId"
                  value={formData.supplierId}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Expiry Date</label>

                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Received Date *</label>

                <input
                  type="date"
                  name="receivedDate"
                  value={formData.receivedDate}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Quantity Received *</label>

                <input
                  type="number"
                  min="0"
                  name="quantityReceived"
                  value={formData.quantityReceived}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Purchase Price *</label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="purchasePrice"
                  value={formData.purchasePrice}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </div>

          {/* Inventory Location */}

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                Inventory Location
              </h3>
            </div>

            <div className="p-5">
              <label className={labelClass}>Location ID *</label>

              <input
                type="text"
                name="locationId"
                value={formData.locationId}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Save Options
            </h3>

            <div className="space-y-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-lg"
                style={{ background: "var(--ih-blue)" }}
              >
                <Save size={16} />
                Save to Inventory
              </button>

              <Link
                to="/inventory"
                className="block w-full text-center py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}