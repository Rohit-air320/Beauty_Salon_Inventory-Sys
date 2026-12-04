
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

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

const COLORS = ["#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe"];

const money = (value) =>
  `₹${Number(value ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const GrowthBadge = ({ current, previous }) => {
  if (!previous) return null;

  const change = ((current - previous) / previous) * 100;
  const positive = change >= 0;

  return (
    <span className={`text-xs font-semibold ${positive ? "text-emerald-600" : "text-rose-600"}`}>
      {positive ? "↗" : "↘"} {Math.abs(change).toFixed(1)}% vs last period
    </span>
  );
};

const paymentLabels = {
  CASH: "Cash",
  CARD: "Card",
  UPI: "UPI",
};

const MetricCard = ({
  title,
  value,
  subtitle,
  symbol,
  color,
  children,
  onClick,
}) => (
  <Card
    className={`!rounded-2xl !p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${onClick ? "cursor-pointer" : ""
      }`}
  >
    <div
      onClick={onClick}
      className={onClick ? "cursor-pointer" : ""}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mt-3 tracking-tight">
            {value}
          </h2>
        </div>

        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${color}`}>
          {symbol}
        </div>
      </div>

      <div className="mt-4 text-xs text-slate-500">
        {children || subtitle}
      </div>
    </div>
  </Card>
);

