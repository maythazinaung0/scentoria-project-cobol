import { useEffect, useState, useRef } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from 'recharts';
import { CalendarDays, RefreshCw, FileSpreadsheet, FileText, TrendingUp, ShoppingBag, DollarSign, Award, ChevronDown, Tag } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { supabase, formatMMK } from '../../lib/supabase';
import AdminLayout from './AdminLayout';
import { theme } from '../../theme';

type DayData = { day: string; revenue: number; count: number };
type BrandSale = { brand: string; total: number; items: number };

function todayStr() { return new Date().toISOString().slice(0, 10); }
function sevenDaysAgo() {
  const d = new Date();
  d.setDate(d.getDate() - 6);
  return d.toISOString().slice(0, 10);
}

const QUICK_RANGES = [
  { label: 'Today', getDates: () => ({ start: todayStr(), end: todayStr() }) },
  { label: 'Last 7 Days', getDates: () => ({ start: sevenDaysAgo(), end: todayStr() }) },
  {
    label: 'This Month', getDates: () => {
      const d = new Date();
      return { start: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`, end: todayStr() };
    },
  },
  {
    label: 'Last Month', getDates: () => {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1);
      const last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      return { start: d.toISOString().slice(0, 10), end: last.toISOString().slice(0, 10) };
    },
  },
];

function LineTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-nature-border rounded-xl p-3 text-xs shadow-xl">
      <p className="text-nature-muted mb-1.5 font-medium">{label}</p>
      <p className="font-semibold mb-0.5" style={{ color: '#016BA7' }}>{formatMMK(payload[0]?.value ?? 0)}</p>
      <p style={{ color: '#F86C1A' }}>{payload[1]?.value ?? 0} orders</p>
    </div>
  );
}

export default function AdminReports() {
  const [startDate, setStartDate] = useState(sevenDaysAgo());
  const [endDate, setEndDate] = useState(todayStr());
  const [activeQuick, setActiveQuick] = useState('Last 7 Days');
  const [dayData, setDayData] = useState<DayData[]>([]);
  const [brandData, setBrandData] = useState<BrandSale[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  function applyQuick(label: string, getDates: () => { start: string; end: string }) {
    const { start, end } = getDates();
    setStartDate(start); setEndDate(end); setActiveQuick(label);
    generateReport(start, end);
  }

  function exportExcel() {
    const summary = [
      ['Sales Report', theme.brand.name],
      ['Period', rangeLabel],
      ['Generated', new Date().toLocaleString()],
      [],
      ['SUMMARY'],
      ['Total Revenue (MMK)', totalRevenue],
      ['Total Orders', totalOrders],
      ['Total Items Sold', totalItems],
      ['Brands Sold', brandData.length],
      ['Top Brand', brandData[0]?.brand ?? '—'],
      [],
      ['DAILY REVENUE'],
      ['Date', 'Revenue (MMK)', 'Orders'],
      ...dayData.map(d => [d.day, d.revenue, d.count]),
      [],
      ['BRAND BREAKDOWN'],
      ['Brand', 'Items Sold', 'Revenue (MMK)'],
      ...brandData.map(b => [b.brand, b.items, b.total]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(summary);
    ws['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 15 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');
    XLSX.writeFile(wb, `${theme.brand.name}_Sales_Report_${startDate}_${endDate}.xlsx`);
  }

  function exportPDF() {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();

    doc.setFillColor(74, 104, 56);
    doc.rect(0, 0, pageW, 38, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(theme.brand.name, 14, 16);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(245, 240, 232);
    doc.text('Sales Report', 14, 23);
    doc.text(`Period: ${rangeLabel}`, 14, 30);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 36);

    doc.setTextColor(44, 53, 39);
    let y = 48;
    const summaryItems = [
      { label: 'Total Revenue', value: formatMMK(totalRevenue) },
      { label: 'Total Orders', value: String(totalOrders) },
      { label: 'Items Sold', value: String(totalItems) },
      { label: 'Brands Sold', value: String(brandData.length) },
    ];
    const boxW = (pageW - 28 - 9) / 4;
    summaryItems.forEach((item, i) => {
      const x = 14 + i * (boxW + 3);
      doc.setFillColor(245, 240, 232);
      doc.roundedRect(x, y, boxW, 18, 2, 2, 'F');
      doc.setTextColor(107, 117, 101);
      doc.setFontSize(7);
      doc.text(item.label.toUpperCase(), x + 3, y + 6);
      doc.setTextColor(74, 104, 56);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(item.value, x + 3, y + 14);
      doc.setFont('helvetica', 'normal');
    });
    y += 26;

    if (brandData.length > 0) {
      doc.setTextColor(74, 104, 56);
      doc.setFontSize(9);
      doc.text('TOP BRAND', 14, y);
      y += 4;
      autoTable(doc, {
        startY: y,
        head: [['Brand', 'Items', 'Revenue (MMK)']],
        body: brandData.slice(0, 5).map(b => [b.brand, b.items, formatMMK(b.total)]),
        styles: { fontSize: 8, cellPadding: 3, textColor: [44, 53, 39] },
        headStyles: { fillColor: [232, 224, 213], textColor: [74, 104, 56], fontStyle: 'bold', fontSize: 7 },
        alternateRowStyles: { fillColor: [251, 248, 243] },
        bodyStyles: { fillColor: [255, 255, 255] },
        columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
        margin: { left: 14, right: 14 },
      });
    }

    const afterBrand = (doc as any).lastAutoTable?.finalY ?? y + 8;
    doc.setTextColor(74, 104, 56);
    doc.setFontSize(9);
    doc.text('DAILY REVENUE', 14, afterBrand + 8);
    autoTable(doc, {
      startY: afterBrand + 12,
      head: [['Date', 'Revenue (MMK)', 'Orders']],
      body: dayData.map(d => [d.day, formatMMK(d.revenue), d.count]),
      styles: { fontSize: 8, cellPadding: 3, textColor: [44, 53, 39] },
      headStyles: { fillColor: [232, 224, 213], textColor: [74, 104, 56], fontStyle: 'bold', fontSize: 7 },
      alternateRowStyles: { fillColor: [251, 248, 243] },
      bodyStyles: { fillColor: [255, 255, 255] },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });

    const pageCount = (doc.internal as any).getNumberOfPages();
    for (let p = 1; p <= pageCount; p++) {
      doc.setPage(p);
      doc.setFontSize(7);
      doc.setTextColor(138, 149, 133);
      doc.text(`${theme.brand.name} — Confidential`, 14, doc.internal.pageSize.getHeight() - 8);
      doc.text(`Page ${p} of ${pageCount}`, pageW - 14, doc.internal.pageSize.getHeight() - 8, { align: 'right' });
    }

    doc.save(`${theme.brand.name}_Sales_Report_${startDate}_${endDate}.pdf`);
  }

  async function generateReport(start = startDate, end = endDate) {
    if (start > end) return;
    setLoading(true);

    const { data: orders } = await supabase
      .from('orders')
      .select('id, total_amount, status, created_at, order_items(*)')
      .gte('created_at', `${start}T00:00:00.000Z`)
      .lte('created_at', `${end}T23:59:59.999Z`)
      .neq('status', 'cancelled');

    if (!orders || orders.length === 0) {
      setDayData([]);
      setBrandData([]);
      setTotalRevenue(0);
      setTotalOrders(0);
      setTotalItems(0);
      setLoading(false);
      setGenerated(true);
      return;
    }

    const dayMap: Record<string, { revenue: number; count: number }> = {};
    const brandMap: Record<string, { total: number; items: number }> = {};
    let rev = 0;
    let itemCount = 0;

    for (const order of orders) {
      rev += order.total_amount;
      const dayKey = order.created_at.slice(0, 10);
      if (!dayMap[dayKey]) dayMap[dayKey] = { revenue: 0, count: 0 };
      dayMap[dayKey].revenue += order.total_amount;
      dayMap[dayKey].count += 1;

      for (const item of (order.order_items ?? []) as any[]) {
        const b = item.brand ?? 'Unknown';
        if (!brandMap[b]) brandMap[b] = { total: 0, items: 0 };
        brandMap[b].total += item.unit_price * item.quantity;
        brandMap[b].items += item.quantity;
        itemCount += item.quantity;
      }
    }

    const days: DayData[] = [];
    const cursor = new Date(start + 'T12:00:00');
    const endD = new Date(end + 'T12:00:00');
    while (cursor <= endD) {
      const key = cursor.toISOString().slice(0, 10);
      days.push({
        day: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: dayMap[key]?.revenue ?? 0,
        count: dayMap[key]?.count ?? 0,
      });
      cursor.setDate(cursor.getDate() + 1);
    }

    const brands = Object.entries(brandMap)
      .map(([brand, v]) => ({ brand, ...v }))
      .sort((a, b) => b.total - a.total);

    setDayData(days);
    setBrandData(brands);
    setTotalRevenue(rev);
    setTotalOrders(orders.length);
    setTotalItems(itemCount);
    setLoading(false);
    setGenerated(true);
  }

  useEffect(() => {
    generateReport();
  }, []);

  const rangeLabel =
    startDate === endDate
      ? new Date(startDate + 'T12:00:00').toLocaleDateString('en-US', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : `${new Date(startDate + 'T12:00:00').toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })} — ${new Date(endDate + 'T12:00:00').toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}`;

  return (
    <AdminLayout>
      <div className="text-nature-dark space-y-6" ref={printRef}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-nature-dark">Sales Report</h1>
            <p className="text-nature-muted text-sm mt-0.5">Revenue breakdown by date range</p>
          </div>
          <div className="relative">
            <button
              onClick={() => setExportOpen((v) => !v)}
              disabled={!generated || dayData.length === 0}
              className="flex items-center gap-2 border border-nature-border hover:border-nature-olive/50 disabled:opacity-40 text-nature-muted hover:text-nature-olive text-xs px-4 py-2 rounded-lg transition-colors"
            >
              Export <ChevronDown className="w-3 h-3" />
            </button>
            {exportOpen && (
              <div className="absolute right-0 top-full mt-1 bg-nature-card border border-nature-border rounded-xl shadow-xl z-20 min-w-44 overflow-hidden">
                <button
                  onClick={() => {
                    exportExcel();
                    setExportOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-nature-charcoal hover:bg-nature-sage/20 hover:text-nature-olive transition-colors text-left"
                >
                  <FileSpreadsheet className="w-4 h-4 text-nature-olive" /> Save as Excel
                </button>
                <button
                  onClick={() => {
                    exportPDF();
                    setExportOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-nature-charcoal hover:bg-nature-sage/20 hover:text-nature-olive transition-colors text-left"
                >
                  <FileText className="w-4 h-4 text-nature-olive" /> Save as PDF
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-nature-card border border-nature-border rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {QUICK_RANGES.map(({ label, getDates }) => (
              <button
                key={label}
                onClick={() => applyQuick(label, getDates)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  activeQuick === label
                    ? 'bg-nature-sage/30 border-nature-olive/40 text-nature-olive'
                    : 'border-nature-border text-nature-muted hover:border-nature-tan hover:text-nature-charcoal'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="block text-nature-muted text-xs tracking-wider mb-1.5">Start Date</label>
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setActiveQuick('');
                }}
                className="bg-nature-parchment border border-nature-border focus:border-nature-olive/50 rounded-lg px-4 py-2.5 text-nature-dark text-sm outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-nature-muted text-xs tracking-wider mb-1.5">End Date</label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={todayStr()}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setActiveQuick('');
                }}
                className="bg-nature-parchment border border-nature-border focus:border-nature-olive/50 rounded-lg px-4 py-2.5 text-nature-dark text-sm outline-none transition-colors"
              />
            </div>
            <button
              onClick={() => generateReport()}
              disabled={loading || startDate > endDate}
              className="flex items-center gap-2 bg-nature-olive hover:bg-nature-olive-dark disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-xl text-sm tracking-wider transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> GENERATE
            </button>
            {generated && (
              <p className="text-nature-muted text-xs flex items-center gap-1.5">
                <CalendarDays className="w-3 h-3" /> {rangeLabel}
              </p>
            )}
          </div>
          {startDate > endDate && <p className="text-red-400 text-xs">Start date cannot be after end date.</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              label: 'Total Revenue',
              value: formatMMK(totalRevenue),
              icon: DollarSign,
              accent: '#016BA7',
              bg: '#EBF5FB',
              border: '#BFD9EC',
              sub: 'Non-cancelled orders',
            },
            {
              label: 'Orders',
              value: totalOrders,
              icon: ShoppingBag,
              accent: '#009996',
              bg: '#E6F5F5',
              border: '#99D6D5',
              sub: 'In selected range',
            },
            {
              label: 'Items Sold',
              value: totalItems,
              icon: TrendingUp,
              accent: '#A8D435',
              bg: '#F2F9E6',
              border: '#D0ECA0',
              sub: 'Across all products',
            },
            {
              label: 'Brands Sold',
              value: brandData.length,
              icon: Tag,
              accent: '#F86C1A',
              bg: '#FEF0E8',
              border: '#FAC8A3',
              sub: 'Unique brands',
            },
            {
              label: 'Top Brand',
              value: brandData[0]?.brand ?? '—',
              icon: Award,
              accent: '#1CACD8',
              bg: '#E8F7FC',
              border: '#9ADAEE',
              sub: brandData[0] ? formatMMK(brandData[0].total) : 'No sales data',
            },
          ].map(({ label, value, icon: Icon, accent, bg, border, sub }) => (
            <div key={label} className="rounded-2xl p-5 bg-white" style={{ border: `1px solid ${border}` }}>
              <div className="flex items-start justify-between mb-3">
                <p className="text-nature-muted text-xs tracking-wider uppercase">{label}</p>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: bg }}>
                  <Icon className="w-4 h-4" style={{ color: accent }} />
                </div>
              </div>
              <p className="font-serif text-2xl mb-1" style={{ color: accent }}>{value}</p>
              <p className="text-nature-muted text-xs">{sub}</p>
            </div>
          ))}
        </div>

        {dayData.length > 1 && (
          <div className="bg-white border border-nature-border rounded-2xl p-6">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#016BA7' }} />
                  <h2 className="text-sm font-semibold tracking-widest uppercase" style={{ color: '#016BA7' }}>Revenue Over Time</h2>
                </div>
                <p className="text-nature-muted text-xs">{rangeLabel}</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-0.5 rounded" style={{ background: '#016BA7' }} />
                  <span className="text-nature-muted">Revenue</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-0.5 rounded border-t-2 border-dashed" style={{ borderColor: '#F86C1A' }} />
                  <span className="text-nature-muted">Orders</span>
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={dayData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="lineRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#016BA7" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#016BA7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E0D8CC" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#6B7565', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  yAxisId="left"
                  tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fill: '#6B7565', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={38}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#6B7565', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip content={<LineTooltip />} />
                <Legend
                  formatter={(val) => (
                    <span style={{ color: val === 'Revenue' ? '#016BA7' : '#F86C1A', fontSize: 11 }}>{val}</span>
                  )}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  stroke="#016BA7"
                  strokeWidth={3}
                  dot={{ fill: '#016BA7', r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#016BA7', stroke: '#fff', strokeWidth: 2 }}
                  name="Revenue"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="count"
                  stroke="#F86C1A"
                  strokeWidth={3}
                  dot={{ fill: '#F86C1A', r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#F86C1A', stroke: '#fff', strokeWidth: 2 }}
                  name="Orders"
                  strokeDasharray="5 3"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {brandData.length > 0 && (
          <div className="bg-white border border-nature-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-nature-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: '#009996' }} />
                <h3 className="text-sm font-semibold tracking-widest uppercase" style={{ color: '#009996' }}>Top Brands</h3>
              </div>
              <span className="text-nature-muted text-xs">{rangeLabel}</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-nature-border">
                  <th className="text-left text-nature-muted text-xs tracking-wider px-6 py-3">RANK</th>
                  <th className="text-left text-nature-muted text-xs tracking-wider px-6 py-3">BRAND</th>
                  <th className="text-right text-nature-muted text-xs tracking-wider px-6 py-3 hidden sm:table-cell">ITEMS</th>
                  <th className="text-right text-nature-muted text-xs tracking-wider px-6 py-3">REVENUE (MMK)</th>
                </tr>
              </thead>
              <tbody>
                {brandData.slice(0, 10).map((row, idx) => (
                  <tr key={row.brand} className="border-b border-nature-border/50 last:border-0 hover:bg-nature-parchment/50 transition-colors">
                    <td className="px-6 py-3">
                      <span
                        className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold text-white"
                        style={{
                          background: idx === 0 ? '#016BA7' : idx === 1 ? '#009996' : idx === 2 ? '#1CACD8' : '#D5CDBD',
                          color: idx >= 3 ? '#6B7565' : 'white',
                        }}
                      >
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <span className="text-nature-dark font-medium">{row.brand}</span>
                    </td>
                    <td className="px-6 py-3 text-nature-muted text-right hidden sm:table-cell">{row.items}</td>
                    <td className="px-6 py-3 text-right">
                      <span className="font-semibold" style={{ color: '#016BA7' }}>{formatMMK(row.total)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {brandData.length > 10 && (
              <div className="px-6 py-3 border-t border-nature-border text-nature-muted text-xs">
                Showing top 10 of {brandData.length} brands
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
