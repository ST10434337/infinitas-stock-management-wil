import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { ArrowLeft, Save } from "lucide-react";
import { useCreateProductWithInventory } from "@dataconnect/generated/react";
import { useInventoryLookups } from "../hooks/useInventoryLookups";

export default function AddInventory() {
  const navigate = useNavigate();
  // Saves the product, its batch and its stock in one Data Connect transaction
  const { mutateAsync: createProductWithInventory } =
    useCreateProductWithInventory();
  // Options for the manufacturer, supplier and location dropdowns
  const { manufacturers, suppliers, locations } = useInventoryLookups();

  // Every field is kept as text while editing and converted when the form is saved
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
    serialNumber: "",
    supplierId: "",
    expiryDate: "",
    receivedDate: "",
    quantityReceived: "",
    purchasePrice: "",

    locationId: "",
  });

  // True while a save is running, which disables Save and ignores repeat submits
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Shown in the banner above the form, null hides the banner
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Ignore a second submit while the first is still saving, e.g. a double click
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const quantityReceived = Number(formData.quantityReceived);
      const purchasePrice = Number(formData.purchasePrice);
      // A blank minimum stock is saved as null rather than 0
      const minimumStock = formData.minimumStock
        ? Number(formData.minimumStock)
        : null;

      // Backup for min="0" on the number inputs, which normally blocks negatives first
      if (quantityReceived < 0 || purchasePrice < 0 || (minimumStock ?? 0) < 0) {
        setErrorMessage("Inventory quantities and prices cannot be negative.");
        return;
      }

      // One transaction: the product, its batch and its stock are all saved, or none are
      // The database sets the received date to the save time and the batch status to AVAILABLE
      await createProductWithInventory({
        // Text is trimmed so a SKU with extra spaces can't be saved as a duplicate
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        manufacturerId: formData.manufacturerId.trim(),
        // Blank optional fields are sent as null, since a second "" GTIN or NAPPI code would clash
        gtin: formData.gtin.trim() || null,
        nappiCode: formData.nappiCode.trim() || null,
        description: formData.description.trim() || null,
        category: formData.category.trim() || null,
        unit: formData.unit.trim() || null,
        minimumStock,
        supplierId: formData.supplierId.trim(),
        batchNumber: formData.batchNumber.trim(),
        serialNumber: formData.serialNumber.trim() || null,
        quantityReceived,
        purchasePrice,
        expiryDate: formData.expiryDate || null,
        // All of the received stock is placed at this one location
        locationId: formData.locationId.trim(),
      });

      // Only reached once everything has been saved
      navigate("/inventory");
    } catch (error) {
      // Any failure (e.g. a duplicate SKU) saves nothing, so show a clean message and log the real error
      console.error("Failed to add inventory:", error);
      setErrorMessage("Failed to save item. Please try again.");
    } finally {
      // Re-enable Save after a failure so the user can fix the form and try again
      setIsSubmitting(false);
    }

    // navigate("/inventory");
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    // Updates the field whose key matches the input's name attribute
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
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="font-bold text-red-500 hover:text-red-700"
            aria-label="Dismiss error"
          >
            x
          </button>
        </div>
      )}

      {/* Inputs marked * are required, so the browser blocks the submit until they are filled */}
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
                <label className={labelClass}>Manufacturer *</label>

                <select
                  name="manufacturerId"
                  value={formData.manufacturerId}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select a manufacturer</option>
                  {manufacturers.data?.map((manufacturer) => (
                    <option key={manufacturer.id} value={manufacturer.id}>
                      {manufacturer.name}
                      {manufacturer.country ? ` (${manufacturer.country})` : ""}
                    </option>
                  ))}
                </select>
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
                <label htmlFor="serialNumber" className={labelClass}>Serial Number</label>
                <input
                  id="serialNumber"
                  type="text"
                  name="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleChange}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className={labelClass}>Supplier *</label>

                <select
                  name="supplierId"
                  value={formData.supplierId}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select a supplier</option>
                  {suppliers.data?.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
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
              <label className={labelClass}>Inventory Location *</label>

              <select
                name="locationId"
                value={formData.locationId}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select a location</option>
                {locations.data?.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Save Options
            </h3>

            <div className="space-y-3">
              {/* Disabled while saving so a double click only saves once */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-lg"
                style={{ background: "var(--ih-blue)" }}
              >
                <Save size={16} />
                {isSubmitting ? "Saving..." : "Save to Inventory"}
              </button>

              {/* A link rather than a button, so Cancel can never submit the form */}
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
