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
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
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

  const filteredEntries = entries.filter((entry) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      entry.notes?.toLowerCase().includes(search) ||
      entry.paymentMethod?.toLowerCase().includes(search) ||
      entry.date?.toLowerCase().includes(search) ||
      entry.lineItems?.some((item) =>
        item.serviceName?.toLowerCase().includes(search)
      );

    const matchesDate = !dateFilter || entry.date === dateFilter;

    return matchesSearch && matchesDate;
  });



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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-800 via-purple-700 to-indigo-800 p-6 sm:p-8 text-white shadow-xl shadow-violet-200/60 mb-8">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[2px] text-violet-200">
              BEAUTY SALON MANAGEMENT
            </p>

            <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold tracking-wide">
              Work Entries
            </h1>

            <p className="mt-3 text-sm text-violet-100">
              Track daily services, manage customer work and monitor your revenue.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:bg-violet-50"
          >
            + Add Work Entry
          </button>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-white/5" />
      </div>

      {/* Work Entry Statistics */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <Card className="!rounded-2xl !p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <p className="text-sm font-medium text-slate-500">Total Revenue</p>
            <h2 className="mt-3 text-3xl font-bold text-violet-700">
              ₹{entries.reduce((sum, entry) => sum + Number(entry.totalAmount || 0), 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </h2>
            <p className="mt-2 text-xs text-slate-500">Revenue from all work entries</p>
          </Card>

          <Card className="!rounded-2xl !p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <p className="text-sm font-medium text-slate-500">Total Work Entries</p>
            <h2 className="mt-3 text-3xl font-bold text-blue-600">
              {entries.length}
            </h2>
            <p className="mt-2 text-xs text-slate-500">Services recorded so far</p>
          </Card>

          <Card className="!rounded-2xl !p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <p className="text-sm font-medium text-slate-500">Average Entry Value</p>
            <h2 className="mt-3 text-3xl font-bold text-emerald-600">
              ₹{entries.length
                ? (entries.reduce((sum, entry) => sum + Number(entry.totalAmount || 0), 0) / entries.length).toLocaleString("en-IN", { minimumFractionDigits: 2 })
                : "0.00"}
            </h2>
            <p className="mt-2 text-xs text-slate-500">Average revenue per entry</p>
          </Card>

        </div>
      )}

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
        <div className="space-y-5">

          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by service, date, payment method or notes..."
              className="w-full rounded-2xl border border-violet-100 bg-white px-5 py-4 pl-12 text-sm shadow-sm outline-none transition-all focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />

            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-violet-400">
              ⌕
            </span>
          </div>

          {/* Date Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-xl border border-violet-100 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />

            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter("")}
                className="text-sm font-semibold text-violet-600 hover:text-violet-800"
              >
                Clear Date Filter
              </button>
            )}
          </div>

          <div className="flex flex-col gap-4"></div>
          <p className="text-sm font-medium text-gray-500">
            Showing <span className="font-bold text-violet-700">{filteredEntries.length}</span> work entries
          </p>
          {filteredEntries.length > 0 ? (
            filteredEntries.map((entry) => (
              <Card
                key={entry.id}
                className="!rounded-2xl !p-5 border border-violet-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-ink">{entry.date}</p>
                      <span className="text-xs font-semibold text-violet-700 bg-violet-100 rounded-full px-3 py-1">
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
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/50 py-12 text-center">
              <p className="font-serif text-xl font-semibold text-violet-800">
                No matching entries found
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Try searching with a different keyword.
              </p>
            </div>
          )}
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
