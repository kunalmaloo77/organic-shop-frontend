import { useCallback, useEffect, useState } from "react";
import instance from "../utils/axios";
import FormCheckout from "./FormCheckout";

const EMPTY = {
  firstName: "",
  lastName: "",
  address: "",
  addressOptional: "",
  pincode: "",
  city: "",
  state: "",
  phone: "",
};

const validate = (f) => {
  const errors = [];
  if (!f.firstName?.trim()) errors.push("First name is required");
  if (!f.lastName?.trim()) errors.push("Last name is required");
  if (!f.address?.trim()) errors.push("Street address is required");
  if (!/^\d{6}$/.test(f.pincode ?? "")) errors.push("PIN code must be 6 digits");
  if (!f.city || !f.state) errors.push("Enter a valid PIN code to fill city and state");
  if (!/^\d{10}$/.test(f.phone ?? "")) errors.push("Phone number must be 10 digits");
  return errors;
};

/**
 * Saved-address manager (add / edit / delete / set default).
 * With `selectable`, each address is a radio card and the chosen id is reported
 * through `onSelect(address | null)`.
 */
const AddressBook = ({ selectable = false, onSelect }) => {
  const [addresses, setAddresses] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(null); // null = closed, else form values
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  const apply = useCallback(
    (list, preferId) => {
      setAddresses(list);
      const chosen =
        list.find((a) => a._id === preferId) ?? list.find((a) => a.isDefault) ?? list[0];
      setSelectedId(chosen?._id ?? null);
      if (selectable) onSelect?.(chosen ?? null);
    },
    [selectable, onSelect]
  );

  useEffect(() => {
    instance
      .get("/addresses")
      .then(({ data }) => {
        apply(data.data ?? []);
        if (!data.data?.length) setForm({ ...EMPTY });
      })
      .catch(() => setErrors(["Could not load your addresses"]))
      .finally(() => setLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setErrors([]);
    setForm({ ...EMPTY });
  };

  const openEdit = (a) => {
    setEditingId(a._id);
    setErrors([]);
    const { _id, isDefault, email, ...rest } = a;
    setForm({ ...EMPTY, ...rest });
  };

  const handleSave = async () => {
    const problems = validate(form);
    if (problems.length) return setErrors(problems);
    setSaving(true);
    try {
      const { data } = editingId
        ? await instance.put(`/addresses/${editingId}`, form)
        : await instance.post("/addresses", form);
      const list = data.data;
      // select the one just saved (new address = last one added that isn't in old list)
      const known = new Set(addresses.map((a) => a._id));
      const added = list.find((a) => !known.has(a._id));
      apply(list, editingId ?? added?._id);
      setForm(null);
      setErrors([]);
    } catch (e) {
      setErrors([e.response?.data?.message ?? "Could not save address"]);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this address?")) return;
    try {
      const { data } = await instance.delete(`/addresses/${id}`);
      apply(data.data, id === selectedId ? null : selectedId);
    } catch {
      setErrors(["Could not remove address"]);
    }
  };

  const makeDefault = async (id) => {
    try {
      const { data } = await instance.put(`/addresses/${id}`, { isDefault: true });
      apply(data.data, selectedId);
    } catch {
      setErrors(["Could not update default address"]);
    }
  };

  const select = (a) => {
    setSelectedId(a._id);
    onSelect?.(a);
  };

  if (!loaded) return <p className="my-4 text-gray-500">Loading addresses…</p>;

  return (
    <div>
      {!form && errors.length > 0 && (
        <p className="mb-3 text-sm text-red-600">{errors[0]}</p>
      )}

      <div className="space-y-3" role={selectable ? "radiogroup" : undefined}>
        {addresses.map((a) => {
          const selected = selectable && a._id === selectedId;
          return (
            <div
              key={a._id}
              className={`flex gap-3 rounded-lg border-2 bg-white p-4 transition-colors duration-200 ${
                selected ? "border-secondary-nature" : "border-gray-200"
              }`}
            >
              {selectable && (
                <input
                  type="radio"
                  name="savedAddress"
                  id={`addr-${a._id}`}
                  checked={selected}
                  onChange={() => select(a)}
                  className="mt-1 accent-secondary-nature"
                />
              )}
              <label
                htmlFor={selectable ? `addr-${a._id}` : undefined}
                className={`flex-1 text-sm leading-6 ${selectable ? "cursor-pointer" : ""}`}
              >
                <span className="font-semibold">
                  {a.firstName} {a.lastName}
                </span>
                {a.isDefault && (
                  <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                    Default
                  </span>
                )}
                <br />
                {a.address}
                {a.addressOptional ? `, ${a.addressOptional}` : ""}
                <br />
                {a.city}, {a.state} {a.pincode}
                <br />
                Phone: {a.phone}
              </label>
              <div className="flex flex-col items-end gap-1 text-sm">
                <div className="flex gap-3">
                  <button type="button" onClick={() => openEdit(a)} className="text-secondary-nature hover:underline">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(a._id)} className="text-gray-500 hover:text-red-600">
                    Remove
                  </button>
                </div>
                {!a.isDefault && (
                  <button type="button" onClick={() => makeDefault(a._id)} className="text-gray-500 hover:text-secondary-nature">
                    Set as default
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {form ? (
        <div className="mt-4 rounded-lg border border-gray-200 bg-content-background py-2">
          <h3 className="mx-6 mt-3 font-semibold">
            {editingId ? "Edit address" : "Add a new address"}
          </h3>
          <FormCheckout formData={form} setFormData={setForm} />
          {errors.length > 0 && (
            <ul className="mx-6 mb-3 list-disc pl-5 text-sm text-red-600">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          <div className="mx-6 mb-4 flex gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-md bg-secondary-nature px-5 py-2 font-medium text-white transition-colors duration-200 hover:bg-nature-dark disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save address"}
            </button>
            {addresses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setForm(null);
                  setErrors([]);
                }}
                className="rounded-md bg-gray-100 px-5 py-2 font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-200"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openAdd}
          className="mt-3 w-full rounded-lg border-2 border-dashed border-gray-300 p-4 text-sm font-medium text-secondary-nature transition-colors duration-200 hover:border-secondary-nature"
        >
          + Add a new address
        </button>
      )}
    </div>
  );
};

export default AddressBook;