const SectionTitle = ({ title, description, action }) => (
  <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
    <div>
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      {description && (
        <p className="text-sm text-slate-500 mt-1">{description}</p>
      )}
    </div>
    {action}
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [range, setRange] = useState("today");
  const [summary, setSummary] = useState(null);
  const [prevSummary, setPrevSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [burnRate, setBurnRate] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [restockItem, setRestockItem] = useState(null);
  const [restockQty, setRestockQty] = useState("");
  const [restocking, setRestocking] = useState(false);

  const { showToast } = useToast();

  const load = async (preset, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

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
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Dashboard loading failed:", err);

      if (!isRefresh || !summary) {
        setError(
          err.response?.status === 403
            ? "Access denied. Check your login and backend permissions."
            : "Unable to load dashboard data. Please check your backend connection."
        );
      }
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    load(range);

    const refreshInterval = setInterval(() => {
      load(range, true);
    }, 30000);

    return () => clearInterval(refreshInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const openRestock = (item) => {
    setRestockItem(item);
    setRestockQty("");
  };

  const handleRestock = async (e) => {
    e.preventDefault();

    const qty = parseInt(restockQty, 10);
    if (!qty || qty <= 0 || restocking) return;

    setRestocking(true);

    try {
      await adjustStock(restockItem.id, qty, "Restocked from dashboard");
      showToast(`Added ${qty} to ${restockItem.name}`);
      setRestockItem(null);
      await load(range);
    } catch (err) {
      console.error("Restock failed:", err);
      showToast("Unable to restock item. Please try again.");
    } finally {
      setRestocking(false);
    }
  };

  const paymentData = summary?.paymentMethodBreakdown
    ? Object.entries(summary.paymentMethodBreakdown).map(([method, amount]) => ({
      name: paymentLabels[method] || method,
      value: Number(amount) || 0,
    }))
    : [];

  const serviceData = (summary?.topServices || []).map((service) => ({
    name: service.service,
    revenue: Number(service.revenue) || 0,
  }));

  const totalPayments = paymentData.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <Layout>
      <div className="space-y-7">


        {/* Premium Dashboard Welcome Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-800 via-purple-700 to-indigo-800 p-6 sm:p-8 text-white shadow-xl shadow-violet-200/60">
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[2px] text-violet-200">
                BEAUTY SALON MANAGEMENT
              </p>

              <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold tracking-wide leading-tight">
                Welcome to your Salon
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-violet-100">
                Manage your salon effortlessly. Track performance, manage services
                and keep your business growing.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate("/work-entries")}
                  className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:bg-violet-50 hover:shadow-xl"
                >
                  + Add Work Entry
                </button>

                <button
                  onClick={() => navigate("/reports")}
                  className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:bg-white/20"
                >
                  View Reports →
                </button>
              </div>
            </div>

            <div className="relative z-10 rounded-2xl border border-white/20 bg-white/10 p-4 shadow-lg backdrop-blur-md">
              <p className="text-xs font-medium text-violet-200">
                PERFORMANCE OVERVIEW
              </p>
              <div className="mt-2 text-2xl font-bold">
                Your Salon
              </div>
              <p className="mt-1 text-xs text-violet-100">
                Everything in one place.
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[40px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-white/5" />
        </div>

        {/* Dashboard Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">

          <div className="text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${refreshing
                ? "bg-amber-400 animate-pulse"
                : error
                  ? "bg-rose-500"
                  : "bg-emerald-500"
                }`} />

              <span>
                {refreshing
                  ? "Updating dashboard..."
                  : error
                    ? "Connection issue"
                    : lastUpdated
                      ? `Live · Updated at ${lastUpdated.toLocaleTimeString("en-IN")}`
                      : "Connecting to dashboard..."}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <button
              type="button"
              onClick={() => load(range, true)}
              disabled={refreshing || loading}
              className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm transition-all hover:bg-violet-50 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {refreshing ? "↻ Refreshing..." : "↻ Refresh"}
            </button>

            <div className="rounded-xl border border-violet-100 bg-white p-2 shadow-sm transition-shadow hover:shadow-md">
              <DateRangeSelector value={range} onChange={setRange} />
            </div>

          </div>
        </div>


        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : error ? (
          <Card className="!rounded-2xl border border-rose-200 bg-rose-50">
            <p className="font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              className="mt-3 text-sm font-semibold underline text-rose-700"
              onClick={() => load(range)}
            >
              Try again
            </button>
          </Card>
        ) : summary && prevSummary ? (
          <>
            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              <MetricCard
                title="Total Revenue"
                onClick={() => navigate("/reports")}
                value={money(summary.totalRevenue)}
                symbol="₹"
                color="bg-violet-100 text-violet-700"
              >
                <GrowthBadge
                  current={Number(summary.totalRevenue || 0)}
                  previous={Number(prevSummary.totalRevenue || 0)}
                />
              </MetricCard>

              <MetricCard
                title="Total Expenses"
                onClick={() => navigate("/expenses")}
                value={money(summary.totalExpenses)}
                symbol="↗"
                color="bg-orange-100 text-orange-600"
                subtitle="Expenses recorded"
              />

              <MetricCard
                title="Net Profit"  
                value={money(summary.netProfit)}
                symbol="◈"
                color="bg-emerald-100 text-emerald-700"
                subtitle="Revenue minus expenses"
              />

              <MetricCard
                title="Work Entries"
                onClick={() => navigate("/work-entries")}
                value={summary.totalWorkEntries ?? 0}
                symbol="✂"
                color="bg-blue-100 text-blue-700"
                subtitle="Completed work entries"
              />

              <MetricCard
                title="Low Stock Items"
                onClick={() => navigate("/inventory")}
                value={lowStock.length}
                symbol="!"
                color="bg-rose-100 text-rose-700"
                subtitle="Items needing attention"
              />

              <MetricCard
                title="Payment Methods"
                value={paymentData.length}
                symbol="◉"
                color="bg-fuchsia-100 text-fuchsia-700"
                subtitle="Methods used in this period"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

              <Card className="xl:col-span-3 !rounded-2xl !p-5 shadow-sm">
                <SectionTitle
                  title="Top Services by Revenue"
                  description="Revenue generated by your best-performing services"
                />

                {serviceData.length === 0 ? (
                  <EmptyState
                    title="No revenue yet"
                    description="Record a work entry to see your service performance."
                  />
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={serviceData}
                        margin={{ top: 10, right: 10, left: 5, bottom: 35 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#e2e8f0"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11, fill: "#64748b" }}
                          angle={-25}
                          textAnchor="end"
                          interval={0}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: "#64748b" }}
                          tickFormatter={(value) => `₹${value}`}
                        />
                        <Tooltip
                          formatter={(value) => [money(value), "Revenue"]}
                          contentStyle={{
                            borderRadius: "12px",
                            border: "1px solid #e2e8f0",
                          }}
                        />
                        <Bar
                          dataKey="revenue"
                          fill="#8b5cf6"
                          radius={[7, 7, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              <Card className="xl:col-span-2 !rounded-2xl !p-5 shadow-sm">
                <SectionTitle
                  title="Payment Breakdown"
                  description="How customers paid"
                />

                {paymentData.length === 0 ? (
                  <EmptyState
                    title="No payments yet"
                    description="Payment information will appear here."
                  />
                ) : (
                  <>
                    <div className="h-56 relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={paymentData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={85}
                            paddingAngle={4}
                          >
                            {paymentData.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => money(value)}
                          />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-xs text-slate-500">Total</span>
                        <span className="text-lg font-bold text-slate-800">
                          {money(totalPayments)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 mt-3">
                      {paymentData.map((item, index) => (
                        <div
                          key={item.name}
                          className="flex justify-between items-center text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3 h-3 rounded-full"
                              style={{
                                backgroundColor: COLORS[index % COLORS.length],
                              }}
                            />
                            <span className="text-slate-600">{item.name}</span>
                          </div>
                          <span className="font-semibold text-slate-800">
                            {money(item.value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </Card>
            </div>

            {/* Inventory */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

              <Card className="!rounded-2xl !p-5 shadow-sm">
                <SectionTitle
                  title="Low Stock Alerts"
                  description="Items that need restocking"
                  action={
                    <span className="rounded-full bg-rose-100 text-rose-700 px-3 py-1 text-xs font-semibold">
                      {lowStock.length} alerts
                    </span>
                  }
                />

                {lowStock.length === 0 ? (
                  <EmptyState
                    title="All stocked!"
                    description="No items are below their stock threshold."
                  />
                ) : (
                  <div className="space-y-3">
                    {lowStock.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-rose-50 border border-rose-100"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm">
                            {item.name}
                          </p>
                          <p className="text-xs text-rose-600 mt-1">
                            Only {item.quantity} left in stock
                          </p>
                        </div>

                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openRestock(item)}
                        >
                          Restock
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="!rounded-2xl !p-5 shadow-sm">
                <SectionTitle
                  title="High-Burn Rate Items"
                  description="Products with faster daily usage"
                />

                {burnRate.length === 0 ? (
                  <EmptyState
                    title="No usage data yet"
                    description="Stock usage information will appear here."
                  />
                ) : (
                  <div className="space-y-3">
                    {burnRate.map((item) => (
                      <div
                        key={item.itemId}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <div className="flex justify-between items-center gap-3">
                          <p className="font-semibold text-sm text-slate-800">
                            {item.name}
                          </p>
                          <span className="text-xs font-semibold text-violet-700 bg-violet-100 rounded-full px-3 py-1">
                            {Number(item.avgPerDay ?? 0).toFixed(1)}/day
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                          Estimated stock remaining:{" "}
                          {Number.isFinite(Number(item.daysUntilStockout))
                            ? `${Number(item.daysUntilStockout).toFixed(0)} days`
                            : "Not available"}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </>
        ) : (
          <Card className="!rounded-2xl">
            <EmptyState
              title="No dashboard data available"
              description="Try refreshing the dashboard."
            />
            <button
              type="button"
              onClick={() => load(range)}
              className="text-violet-600 font-semibold text-sm mt-3"
            >
              Refresh dashboard
            </button>
          </Card>
        )}
      </div>

      {/* Restock Modal */}
      <Modal
        open={!!restockItem}
        onClose={() => !restocking && setRestockItem(null)}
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

          <Button
            type="submit"
            className="w-full"
            disabled={restocking}
          >
            {restocking ? "Adding stock..." : "Add Stock"}
          </Button>
        </form>
      </Modal>
    </Layout>
  );
};

export default Dashboard;
