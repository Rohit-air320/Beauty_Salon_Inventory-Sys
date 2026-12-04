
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

const emptyForm = {
  name: "",
  quantity: "",
  price: "",
  lowStockThreshold: "5",
};

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const { showToast } = useToast();

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await getInventory();
      setItems(data);
    } catch (err) {
      showToast("Could not load inventory");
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
      name: form.name.trim(),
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
      await loadItems();
    } catch (err) {
      setError("Could not save item. Check the fields and try again.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this inventory item?")) return;

    try {
      await deleteInventoryItem(id);
      showToast("Item deleted");
      await loadItems();
    } catch (err) {
      showToast("Could not delete item");
    }
  };

  // Summary calculations
  const totalItems = items.length;

  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const lowStockCount = items.filter(
    (item) => Number(item.quantity) <= Number(item.lowStockThreshold)
  ).length;

  const inventoryValue = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.price || 0),
    0
  );

  // Filter and search
  const filteredItems = items
    .filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const isLow =
        Number(item.quantity) <= Number(item.lowStockThreshold);

      const matchesFilter =
        filter === "all" ||
        (filter === "low" && isLow) ||
        (filter === "stock" && !isLow);

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "quantity") {
        return Number(b.quantity) - Number(a.quantity);
      }
      if (sortBy === "price") {
        return Number(b.price) - Number(a.price);
      }
      return 0;
    });

  const tabs = [
    { id: "all", label: "All Products", count: totalItems },
    { id: "stock", label: "In Stock", count: totalItems - lowStockCount },
    { id: "low", label: "Low Stock", count: lowStockCount },
  ];

  const stats = [
    {
      title: "Total Products",
      value: totalItems,
      subtitle: "Products in inventory",
      icon: "▦",
      action: () => setFilter("all"),
      active: filter === "all",
    },
    {
      title: "Total Quantity",
      value: totalQuantity,
      subtitle: "Units available",
      icon: "□",
      action: () => {
        setFilter("all");
        setSortBy("quantity");
      },
      active: sortBy === "quantity",
    },
    {
      title: "Low Stock",
      value: lowStockCount,
      subtitle: "Items need attention",
      icon: "!",
      action: () => setFilter("low"),
      active: filter === "low",
    },
    {
      title: "Inventory Value",
      value: `₹${inventoryValue.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })}`,
      subtitle: "Current stock value",
      icon: "₹",
      action: () => {
        setFilter("all");
        setSortBy("price");
      },
      active: sortBy === "price",
    },
  ];

  return (
    <Layout>
      <div className="space-y-7">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm text-ink-faint mb-1">
              Manage your salon products
            </p>
            <h1 className="text-2xl font-serif font-semibold text-ink">
              Inventory
            </h1>
          </div>

          <Button onClick={openCreateModal}>
            <span className="text-lg leading-none">+</span>
            Add Item
          </Button>
        </div>

        {/* Interactive Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <button
              key={stat.title}
              type="button"
              onClick={stat.action}
              className="text-left w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-300"
            >
              <Card
                className={`p-5 h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
                  stat.active
                    ? "border-violet-400 bg-violet-50/50"
                    : "hover:border-violet-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-ink-faint">
                      {stat.title}
                    </p>
                    <h2 className="text-2xl font-semibold text-ink mt-2 break-words">
                      {stat.value}
                    </h2>
                    <p className="text-xs text-ink-faint mt-2">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-violet-100 text-violet-700 text-lg font-semibold">
                    {stat.icon}
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>

        {/* Inventory Table / Mobile Cards */}
        <Card className="p-0 overflow-hidden">

          {/* Section Heading and Search */}
          <div className="p-5 border-b border-line">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="font-semibold text-ink text-lg">
                  All Products
                </h2>
                <p className="text-sm text-ink-faint mt-1">
                  Search, filter and manage your stock
                </p>
              </div>

              <div className="w-full sm:w-64">
                <input
                  type="search"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-line bg-white text-ink outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition"
                />
              </div>
            </div>

            {/* Filter Tabs and Sorting */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-5">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      filter === tab.id
                        ? "bg-violet-600 text-white shadow-sm"
                        : "bg-violet-50 text-violet-700 hover:bg-violet-100"
                    }`}
                  >
                    {tab.label}
                    <span className="ml-2 opacity-75">
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto px-3 py-2.5 rounded-lg border border-line text-sm text-ink bg-white outline-none focus:ring-2 focus:ring-violet-200"
                aria-label="Sort inventory"
              >
                <option value="name">Sort: Name</option>
                <option value="quantity">Sort: Quantity</option>
                <option value="price">Sort: Price</option>
              </select>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="p-5 flex flex-col gap-5">
              <SkeletonLine className="h-5 w-full" />
              <SkeletonLine className="h-5 w-full" />
              <SkeletonLine className="h-5 w-full" />
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No inventory items yet"
                description="Track your salon's stock and get low-stock alerts automatically."
                action={
                  <Button onClick={openCreateModal}>
                    Add Item
                  </Button>
                }
              />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-12 text-center px-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-violet-50 text-violet-600 flex items-center justify-center text-xl">
                ?
              </div>
              <p className="text-ink font-medium mt-3">
                No products found
              </p>
              <p className="text-sm text-ink-faint mt-1">
                Try another search or filter.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="text-sm font-medium text-violet-700 hover:text-violet-900 mt-3"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-ink-faint bg-violet-50/50 border-b border-line">
                      <th className="py-4 px-6 font-medium">Product Name</th>
                      <th className="py-4 px-6 font-medium">Quantity</th>
                      <th className="py-4 px-6 font-medium">Price</th>
                      <th className="py-4 px-6 font-medium">Threshold</th>
                      <th className="py-4 px-6 font-medium">Status</th>
                      <th className="py-4 px-6 text-right font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredItems.map((item) => {
                      const isLow =
                        Number(item.quantity) <=
                        Number(item.lowStockThreshold);

                      return (
                        <tr
                          key={item.id}
                          className="border-b border-line last:border-0 hover:bg-violet-50/40 transition-colors"
                        >
                          <td className="py-4 px-6 font-medium text-ink">
                            {item.name}
                          </td>
                          <td className="py-4 px-6 text-ink-soft">
                            {item.quantity}
                          </td>
                          <td className="py-4 px-6 text-ink-soft">
                            ₹{Number(item.price).toFixed(2)}
                          </td>
                          <td className="py-4 px-6 text-ink-faint">
                            {item.lowStockThreshold}
                          </td>
                          <td className="py-4 px-6">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                                isLow
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-violet-50 text-violet-700"
                              }`}
                            >
                              {isLow ? "Low Stock" : "In Stock"}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => openEditModal(item)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(item.id)}
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-line">
                {filteredItems.map((item) => {
                  const isLow =
                    Number(item.quantity) <=
                    Number(item.lowStockThreshold);

                  return (
                    <div key={item.id} className="p-4 space-y-4 hover:bg-violet-50/30 transition-colors">
                      <div className="flex justify-between items-start gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-ink break-words">
                            {item.name}
                          </h3>
                          <p className="text-xs text-ink-faint mt-1">
                            Product #{item.id}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium ${
                            isLow
                              ? "bg-amber-50 text-amber-700"
                              : "bg-violet-50 text-violet-700"
                          }`}
                        >
                          {isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-violet-50/70 rounded-lg p-3">
                          <p className="text-xs text-ink-faint">Quantity</p>
                          <p className="font-semibold text-ink mt-1">
                            {item.quantity}
                          </p>
                        </div>
                        <div className="bg-violet-50/70 rounded-lg p-3">
                          <p className="text-xs text-ink-faint">Price</p>
                          <p className="font-semibold text-ink mt-1 break-words">
                            ₹{Number(item.price).toFixed(2)}
                          </p>
                        </div>
                        <div className="bg-violet-50/70 rounded-lg p-3">
                          <p className="text-xs text-ink-faint">Threshold</p>
                          <p className="font-semibold text-ink mt-1">
                            {item.lowStockThreshold}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="flex-1"
                          onClick={() => openEditModal(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {!loading && items.length > 0 && (
            <div className="px-5 py-4 border-t border-line bg-violet-50/30">
              <p className="text-xs text-ink-faint">
                Showing {filteredItems.length} of {items.length} products
              </p>
            </div>
          )}
        </Card>

        {/* Add / Edit Modal */}
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingId ? "Edit Item" : "Add New Item"}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Product Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              required
            />

            <Input
              label="Quantity"
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) =>
                setForm({ ...form, quantity: e.target.value })
              }
              required
            />

            <Input
              label="Price (₹)"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
            />

            <Input
              label="Low Stock Threshold"
              type="number"
              min="0"
              value={form.lowStockThreshold}
              onChange={(e) =>
                setForm({ ...form, lowStockThreshold: e.target.value })
              }
            />

            {error && (
              <p className="text-sm text-danger">{error}</p>
            )}

            <Button type="submit" className="w-full">
              {editingId ? "Save Changes" : "Add Item"}
            </Button>
          </form>
        </Modal>
      </div>
    </Layout>
  );
};

export default Inventory;
