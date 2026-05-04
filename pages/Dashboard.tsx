import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, AlertTriangle, XCircle, DollarSign, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import api from '../lib/api';

interface DashData {
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalInventoryValue: number;
  lowStockItems: { _id: string; name: string; sku: string; quantity: number; reorderLevel: number }[];
  recentActivity: { _id: string; productName: string; changeType: string; quantityChanged: number; createdAt: string; performedBy?: { name: string } }[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard')
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading dashboard...</div>;
  if (error) return <div className="text-red-600 p-4">{error}</div>;
  if (!data) return null;

  const stats = [
    { label: 'Total Products', value: data.totalProducts, icon: Package, color: 'bg-blue-50 text-blue-600', border: 'border-blue-100' },
    { label: 'Low Stock Items', value: data.lowStockCount, icon: AlertTriangle, color: 'bg-amber-50 text-amber-600', border: 'border-amber-100', link: '/products?stock=low' },
    { label: 'Out of Stock', value: data.outOfStockCount, icon: XCircle, color: 'bg-red-50 text-red-600', border: 'border-red-100', link: '/products?stock=out' },
    { label: 'Total Value', value: `$${data.totalInventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: DollarSign, color: 'bg-emerald-50 text-emerald-600', border: 'border-emerald-100' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Warehouse inventory overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, border, link }) => {
          const card = (
            <div className={`bg-white border ${border} rounded-xl p-5 flex items-center gap-4 hover:shadow-md transition-shadow`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={22} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </div>
          );
          return link ? <Link key={label} to={link}>{card}</Link> : <div key={label}>{card}</div>;
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" />
              <h2 className="font-semibold text-slate-800">Low Stock Alerts</h2>
            </div>
            <Link to="/products?stock=low" className="text-xs text-blue-600 hover:text-blue-800 font-medium">View all</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {data.lowStockItems.length === 0 ? (
              <p className="px-6 py-8 text-center text-slate-400 text-sm">All products are adequately stocked</p>
            ) : (
              data.lowStockItems.map(item => (
                <div key={item._id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.sku}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                      {item.quantity} / {item.reorderLevel}
                    </span>
                    <p className="text-xs text-slate-400 mt-0.5">qty / reorder</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-blue-500" />
              <h2 className="font-semibold text-slate-800">Recent Activity</h2>
            </div>
            <Link to="/stock" className="text-xs text-blue-600 hover:text-blue-800 font-medium">View logs</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {data.recentActivity.length === 0 ? (
              <p className="px-6 py-8 text-center text-slate-400 text-sm">No recent activity</p>
            ) : (
              data.recentActivity.map(log => (
                <div key={log._id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center ${log.changeType === 'IN' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                      {log.changeType === 'IN'
                        ? <TrendingUp size={14} className="text-emerald-600" />
                        : <TrendingDown size={14} className="text-red-600" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{log.productName}</p>
                      <p className="text-xs text-slate-400">{log.performedBy?.name || 'System'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-semibold ${log.changeType === 'IN' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {log.changeType === 'IN' ? '+' : '-'}{log.quantityChanged}
                    </span>
                    <p className="text-xs text-slate-400">{new Date(log.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
