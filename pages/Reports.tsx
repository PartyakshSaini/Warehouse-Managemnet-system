import { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Download, TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';
import api from '../lib/api';

interface CategoryData { category: string; count: number; value: number }
interface DailyData { date: string; in: number; out: number }
interface MostMoved { name: string; sku: string; in: number; out: number; total: number }

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function Reports() {
  const [invData, setInvData] = useState<{ byCategory: CategoryData[]; totalValue: number } | null>(null);
  const [movData, setMovData] = useState<{ daily: DailyData[]; mostMoved: MostMoved[]; totalIn: number; totalOut: number } | null>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/reports/inventory'),
      api.get('/reports/movement', { params: { days } }),
    ]).then(([inv, mov]) => {
      setInvData(inv.data);
      setMovData(mov.data);
    }).finally(() => setLoading(false));
  }, [days]);

  const handleExport = () => {
    const token = localStorage.getItem('token');
    const url = `http://localhost:5000/api/reports/export-csv`;
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.blob())
      .then(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'inventory_report.csv';
        a.click();
      });
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading reports...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Reports & Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Inventory insights and stock trends</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={days} onChange={e => setDays(parseInt(e.target.value))} className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <button onClick={handleExport} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Inventory Value', value: `$${(invData?.totalValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Categories', value: invData?.byCategory.length || 0, icon: BarChart3, color: 'text-blue-600 bg-blue-50' },
          { label: `Stock In (${days}d)`, value: movData?.totalIn || 0, icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50' },
          { label: `Stock Out (${days}d)`, value: movData?.totalOut || 0, icon: TrendingDown, color: 'text-red-600 bg-red-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
              <Icon size={18} />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Movement Trend */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Stock Movement Trend</h2>
          {!movData?.daily.length ? (
            <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No movement data for this period</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={movData.daily} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v, n) => [v, n === 'in' ? 'Stock In' : 'Stock Out']} labelFormatter={l => `Date: ${l}`} />
                <Line type="monotone" dataKey="in" stroke="#10b981" strokeWidth={2} dot={false} name="in" />
                <Line type="monotone" dataKey="out" stroke="#ef4444" strokeWidth={2} dot={false} name="out" />
                <Legend formatter={v => v === 'in' ? 'Stock In' : 'Stock Out'} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Distribution */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Inventory Value by Category</h2>
          {!invData?.byCategory.length ? (
            <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No category data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={invData.byCategory} dataKey="value" nameKey="category" cx="50%" cy="50%" outerRadius={70} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {invData.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v => [`$${Number(v).toFixed(2)}`, 'Value']} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category bar chart */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="font-semibold text-slate-800 mb-4">Products by Category</h2>
        {!invData?.byCategory.length ? (
          <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No data</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={invData.byCategory} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Products" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Most Moved Products */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Most Active Products (last {days} days)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['#', 'Product', 'SKU', 'Stock In', 'Stock Out', 'Total Movement'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!movData?.mostMoved.length ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">No movement data for this period</td></tr>
              ) : movData.mostMoved.map((item, i) => (
                <tr key={item.sku} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{item.sku}</td>
                  <td className="px-4 py-3 text-emerald-600 font-semibold">+{item.in}</td>
                  <td className="px-4 py-3 text-red-600 font-semibold">-{item.out}</td>
                  <td className="px-4 py-3 font-bold text-slate-800">{item.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
