
import React, { useEffect, useMemo, useState } from "react";
import React, { useState, useEffect, useCallback } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/Skeleton";
import { useToast } from "../components/Toast";

import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../api/services";

const emptyForm = {
  name: "",
  price: "",
  description: "",
};

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [selectedStat, setSelectedStat] = useState("all");

  const { showToast } = useToast();

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getServices();
      setServices(data);
    } catch (err) {
      showToast("Could not load services");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingId(service.id);
    setForm({
      name: service.name,
      price: service.price,
      description: service.description || "",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      name: form.name.trim(),
      price: parseFloat(form.price),
      description: form.description.trim(),
    };

    try {
      if (editingId) {
        await updateService(editingId, payload);
        showToast("Service updated");
      } else {
        await createService(payload);
        showToast("Service added");
      }

      setModalOpen(false);
      await loadServices();
    } catch (err) {
      setError("Could not save service. Check the fields and try again.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this service?")) return;

    try {
      await deleteService(id);
      showToast("Service deleted");
      await loadServices();
    } catch (err) {
      showToast("Could not delete service");
    }
  };

  // Summary calculations
  const totalServices = services.length;

  const averagePrice =
    totalServices > 0
      ? services.reduce(
        (sum, service) => sum + Number(service.price || 0),
        0
      ) / totalServices
      : 0;

  const highestPrice =
    totalServices > 0
      ? Math.max(...services.map((service) => Number(service.price || 0)))
      : 0;

  // Search, filter and sorting
  const filteredServices = useMemo(() => {
    let result = services.filter((service) => {
      const query = search.toLowerCase();

      return (
        service.name.toLowerCase().includes(query) ||
        (service.description || "").toLowerCase().includes(query)
      );
    });

    if (selectedStat === "budget") {
      result = result.filter(
        (service) => Number(service.price) <= averagePrice
      );
    }

    if (selectedStat === "premium") {
      result = result.filter(
        (service) => Number(service.price) > averagePrice
      );
    }

    return [...result].sort((a, b) => {
      if (sortBy === "low") {
        return Number(a.price) - Number(b.price);
      }

      if (sortBy === "high") {
        return Number(b.price) - Number(a.price);
      }

      return a.name.localeCompare(b.name);
    });
  }, [services, search, sortBy, selectedStat, averagePrice]);

  const stats = [
    {
      id: "all",
      title: "Total Services",
      value: totalServices,
      subtitle: "Available salon services",
      icon: "✦",
    },
    {
      id: "budget",
      title: "Average Price",
      value: `₹${averagePrice.toFixed(2)}`,
      subtitle: "Services at or below average",
      icon: "₹",
    },
    {
      id: "premium",
      title: "Highest Price",
      value: `₹${highestPrice.toFixed(2)}`,
      subtitle: "Premium priced services",
      icon: "↗",
    },
  ];

  return (
    <Layout>
      <div className="space-y-7">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm text-ink-faint mb-1">
              Manage your salon offerings
            </p>
            <h1 className="text-2xl font-serif font-semibold text-ink">
              Services
            </h1>
            <p className="text-sm text-ink-faint mt-1">
              Create and manage your salon treatments and prices.
            </p>
          </div>

          <Button onClick={openCreateModal}>
            <span className="text-lg">+</span>
            Add Service
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((stat) => (
            <button
              key={stat.id}
              type="button"
              onClick={() => setSelectedStat(stat.id)}
              className="text-left w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-300"
            >
              <Card
                className={`p-5 h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${selectedStat === stat.id
                    ? "border-violet-400 bg-violet-50/50"
                    : "border-[#ABBFEB] hover:border-violet-300"
                  }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-ink-faint">
                      {stat.title}
                    </p>
                    <h2 className="text-2xl font-semibold text-ink mt-2">
                      {stat.value}
                    </h2>
                    <p className="text-xs text-ink-faint mt-2">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div className="w-11 h-11 rounded-xl bg-[#ABBFEB] text-ink flex items-center justify-center text-xl font-semibold">
                    {stat.icon}
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>

        {/* Services Section */}
        <Card className="p-0 overflow-hidden">

          {/* Search and Filters */}
          <div className="p-5 border-b border-[#ABBFEB]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  All Services
                </h2>
                <p className="text-sm text-ink-faint mt-1">
                  Browse and manage your services
                </p>
              </div>

              <div className="w-full sm:w-72">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search services..."
                  className="w-full px-4 py-2.5 rounded-lg border border-[#ABBFEB] text-sm outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-500 transition"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-5">
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedStat("all")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${selectedStat === "all"
                      ? "bg-violet-600 text-white"
                      : "bg-[#ABBFEB] text-ink hover:bg-violet-100 active:bg-violet-200"
                    }`}
                >
                  All Services
                </button>

                <button
                  onClick={() => setSelectedStat("budget")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${selectedStat === "budget"
                      ? "bg-violet-600 text-white"
                      : "bg-[#ABBFEB] text-ink hover:bg-violet-100 active:bg-violet-200"
                    }`}
                >
                  Budget
                </button>

                <button
                  onClick={() => setSelectedStat("premium")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${selectedStat === "premium"
                      ? "bg-violet-600 text-white"
                      : "bg-[#ABBFEB] text-ink hover:bg-violet-100 active:bg-violet-200"
                    }`}
                >
                  Premium
                </button>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto px-3 py-2.5 rounded-lg border border-[#ABBFEB] text-sm bg-white outline-none focus:ring-2 focus:ring-violet-300"
                aria-label="Sort services"
              >
                <option value="name">Sort: Name</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Services Loading */}
          {loading ? (
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : services.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No services yet"
                description="Add the treatments your salon offers to start building work entries."
                action={
                  <Button onClick={openCreateModal}>
                    Add Service
                  </Button>
                }
              />
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#ABBFEB] text-ink flex items-center justify-center text-xl">
                ?
              </div>
              <p className="font-medium text-ink mt-3">
                No services found
              </p>
              <p className="text-sm text-ink-faint mt-1">
                Try another search or filter.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedStat("all");
                }}
                className="mt-3 text-sm font-medium text-violet-700 hover:text-violet-900 active:text-violet-950"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="group bg-white border border-[#ABBFEB] rounded-xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-violet-300"
                >
                  {/* Service Icon and Price */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#ABBFEB] text-ink flex items-center justify-center text-xl">
                      ✦
                    </div>

                    <span className="text-lg font-bold text-[#829DD8]">
                      ₹{Number(service.price).toFixed(2)}
                    </span>
                  </div>

                  {/* Service Details */}
                  <div className="mt-5">
                    <h3 className="font-semibold text-ink text-lg break-words">
                      {service.name}
                    </h3>

                    <p className="text-sm text-ink-faint mt-2 min-h-10 break-words">
                      {service.description || "No description added yet."}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-5 pt-4 border-t border-[#ABBFEB]">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => openEditModal(service)}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDelete(service.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          {!loading && services.length > 0 && (
            <div className="px-5 py-4 border-t border-[#ABBFEB] bg-[#ABBFEB]/20">
              <p className="text-xs text-ink-faint">
                Showing {filteredServices.length} of {services.length} services
              </p>
            </div>
          )}
        </Card>

        {/* Add / Edit Modal */}
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingId ? "Edit Service" : "Add New Service"}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Service Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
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
              required
            />

            <Input
              label="Description (optional)"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            {error && (
              <p className="text-sm text-danger">{error}</p>
            )}

            <Button type="submit" className="w-full">
              {editingId ? "Save Changes" : "Add Service"}
            </Button>
          </form>
        </Modal>
      </div>
    </Layout>
  );
};

export default Services;
