
import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import { SkeletonCard } from "../components/Skeleton";
import EmptyState from "../components/EmptyState";
import DateRangeSelector, { resolveRange } from "../components/DateRangeSelector";
import { useToast } from "../components/Toast";
import { getReportSummary } from "../api/reports";
import { getLowStock, adjustStock, getBurnRate } from "../api/inventory";

const RANGE_DAYS = { today: 1, week: 7, month: 30 };

const GrowthBadge = ({ current, previous }) => {
  if (previous === 0) return null;

  const change = ((current - previous) / previous) * 100;
  const isUp = change >= 0;

  return (
    <span className={`text-xs font-medium ${isUp ? "text-success" : "text-danger"}`}>
      {isUp ? "▲" : "▼"} {Math.abs(change).toFixed(0)}% vs last period
    </span>
  );
};

const paymentLabels = { CASH: "Cash", CARD: "Card", UPI: "UPI" };

const Dashboard = () => {
  const [range, setRange] = useState("today");
  const [summary, setSummary] = useState(null);
  const [prevSummary, setPrevSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [burnRate, setBurnRate] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [restockItem, setRestockItem] = useState(null);
  const [restockQty, setRestockQty] = useState("");
  const { showToast } = useToast();

  const load = async (preset) => {
    setLoading(true);
    setError("");

    try {
      const { start, end, prevStart, prevEnd } = resolveRange(preset);

      const [summaryData, prevData, lowStockData, burnRateData] =
        await Promise.all([
          getReportSummary(start, end),
          getReportSummary(prevStart, prevEnd),
          getLowStock(),
          getBurnRate(RANGE_DAYS[preset]),
        ]);

      if (!summaryData || !prevData) {
        throw new Error("Dashboard summary data is empty.");
      }

      setSummary(summaryData);
      setPrevSummary(prevData);
      setLowStock(lowStockData || []);
      setBurnRate(burnRateData || []);
    } catch (err) {
      console.error("Dashboard loading failed:", err);

      setSummary(null);
      setPrevSummary(null);
      setLowStock([]);
      setBurnRate([]);

      setError(
        err.response?.status === 403
          ? "Access denied (403). Check your login and backend permissions."
          : "Unable to load dashboard data. Check the backend and API response."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const openRestock = (item) => {
    setRestockItem(item);
    setRestockQty("");
  };

  const handleRestock = async (e) => {
    e.preventDefault();

    const qty = parseInt(restockQty, 10);
    if (!qty || qty <= 0) return;

    try {
      await adjustStock(restockItem.id, qty, "Restocked from dashboard");
      showToast(`Added ${qty} to ${restockItem.name}`);
      setRestockItem(null);
      await load(range);
    } catch (err) {
      console.error("Restock failed:", err);
      showToast("Unable to restock item. Please try again.");
    }
  };

  const paymentEntries = summary?.paymentMethodBreakdown
    ? Object.entries(summary.paymentMethodBreakdown)
    : [];

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-serif font-semibold text-ink">
          Dashboard
        </h1>
        <DateRangeSelector value={range} onChange={setRange} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-300 p-4 mb-6 text-red-600">
          <p>{error}</p>
          <button
            type="button"
            className="underline mt-2"
            onClick={() => load(range)}
          >
            Try again
          </button>
        </div>
      ) : summary && prevSummary ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <Card variant="highlight">
              <p className="text-sm text-primary-100">Total Revenue</p>
              <p className="text-3xl font-serif font-semibold mt-1">
                ₹{Number(summary.totalRevenue ?? 0).toFixed(2)}
              </p>
              <div className="mt-1">
                <GrowthBadge
                  current={Number(summary.totalRevenue ?? 0)}
                  previous={Number(prevSummary.totalRevenue ?? 0)}
                />
              </div>
            </Card>

            <Card>
              <p className="text-sm text-ink-faint">Total Expenses</p>
              <p className="text-3xl font-serif font-semibold mt-1 text-ink">
                ₹{Number(summary.totalExpenses ?? 0).toFixed(2)}
              </p>
            </Card>

            <Card>
              <p className="text-sm text-ink-faint">Net Profit</p>
              <p className={`text-3xl font-serif font-semibold mt-1 ${
                Number(summary.netProfit ?? 0) >= 0
                  ? "text-success"
                  : "text-danger"
              }`}>
                ₹{Number(summary.netProfit ?? 0).toFixed(2)}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <Card>
              <p className="text-sm text-ink-faint">Work Entries</p>
              <p className="text-2xl font-serif font-semibold mt-1 text-ink">
                {summary.totalWorkEntries ?? 0}
              </p>
            </Card>

            <Card>
              <p className="text-sm text-ink-faint">Low Stock Items</p>
              <p className={`text-2xl font-serif font-semibold mt-1 ${
                lowStock.length > 0 ? "text-danger" : "text-ink"
              }`}>
                {lowStock.length}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="font-medium text-ink mb-4">
                Top Services by Revenue
              </h2>
              {!summary.topServices?.length ? (
                <EmptyState
                  title="No revenue yet"
                  description="Record a work entry to start seeing top services here."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {summary.topServices.map((s) => (
                    <li key={s.service} className="flex justify-between py-2.5 text-sm">
                      <span className="text-ink-soft">{s.service}</span>
                      <span className="font-medium text-ink">
                        ₹{Number(s.revenue ?? 0).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <h2 className="font-medium text-ink mb-4">
                Payment Method Breakdown
              </h2>
              {paymentEntries.length === 0 ? (
                <EmptyState
                  title="No payments yet"
                  description="Payment methods will appear here once entries are logged."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {paymentEntries.map(([method, amount]) => (
                    <li key={method} className="flex justify-between py-2.5 text-sm">
                      <span className="text-ink-soft">
                        {paymentLabels[method] || method}
                      </span>
                      <span className="font-medium text-ink">
                        ₹{Number(amount ?? 0).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <h2 className="font-medium text-ink mb-4">Low Stock Alerts</h2>
              {lowStock.length === 0 ? (
                <EmptyState
                  title="All stocked"
                  description="No items are below their threshold."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {lowStock.map((item) => (
                    <li key={item.id} className="flex justify-between items-center py-2.5 text-sm">
                      <span className="text-ink-soft">
                        {item.name}
                        <span className="text-danger font-medium">
                          {" "}— {item.quantity} left
                        </span>
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openRestock(item)}
                      >
                        Restock
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <h2 className="font-medium text-ink mb-4">
                High-Burn Rate Items
              </h2>
              {burnRate.length === 0 ? (
                <EmptyState
                  title="No usage data yet"
                  description="Log stock usage via restock/adjust to see burn rate here."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {burnRate.map((item) => (
                    <li key={item.itemId} className="flex justify-between py-2.5 text-sm">
                      <span className="text-ink-soft">{item.name}</span>
                      <span className="font-medium text-ink">
                        {Number(item.avgPerDay ?? 0).toFixed(1)}/day ·{" "}
                        {Number.isFinite(item.daysUntilStockout)
                          ? `${item.daysUntilStockout.toFixed(0)}d left`
                          : "—"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      ) : (
        <p className="text-ink-faint">No dashboard data is available.</p>
      )}

      <Modal
        open={!!restockItem}
        onClose={() => setRestockItem(null)}
        title={`Restock ${restockItem?.name || ""}`}
      >
        <form onSubmit={handleRestock} className="flex flex-col gap-4">
          <Input
            label="Quantity to add"
            type="number"
            min="1"
            value={restockQty}
            onChange={(e) => setRestockQty(e.target.value)}
            required
          />
          <Button type="submit" className="w-full">
            Add Stock
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default Dashboard;
