import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import { useToast } from "../components/Toast";
import { getExpenses, createExpense, deleteExpense } from "../api/expenses";

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = { date: today(), category: "", description: "", amount: "" };

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setExpenses(await getExpenses());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = () => {
    setForm({ ...emptyForm, date: today() });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createExpense({ ...form, amount: parseFloat(form.amount) });
      showToast("Expense added");
      setModalOpen(false);
      load();
    } catch (err) {
      setError("Could not save expense. Check the fields and try again.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    await deleteExpense(id);
    showToast("Expense deleted");
    load();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-serif font-semibold text-ink">Expenses</h1>
        <Button onClick={openModal}>Add Expense</Button>
      </div>

      {loading ? (
        <p className="text-ink-faint text-sm">Loading...</p>
      ) : expenses.length === 0 ? (
        <EmptyState
          title="No expenses logged yet"
          description="Track overhead like salaries and product costs to see accurate net profit."
          action={<Button onClick={openModal}>Add Expense</Button>}
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-faint border-b border-line">
                <th className="py-3 px-5 font-medium">Date</th>
                <th className="py-3 px-5 font-medium">Category</th>
                <th className="py-3 px-5 font-medium">Description</th>
                <th className="py-3 px-5 font-medium">Amount</th>
                <th className="py-3 px-5"></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp.id} className="border-b border-line last:border-0 hover:bg-surface/60">
                  <td className="py-3 px-5 text-ink-soft">{exp.date}</td>
                  <td className="py-3 px-5 font-medium text-ink">{exp.category}</td>
                  <td className="py-3 px-5 text-ink-faint">{exp.description}</td>
                  <td className="py-3 px-5 text-ink-soft">₹{Number(exp.amount).toFixed(2)}</td>
                  <td className="py-3 px-5 text-right">
                    <Button variant="danger" size="sm" onClick={() => handleDelete(exp.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Expense">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Salaries, Products, Rent..." required />
          <Input label="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Amount (₹)" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" className="w-full">Add Expense</Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default Expenses;
