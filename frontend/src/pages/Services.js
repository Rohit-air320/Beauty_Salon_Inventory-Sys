import React, { useEffect, useState } from "react";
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

const emptyForm = { name: "", price: "", description: "" };

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const loadServices = async () => {
    setLoading(true);
    try {
      const data = await getServices();
      setServices(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingId(service.id);
    setForm({ name: service.name, price: service.price, description: service.description || "" });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = { ...form, price: parseFloat(form.price) };
    try {
      if (editingId) {
        await updateService(editingId, payload);
        showToast("Service updated");
      } else {
        await createService(payload);
        showToast("Service added");
      }
      setModalOpen(false);
      loadServices();
    } catch (err) {
      setError("Could not save service. Check the fields and try again.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    await deleteService(id);
    showToast("Service deleted");
    loadServices();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-serif font-semibold text-ink">Services</h1>
        <Button onClick={openCreateModal}>Add Service</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Add the treatments your salon offers to start building work entries."
          action={<Button onClick={openCreateModal}>Add Service</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <Card key={service.id}>
              <div>
                <h3 className="font-medium text-ink">{service.name}</h3>
                <p className="text-accent font-semibold mt-1">₹{Number(service.price).toFixed(2)}</p>
                {service.description && (
                  <p className="text-sm text-ink-faint mt-2">{service.description}</p>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="secondary" size="sm" onClick={() => openEditModal(service)}>
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(service.id)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit Service" : "Add Service"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Price (₹)"
            type="number"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <Input
            label="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" className="w-full">
            {editingId ? "Save Changes" : "Add Service"}
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default Services;
