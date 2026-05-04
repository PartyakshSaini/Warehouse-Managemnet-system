import { useEffect, useState } from 'react';
import { Plus, CreditCard as Edit2, Trash2, Truck, Mail, Phone, MapPin, User, X } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface Supplier {
  _id: string; name: string; email?: string; phone?: string;
  address?: string; contactPerson?: string; createdAt: string;
}

const EMPTY_FORM = { name: '', email: '', phone: '', address: '', contactPerson: '' };

export default function Suppliers() {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchSuppliers = () => {
    setLoading(true);
    api.get('/suppliers').then(r => setSuppliers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setError(''); setShowModal(true); };
  const openEdit = (s: Supplier) => {
    setEditing(s);
    setForm({ name: s.name, email: s.email || '', phone: s.phone || '', address: s.address || '', contactPerson: s.contactPerson || '' });
    setError(''); setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name) { setError('Supplier name is required'); return; }
    setSaving(true); setError('');
    try {
      if (editing) await api.put(`/suppliers/${editing._id}`, form);
      else await api.post('/suppliers', form);
      setShowModal(false); fetchSuppliers();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message : null;
      setError(msg || 'Failed to save supplier');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    try { await api.delete(`/suppliers/${id}`); setDeleteId(null); fetchSuppliers(); }
    catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message : null;
      alert(msg || 'Failed to delete supplier');
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Suppliers</h1>
          <p className="text-slate-500 text-sm mt-1">{suppliers.length} suppliers registered</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} /> Add Supplier
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading...</div>
      ) : suppliers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl py-16 text-center">
          <Truck size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-400">No suppliers yet. Add your first supplier.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {suppliers.map(s => (
            <div key={s._id} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Truck size={18} className="text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-slate-800">{s.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(s)} className="p-1.5 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"><Edit2 size={14} /></button>
                  {user?.role === 'admin' && <button onClick={() => setDeleteId(s._id)} className="p-1.5 hover:bg-red-100 text-red-600 rounded-lg transition-colors"><Trash2 size={14} /></button>}
                </div>
              </div>
              <div className="space-y-2">
                {s.contactPerson && <div className="flex items-center gap-2 text-sm text-slate-600"><User size={13} className="text-slate-400 shrink-0" />{s.contactPerson}</div>}
                {s.email && <div className="flex items-center gap-2 text-sm text-slate-600"><Mail size={13} className="text-slate-400 shrink-0" /><span className="truncate">{s.email}</span></div>}
                {s.phone && <div className="flex items-center gap-2 text-sm text-slate-600"><Phone size={13} className="text-slate-400 shrink-0" />{s.phone}</div>}
                {s.address && <div className="flex items-center gap-2 text-sm text-slate-600"><MapPin size={13} className="text-slate-400 shrink-0" /><span className="truncate">{s.address}</span></div>}
              </div>
              <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-slate-100">Added {new Date(s.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800">{editing ? 'Edit Supplier' : 'Add Supplier'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>}
              {[
                { label: 'Company Name *', key: 'name', placeholder: 'Acme Corp.' },
                { label: 'Contact Person', key: 'contactPerson', placeholder: 'Jane Doe' },
                { label: 'Email', key: 'email', placeholder: 'contact@supplier.com' },
                { label: 'Phone', key: 'phone', placeholder: '+1-555-0100' },
                { label: 'Address', key: 'address', placeholder: '123 Main St, City' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                  <input value={form[key as keyof typeof form]} onChange={set(key)} placeholder={placeholder} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg transition-colors font-medium">
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Supplier'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Delete Supplier</h3>
            <p className="text-sm text-slate-500 mb-6">Suppliers with linked products cannot be deleted. Reassign products first.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
