import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Plus, Minus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../lib/api';

interface Product { _id: string; name: string; sku: string; quantity: number }
interface Log {
  _id: string; productName: string; productSku: string;
  changeType: 'IN' | 'OUT'; quantityChanged: number;
  quantityBefore: number; quantityAfter: number;
  note?: string; createdAt: string; performedBy?: { name: string };
}

export default function StockMovement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState<'IN' | 'OUT' | null>(null);
  const [form, setForm] = useState({ productId: '', quantity: 1, note: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchLogs = () => {
    setLoading(true);
    api.get('/stock/logs', { params: { type: typeFilter, page, limit: 20 } })
      .then(r => { setLogs(r.data.logs); setTotal(r.data.total); setPages(r.data.pages); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLogs(); }, [typeFilter, page]);
  useEffect(() => { api.get('/products', { params: { limit: 200 } }).then(r => setProducts(r.data.products)); }, []);

  const openModal = (type: 'IN' | 'OUT') => {
    setShowModal(type); setForm({ productId: '', quantity: 1, note: '' }); setError('');
  };

  const handleSubmit = async () => {
    if (!form.productId || form.quantity < 1) { setError('Please select a product and enter a valid quantity'); return; }
    setSaving(true); setError('');
    try {
      const endpoint = showModal === 'IN' ? '/stock/add' : '/stock/remove';
      await api.post(endpoint, form);
      setShowModal(null);
      fetchLogs();
      api.get('/products', { params: { limit: 200 } }).then(r => setProducts(r.data.products));
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message : null;
      setError(msg || 'Failed to update stock');
    } finally { setSaving(false); }
  };

  const selectedProduct = products.find(p => p._id === form.productId);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Stock Movement</h1>
          <p className="text-slate-500 text-sm mt-1">{total} transactions recorded</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openModal('IN')} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <Plus size={16} /> Stock In
          </button>
          <button onClick={() => openModal('OUT')} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <Minus size={16} /> Stock Out
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'IN', 'OUT'] as const).map(t => (
          <button
            key={t}
            onClick={() => { setTypeFilter(t); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${typeFilter === t ? (t === 'IN' ? 'bg-emerald-600 text-white' : t === 'OUT' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white') : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            {t === 'all' ? 'All' : t === 'IN' ? 'Stock In' : 'Stock Out'}
          </button>
        ))}
      </div>

      {/* Log table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Type', 'Product', 'SKU', 'Changed', 'Before', 'After', 'Note', 'By', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={9} className="text-center py-12 text-slate-400">Loading...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-12 text-slate-400">No stock movements yet</td></tr>
              ) : logs.map(log => (
                <tr key={log._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${log.changeType === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {log.changeType === 'IN' ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {log.changeType}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800 max-w-[140px] truncate">{log.productName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{log.productSku}</td>
                  <td className={`px-4 py-3 font-bold ${log.changeType === 'IN' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {log.changeType === 'IN' ? '+' : '-'}{log.quantityChanged}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{log.quantityBefore}</td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{log.quantityAfter}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-[120px] truncate">{log.note || '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{log.performedBy?.name || 'System'}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500">Page {page} of {pages}</p>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40"><ChevronLeft size={16} /></button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      {/* Stock Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${showModal === 'IN' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                  {showModal === 'IN' ? <TrendingUp size={15} className="text-emerald-600" /> : <TrendingDown size={15} className="text-red-600" />}
                </div>
                <h2 className="text-lg font-semibold text-slate-800">{showModal === 'IN' ? 'Add Stock (IN)' : 'Remove Stock (OUT)'}</h2>
              </div>
              <button onClick={() => setShowModal(null)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Product *</label>
                <select value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select a product...</option>
                  {products.map(p => <option key={p._id} value={p._id}>{p.name} ({p.sku}) — {p.quantity} in stock</option>)}
                </select>
              </div>
              {selectedProduct && showModal === 'OUT' && (
                <div className="bg-slate-50 rounded-lg px-3 py-2 text-sm text-slate-600">
                  Current stock: <strong className="text-slate-800">{selectedProduct.quantity}</strong> units
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Quantity *</label>
                <input type="number" min={1} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Note (optional)</label>
                <input value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="e.g. Restock delivery, Customer order #123" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
              <button onClick={() => setShowModal(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button
                onClick={handleSubmit} disabled={saving}
                className={`px-4 py-2 text-sm disabled:opacity-60 text-white rounded-lg transition-colors font-medium ${showModal === 'IN' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}
              >
                {saving ? 'Updating...' : showModal === 'IN' ? 'Add Stock' : 'Remove Stock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
