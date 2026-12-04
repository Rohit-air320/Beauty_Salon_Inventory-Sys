import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/Skeleton";
import { useToast } from "../components/Toast";
import { getServices } from "../api/services";
import {
  getWorkEntries,
  createWorkEntry,
  updateWorkEntry,
  deleteWorkEntry,
} from "../api/workEntries";

const today = () => new Date().toISOString().slice(0, 10);

const emptyLine = () => ({ serviceName: "", quantity: 1, unitPrice: 0 });

const WorkEntries = () => {
  const [entries, setEntries] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [date, setDate] = useState(today());
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [lines, setLines] = useState([emptyLine()]);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [entriesData, servicesData] = await Promise.all([getWorkEntries(), getServices()]);
      setEntries(entriesData);
      setServices(servicesData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setDate(today());
    setNotes("");
    setPaymentMethod("CASH");
    setLines([emptyLine()]);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (entry) => {
    setEditingId(entry.id);
    setDate(entry.date);
    setNotes(entry.notes || "");
    setPaymentMethod(entry.paymentMethod || "CASH");
    setLines(
      entry.lineItems.map((li) => ({
        serviceName: li.serviceName,
        quantity: li.quantity,
        unitPrice: li.unitPrice,
      }))
    );
    setError("");
    setModalOpen(true);
  };

  const handleLineChange = (index, field, value) => {
    const updated = [...lines];
    updated[index] = { ...updated[index], [field]: value };

    if (field === "serviceName") {
      const matched = services.find((s) => s.name === value);
      if (matched) {
        updated[index].unitPrice = matched.price;
      }
    }
    setLines(updated);
  };

  const addLine = () => setLines([...lines, emptyLine()]);
  const removeLine = (index) => setLines(lines.filter((_, i) => i !== index));

  const total = lines.reduce(
    (sum, l) => sum + (parseFloat(l.unitPrice) || 0) * (parseInt(l.quantity, 10) || 0),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      date,
      notes,
      paymentMethod,
      services: lines.map((l) => ({
        serviceName: l.serviceName,
        quantity: parseInt(l.quantity, 10),
        unitPrice: parseFloat(l.unitPrice),
      })),
    };
    try {
      if (editingId) {
        await updateWorkEntry(editingId, payload);
        showToast("Work entry updated");
      } else {
        await createWorkEntry(payload);
        showToast("Work entry added");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setError("Could not save work entry. Check the fields and try again.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this work entry?")) return;
    await deleteWorkEntry(id);
    showToast("Work entry deleted");
    loadData();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-serif font-semibold text-ink">Work Entries</h1>
        <Button onClick={openCreateModal}>Add Entry</Button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : entries.length === 0 ? (
        <EmptyState
          title="No work entries yet"
          description="Log the services performed each day to track revenue automatically."
          action={<Button onClick={openCreateModal}>Add Entry</Button>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {entries.map((entry) => (
            <Card key={entry.id}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-ink">{entry.date}</p>
                    <span className="text-xs font-medium text-ink-faint border border-line rounded px-1.5 py-0.5">
                      {entry.paymentMethod || "CASH"}
                    </span>
                  </div>
                  <ul className="text-sm text-ink-soft mt-2 space-y-1">
                    {entry.lineItems.map((li) => (
                      <li key={li.id}>
                        {li.serviceName} × {li.quantity} — ₹{(li.unitPrice * li.quantity).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                  {entry.notes && <p className="text-sm text-ink-faint mt-2 italic">{entry.notes}</p>}
                </div>
                <p className="text-lg font-serif font-semibold text-accent">
                  ₹{Number(entry.totalAmount).toFixed(2)}
                </p>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="secondary" size="sm" onClick={() => openEditModal(entry)}>
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(entry.id)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Work Entry" : "Add Work Entry"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

          <div className="flex flex-col gap-3">
            <label className="text-sm font-medium text-ink-soft">Services Performed</label>
            {lines.map((line, index) => (
              <div key={index} className="flex gap-2 items-end">
                <div className="flex-1">
                  <select
                    className="border border-line rounded-md px-3 py-2 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    value={line.serviceName}
                    onChange={(e) => handleLineChange(index, "serviceName", e.target.value)}
                    required
                  >
                    <option value="">Select service</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="number"
                  min="1"
                  className="w-16 border border-line rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                  value={line.quantity}
                  onChange={(e) => handleLineChange(index, "quantity", e.target.value)}
                  required
                />
                <input
                  type="number"
                  step="0.01"
                  className="w-24 border border-line rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                  value={line.unitPrice}
                  onChange={(e) => handleLineChange(index, "unitPrice", e.target.value)}
                  required
                />
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(index)}
                    aria-label="Remove service"
                    className="text-ink-faint hover:text-danger text-lg px-2"
                  >
                    &times;
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addLine}
              className="text-sm text-primary-500 hover:text-primary-600 font-medium text-left"
            >
              + Add another service
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink-soft">Payment Method</label>
            <select
              className="border border-line rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="CASH">Cash</option>
              <option value="CARD">Card</option>
              <option value="UPI">UPI</option>
            </select>
          </div>

          <Input label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

          <div className="flex justify-between text-sm font-medium border-t border-line pt-3">
            <span className="text-ink-soft">Total</span>
            <span className="text-ink">₹{total.toFixed(2)}</span>
          </div>

          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" className="w-full">
            {editingId ? "Save Changes" : "Add Entry"}
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default WorkEntries;
