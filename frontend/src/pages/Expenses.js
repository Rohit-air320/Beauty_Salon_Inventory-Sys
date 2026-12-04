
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

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  return (
    <Layout>
      <div className="space-y-6 pb-8">

        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-700 p-6 sm:p-8 text-white shadow-lg">
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-violet-200">
                FINANCIAL MANAGEMENT
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                Expenses
              </h1>
              <p className="mt-2 text-sm text-violet-100">
                Manage salon expenses and keep track of your spending.
              </p>
            </div>

            <Button
              onClick={openModal}
              className="!rounded-xl !bg-white !text-violet-700 hover:!bg-violet-50 !shadow-md"
            >
              + Add Expense
            </Button>
          </div>

          <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-white/5" />
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card className="!rounded-2xl !border-violet-100 !p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Expenses
                </p>
                <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                  {formatCurrency(totalExpenses)}
                </h2>
                <p className="mt-2 text-xs text-violet-600">
                  Total recorded spending
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-xl font-bold text-violet-700">
                ₹
              </div>
            </div>
          </Card>

          <Card className="!rounded-2xl !border-indigo-100 !p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Expense Records
                </p>
                <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                  {expenses.length}
                </h2>
                <p className="mt-2 text-xs text-indigo-600">
                  Total recorded transactions
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-xl font-bold text-indigo-700">
                #
              </div>
            </div>
          </Card>
        </div>

        {/* Expense Records */}
        <Card className="!rounded-2xl !border-gray-100 !p-0 shadow-sm overflow-hidden">
          <div className="flex flex-col gap-1 border-b border-gray-100 px-5 py-5 sm:px-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Expense History
            </h2>
            <p className="text-xs text-gray-500">
              View and manage all your recorded expenses.
            </p>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-xl bg-violet-50"
                />
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title="No expenses logged yet"
                description="Track overhead like salaries and product costs to see accurate net profit."
                action={
                  <Button onClick={openModal}>Add Expense</Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-sm">
                <thead>
                  <tr className="bg-violet-50/70 text-left text-xs uppercase tracking-wider text-violet-700">
                    <th className="px-5 py-4 font-semibold sm:px-6">Date</th>
                    <th className="px-5 py-4 font-semibold">Category</th>
                    <th className="px-5 py-4 font-semibold">Description</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 text-right font-semibold sm:px-6">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {expenses.map((exp) => (
                    <tr
                      key={exp.id}
                      className="border-b border-gray-100 last:border-0 transition-colors hover:bg-violet-50/40"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600 sm:px-6">
                        {exp.date}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700">
                          {exp.category}
                        </span>
                      </td>

                      <td className="max-w-xs px-5 py-4 text-gray-500">
                        {exp.description || "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                        {formatCurrency(exp.amount)}
                      </td>

                      <td className="px-5 py-4 text-right sm:px-6">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(exp.id)}
                          className="!rounded-lg"
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Add Expense Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Expense"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />

          <Input
            label="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Salaries, Products, Rent..."
            required
          />

          <Input
            label="Description (optional)"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            placeholder="Enter expense details"
          />

          <Input
            label="Amount (₹)"
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="Enter amount"
            required
          />

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full !rounded-lg">
            Save Expense
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default Expenses;
