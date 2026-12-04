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

const Reports = () => {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const revenueByDateData = summary
    ? Object.entries(summary.revenueByDate).map(([date, revenue]) => ({ date, revenue }))
    : [];

  return (
    <Layout>
      <h1 className="text-2xl font-serif font-semibold text-ink mb-8">Reports</h1>

      <Card className="mb-6">
        <form onSubmit={handleFilter} className="flex flex-wrap items-end gap-4">
          <Input label="Start Date" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          <Input label="End Date" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          <Button type="submit">Filter</Button>
          <Button type="button" variant="secondary" onClick={clearFilter}>
            Clear
          </Button>
        </form>
      </Card>

      {loading || !summary ? (
        <p className="text-ink-faint text-sm">Loading report...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <Card variant="highlight">
              <p className="text-sm text-primary-100">Total Revenue</p>
              <p className="text-2xl font-serif font-semibold mt-1">₹{summary.totalRevenue.toFixed(2)}</p>
            </Card>
            <Card>
              <p className="text-sm text-ink-faint">Total Work Entries</p>
              <p className="text-2xl font-serif font-semibold mt-1 text-ink">{summary.totalWorkEntries}</p>
            </Card>
          </div>

          <Card className="mb-6">
            <h2 className="font-medium text-ink mb-4">Revenue by Date</h2>
            {revenueByDateData.length === 0 ? (
              <EmptyState title="No data for this period" description="Try widening the date range." />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={revenueByDateData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3E2DE" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#8B8B8F" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#8B8B8F" }} />
                  <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#E3E2DE", fontSize: 13 }} />
                  <Bar dataKey="revenue" fill="#0B5D4D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card>
            <h2 className="font-medium text-ink mb-4">Top Services</h2>
            {summary.topServices.length === 0 ? (
              <EmptyState title="No data for this period" description="Try widening the date range." />
            ) : (
              <ul className="divide-y divide-line">
                {summary.topServices.map((s) => (
                  <li key={s.service} className="flex justify-between py-2.5 text-sm">
                    <span className="text-ink-soft">{s.service}</span>
                    <span className="font-medium text-ink">₹{s.revenue.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </Layout>
  );
};

export default Reports;
