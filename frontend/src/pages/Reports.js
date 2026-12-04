
import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Layout from "../components/Layout";
import Card from "../components/Card";
import Input from "../components/Input";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import { getReportSummary } from "../api/reports";
import { downloadExcelReport } from "../api/excelReport";

const Reports = () => {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState("");

  const load = async (s, e) => {
    setLoading(true);
    try {
      const data = await getReportSummary(s || undefined, e || undefined);
      setSummary(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    load(start, end);
  };

  const clearFilter = () => {
    setStart("");
    setEnd("");
    load();
  };

  const getDateRange = (period) => {
    const today = new Date();
    const endDate = new Date(today);
    const startDate = new Date(today);

    if (period === "This Week") {
      const day = today.getDay();
      const diff = day === 0 ? 6 : day - 1;
      startDate.setDate(today.getDate() - diff);
    } else if (period === "This Month") {
      startDate.setDate(1);
    } else if (period === "This Year") {
      startDate.setMonth(0, 1);
    }

    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    return {
      start: formatDate(startDate),
      end: formatDate(endDate),
    };
  };

  const handleExcelDownload = async (period) => {
    setDownloading(period);

    try {
      const range = getDateRange(period);
      const data = await getReportSummary(range.start, range.end);
      downloadExcelReport(data, period);
    } catch (error) {
      alert("Unable to download Excel report. Please try again.");
    } finally {
      setDownloading("");
    }
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const revenueByDateData = summary
    ? Object.entries(summary.revenueByDate || {}).map(([date, revenue]) => ({
        date,
        revenue,
      }))
    : [];

  const topServices = summary?.topServices || [];
  const highestServiceRevenue = Math.max(
    ...topServices.map((service) => Number(service.revenue || 0)),
    1
  );

  const periods = ["Today", "This Week", "This Month", "This Year"];

  return (
    <Layout>
      <div className="space-y-6 pb-8">
        {/* Page Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-700 p-6 sm:p-8 text-white shadow-lg">
          <div className="relative z-10">
            <p className="text-sm font-medium text-violet-200">
              BUSINESS OVERVIEW
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
              Reports & Analytics
            </h1>
            <p className="mt-2 max-w-xl text-sm text-violet-100">
              Track your salon's revenue, monitor performance, and understand
              your business growth.
            </p>
          </div>

          <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-white/5" />
        </div>

        {/* Excel Reports */}
        <Card className="!rounded-2xl !border-violet-100 !p-5 sm:!p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <span className="text-lg font-bold">X</span>
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Export Business Reports
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Download reports in Excel format
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {periods.map((period) => (
                <Button
                  key={period}
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!!downloading}
                  onClick={() => handleExcelDownload(period)}
                  className="!rounded-lg !border-violet-200 !text-violet-700 hover:!bg-violet-50"
                >
                  {downloading === period
                    ? "Downloading..."
                    : `↓ ${period}`}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        {/* Date Filters */}
        <Card className="!rounded-2xl !border-gray-100 !p-5 sm:!p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="font-semibold text-gray-900">Custom Date Range</h2>
            <p className="mt-1 text-xs text-gray-500">
              Select dates to view reports for a specific period.
            </p>
          </div>

          <form
            onSubmit={handleFilter}
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <Input
                label="Start Date"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="!rounded-lg !border-gray-200 focus:!border-violet-500 focus:!ring-violet-500/20"
              />
            </div>

            <div className="flex-1">
              <Input
                label="End Date"
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="!rounded-lg !border-gray-200 focus:!border-violet-500 focus:!ring-violet-500/20"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="!rounded-lg">
                Apply Filter
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={clearFilter}
                className="!rounded-lg"
              >
                Clear
              </Button>
            </div>
          </form>
        </Card>

        {/* Report Content */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl bg-violet-50"
              />
            ))}
            <div className="h-80 animate-pulse rounded-2xl bg-violet-50 sm:col-span-2" />
          </div>
        ) : !summary ? (
          <Card className="!rounded-2xl">
            <EmptyState
              title="Unable to load reports"
              description="Please try again in a moment."
            />
            <div className="mt-4 text-center">
              <Button onClick={() => load(start, end)}>Try Again</Button>
            </div>
          </Card>
        ) : (
          <>
            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card className="!rounded-2xl !border-violet-100 !p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Total Revenue
                    </p>
                    <h3 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                      {formatCurrency(summary.totalRevenue)}
                    </h3>
                    <p className="mt-2 text-xs text-violet-600">
                      Revenue for selected period
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-xl font-bold text-violet-700">
                    ₹
                  </div>
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-violet-100">
                  <div className="h-full w-3/4 rounded-full bg-violet-600" />
                </div>
              </Card>

              <Card className="!rounded-2xl !border-indigo-100 !p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Total Work Entries
                    </p>
                    <h3 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                      {summary.totalWorkEntries || 0}
                    </h3>
                    <p className="mt-2 text-xs text-indigo-600">
                      Completed work entries
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-xl font-bold text-indigo-700">
                    #
                  </div>
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-indigo-100">
                  <div className="h-full w-3/4 rounded-full bg-indigo-600" />
                </div>
              </Card>
            </div>

            {/* Revenue Chart */}
            <Card className="!rounded-2xl !border-gray-100 !p-5 sm:!p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Revenue Overview
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Daily revenue performance for the selected period
                </p>
              </div>

              {revenueByDateData.length === 0 ? (
                <EmptyState
                  title="No revenue data available"
                  description="Try selecting a wider date range."
                />
              ) : (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={revenueByDateData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="#EDE9FE"
                      />
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#78716C" }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#78716C" }}
                        tickFormatter={(value) => `₹${value}`}
                        width={65}
                      />
                      <Tooltip
                        formatter={(value) => [
                          formatCurrency(value),
                          "Revenue",
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #EDE9FE",
                          boxShadow: "0 8px 24px rgba(76, 29, 149, 0.08)",
                          fontSize: 12,
                        }}
                        cursor={{ fill: "#F5F3FF" }}
                      />
                      <Bar
                        dataKey="revenue"
                        name="Revenue"
                        fill="#7C3AED"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={42}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            {/* Top Services */}
            <Card className="!rounded-2xl !border-gray-100 !p-5 sm:!p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Top Performing Services
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Services ranked by generated revenue
                </p>
              </div>

              {topServices.length === 0 ? (
                <EmptyState
                  title="No service data available"
                  description="Service performance will appear here when work entries are recorded."
                />
              ) : (
                <div className="space-y-5">
                  {topServices.map((service, index) => {
                    const percentage =
                      (Number(service.revenue || 0) /
                        highestServiceRevenue) *
                      100;

                    return (
                      <div key={service.service}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xs font-bold text-violet-700">
                              {index + 1}
                            </span>
                            <span className="truncate text-sm font-medium text-gray-800">
                              {service.service}
                            </span>
                          </div>

                          <span className="shrink-0 text-sm font-semibold text-gray-900">
                            {formatCurrency(service.revenue)}
                          </span>
                        </div>

                        <div className="ml-11 h-2 overflow-hidden rounded-full bg-violet-50">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
