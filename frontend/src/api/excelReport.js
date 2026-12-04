
import * as XLSX from "xlsx";

export const downloadExcelReport = (summary, period) => {
    const workbook = XLSX.utils.book_new();

    // Revenue and business summary
    const summaryData = [
        ["Beauty Salon - Business Report"],
        ["Report Period", period],
        [],
        ["Metric", "Amount"],
        ["Total Revenue", summary.totalRevenue],
        ["Total Expenses", summary.totalExpenses],
        ["Net Profit", summary.profit],
        ["Total Work Entries", summary.totalWorkEntries],
        [],
        ["Payment Method", "Amount"],
        ...Object.entries(summary.paymentMethodBreakdown || {}),
        [],
        ["Service", "Revenue"],
        ...(summary.topServices || []).map((service) => [
            service.service,
            service.revenue,
        ]),
        [],
        ["Date", "Revenue"],
        ...Object.entries(summary.revenueByDate || {}),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(summaryData);

    XLSX.utils.book_append_sheet(workbook, worksheet, "Business Report");

    const fileName = `beauty-salon-${period
        .toLowerCase()
        .replace(/\s+/g, "-")}-report.xlsx`;

    XLSX.writeFile(workbook, fileName);
};
