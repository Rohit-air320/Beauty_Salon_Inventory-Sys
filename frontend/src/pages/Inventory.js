import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import { SkeletonLine } from "../components/Skeleton";
import { useToast } from "../components/Toast";
import {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from "../api/inventory";

const emptyForm = { name: "", quantity: "", price: "", lowStockThreshold: "5" };

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await getInventory();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      lowStockThreshold: item.lowStockThreshold,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      name: form.name,
      quantity: parseInt(form.quantity, 10),
      price: parseFloat(form.price || 0),
      lowStockThreshold: parseInt(form.lowStockThreshold || 5, 10),
    };
    try {
      if (editingId) {
        await updateInventoryItem(editingId, payload);
        showToast("Item updated");
      } else {
        await createInventoryItem(payload);
        showToast("Item added");
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      setError("Could not save item. Check the fields and try again.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this inventory item?")) return;
    await deleteInventoryItem(id);
    showToast("Item deleted");
    loadItems();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-serif font-semibold text-ink">Inventory</h1>
        <Button onClick={openCreateModal}>Add Item</Button>
      </div>

      {loading ? (
        <Card>
          <div className="flex flex-col gap-4">
            <SkeletonLine className="h-4 w-full" />
            <SkeletonLine className="h-4 w-full" />
            <SkeletonLine className="h-4 w-full" />
          </div>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No inventory items yet"
          description="Track your salon's stock and get low-stock alerts automatically."
          action={<Button onClick={openCreateModal}>Add Item</Button>}
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-faint border-b border-line">
                <th className="py-3 px-5 font-medium">Name</th>
                <th className="py-3 px-5 font-medium">Quantity</th>
                <th className="py-3 px-5 font-medium">Price</th>
                <th className="py-3 px-5 font-medium">Threshold</th>
                <th className="py-3 px-5"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isLow = item.quantity <= item.lowStockThreshold;
                return (
                  <tr key={item.id} className="border-b border-line last:border-0 hover:bg-surface/60">
                    <td className="py-3 px-5 font-medium text-ink">{item.name}</td>
                    <td className={`py-3 px-5 ${isLow ? "text-danger font-medium" : "text-ink-soft"}`}>
                      {item.quantity} {isLow && "· Low"}
                    </td>
                    <td className="py-3 px-5 text-ink-soft">₹{Number(item.price).toFixed(2)}</td>
                    <td className="py-3 px-5 text-ink-faint">{item.lowStockThreshold}</td>
                    <td className="py-3 px-5 text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="secondary" size="sm" onClick={() => openEditModal(item)}>
                          Edit
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(item.id)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit Item" : "Add Item"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Quantity"
            type="number"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            required
          />
          <Input
            label="Price (₹)"
            type="number"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
          <Input
            label="Low Stock Threshold"
            type="number"
            value={form.lowStockThreshold}
            onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" className="w-full">
            {editingId ? "Save Changes" : "Add Item"}
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default Inventory;
