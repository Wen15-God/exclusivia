import React, { useState, useMemo, useEffect } from 'react';
import { Region, Customer } from '../types';
import { db } from '../services/db';
import { Search, Users, Phone, Mail, Calendar, MoreHorizontal, Plus, Filter, X, Loader2, Cloud, CloudOff } from 'lucide-react';

const CustomerDatabase: React.FC = () => {
  const [activeRegion, setActiveRegion] = useState<Region>(Region.AU);
  const [searchQuery, setSearchQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCloud, setIsCloud] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', company: '', region: Region.AU, status: 'Active' as Customer['status'] });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsCloud(db.isConfigured());
    const unsubscribe = db.subscribeToCustomers((data) => { setCustomers(data); setLoading(false); });
    return () => unsubscribe();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchesRegion = c.region === activeRegion;
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.email.toLowerCase().includes(searchQuery.toLowerCase()) || c.company?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesRegion && matchesSearch;
    });
  }, [activeRegion, searchQuery, customers]);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await db.addCustomer({ ...formData, lastOrderDate: new Date().toISOString().split('T')[0] });
      setIsAddModalOpen(false);
      setFormData({ name: '', email: '', phone: '', company: '', region: activeRegion, status: 'Active' });
    } catch (error) { console.error(error); } finally { setIsSubmitting(false); }
  };

  const getStatusColor = (status: string) => {
    switch (status) { case 'Active': return 'bg-emerald-100 text-emerald-700'; case 'Lead': return 'bg-amber-100 text-amber-700'; default: return 'bg-slate-100 text-slate-500'; }
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 lg:p-6 max-w-7xl mx-auto bg-slate-50/50 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200"><Users className="w-5 h-5 text-white" /></div>
          <div><h2 className="text-lg font-bold text-slate-800 leading-tight flex items-center gap-2">Customer Database {isCloud ? <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800"><Cloud className="w-3 h-3 mr-1" /> Cloud Sync</span> : <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500"><CloudOff className="w-3 h-3 mr-1" /> Local Mode</span>}</h2><p className="text-xs text-slate-500 font-medium">Manage clients across regions</p></div>
        </div>
        <div className="flex p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
          {[Region.AU, Region.SG].map(r => (
             <button key={r} onClick={() => setActiveRegion(r)} className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeRegion === r ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{r === Region.AU ? 'Australia 🇦🇺' : 'Singapore 🇸🇬'}</button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 shrink-0">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-base" /></div>
        <div className="flex gap-3">
          <button className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-600 flex items-center gap-2 text-sm font-medium"><Filter className="w-4 h-4" /><span className="hidden sm:inline">Filter</span></button>
          <button onClick={() => { setFormData(prev => ({ ...prev, region: activeRegion })); setIsAddModalOpen(true); }} className="px-4 py-3 bg-indigo-600 text-white rounded-xl flex items-center gap-2 text-sm font-bold shadow-lg shadow-indigo-200"><Plus className="w-4 h-4" /><span className="hidden sm:inline">Add Customer</span></button>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        {loading ? <div className="flex-1 flex items-center justify-center"><Loader2 className="w-8 h-8 text-indigo-600 animate-spin" /></div> : filteredCustomers.length === 0 ? <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400"><Users className="w-8 h-8 text-slate-300 mb-2" />No customers found.</div> : (
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/50 border-b border-slate-100 sticky top-0 z-10 backdrop-blur-sm">
                <tr><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Name / Company</th><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase hidden sm:table-cell">Contact</th><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Status</th><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right hidden sm:table-cell">Last Order</th><th className="px-6 py-4"></th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">{c.name.charAt(0).toUpperCase()}</div><div><div className="font-semibold text-slate-800 text-sm">{c.name}</div>{c.company && <div className="text-xs text-slate-500">{c.company}</div>}</div></div></td>
                    <td className="px-6 py-4 hidden sm:table-cell"><div className="flex flex-col gap-1 text-xs text-slate-600"><div><Mail className="w-3 h-3 inline mr-1" /> {c.email}</div><div><Phone className="w-3 h-3 inline mr-1" /> {c.phone}</div></div></td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${getStatusColor(c.status)}`}>{c.status}</span></td>
                    <td className="px-6 py-4 text-right hidden sm:table-cell"><div className="text-sm text-slate-600 font-medium">{c.lastOrderDate}</div></td>
                    <td className="px-6 py-4 text-right"><button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><MoreHorizontal className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100"><h3 className="text-lg font-bold text-slate-800">Add New Customer</h3><button onClick={() => setIsAddModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button></div>
            <form onSubmit={handleAddCustomer} className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Full Name</label><input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-indigo-500" /></div>
              <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Company</label><input type="text" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-indigo-500" /></div>
              <div className="grid grid-cols-2 gap-4"><div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Email</label><input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-indigo-500" /></div><div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Phone</label><input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-indigo-500" /></div></div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Region</label><select value={formData.region} onChange={e => setFormData({...formData, region: e.target.value as Region})} className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-lg outline-none"><option value={Region.AU}>Australia 🇦🇺</option><option value={Region.SG}>Singapore 🇸🇬</option></select></div>
                 <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase">Status</label><select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as Customer['status']})} className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-lg outline-none"><option value="Active">Active</option><option value="Lead">Lead</option><option value="Inactive">Inactive</option></select></div>
              </div>
              <div className="pt-4 flex gap-3"><button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold">Cancel</button><button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:bg-indigo-700 flex items-center justify-center gap-2">{isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />} Save Customer</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDatabase;