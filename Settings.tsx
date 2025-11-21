import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Settings as SettingsIcon, Save, Database, Trash2, AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';

const Settings: React.FC = () => {
  const [configInput, setConfigInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setIsConnected(db.isConfigured());
    const existing = localStorage.getItem('salespilot_firebase_config');
    if (existing) setConfigInput(existing);
  }, []);

  const cleanInput = (input: string) => {
    try {
      let clean = input.replace(/const\s+firebaseConfig\s*=\s*/, '').replace(/;$/, '');
      clean = clean.replace(/(\w+)(?=\s*:)/g, '"$1"');
      clean = clean.replace(/'/g, '"');
      clean = clean.replace(/,\s*}/g, '}');
      return clean;
    } catch (e) { return input; }
  };

  const handleSave = async () => {
    setError(null);
    const cleanedJson = cleanInput(configInput);
    try {
        const success = await db.saveConfig(cleanedJson);
        if (success) window.location.reload();
        else setError("Could not read configuration. Please ensure you copied the text inside the { curly brackets }.");
    } catch (e) { setError("Failed to save configuration."); }
  };

  const handleDisconnect = () => {
    if (confirm("Are you sure? This will switch back to local storage on this device.")) db.clearConfig();
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 lg:p-6 max-w-4xl mx-auto bg-slate-50/50 overflow-y-auto">
      <div className="flex items-center gap-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="p-2.5 bg-slate-800 rounded-xl shadow-lg"><SettingsIcon className="w-5 h-5 text-white" /></div>
        <div><h2 className="text-lg font-bold text-slate-800 leading-tight">App Settings</h2><p className="text-xs text-slate-500 font-medium">Configure Synchronization</p></div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
         <div className="flex items-center gap-2 mb-6"><Database className="w-5 h-5 text-indigo-600" /><h3 className="text-base font-bold text-slate-800">Database Connection</h3></div>

         {isConnected ? (
             <div className="mb-6 bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-start gap-3">
                 <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
                 <div><h4 className="text-sm font-bold text-emerald-800">Cloud Sync Active</h4><p className="text-xs text-emerald-700 mt-1">Data is syncing via Google Firebase.</p><button onClick={handleDisconnect} className="mt-3 text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Disconnect Database</button></div>
             </div>
         ) : (
             <div className="mb-6 bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-start gap-3">
                 <AlertCircle className="w-5 h-5 text-slate-400 mt-0.5" />
                 <div><h4 className="text-sm font-bold text-slate-700">Local Mode Active</h4><p className="text-xs text-slate-500 mt-1">Data is stored on this device only. Paste Firebase config to sync.</p></div>
             </div>
         )}

         <div className="space-y-3">
             <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">Paste Firebase Config Here</label>
                <button onClick={() => setShowHelp(!showHelp)} className="text-[10px] text-indigo-600 font-medium flex items-center gap-1 hover:text-indigo-800"><HelpCircle className="w-3 h-3" /> {showHelp ? "Hide Guide" : "Where do I get this?"}</button>
             </div>

             {showHelp && (
               <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2 animate-in fade-in slide-in-from-top-2">
                 <p className="font-bold text-slate-700">Steps:</p>
                 <ol className="list-decimal list-inside space-y-1 text-slate-600"><li>Go to <b>console.firebase.google.com</b></li><li>Create project "SalesPilot"</li><li>Create <b>Firestore Database</b> (Test Mode)</li><li>Go to Project Settings {'>'} General {'>'} Create Web App</li><li>Copy the <code>firebaseConfig</code> object.</li></ol>
               </div>
             )}

             <textarea value={configInput} onChange={(e) => setConfigInput(e.target.value)} placeholder={`{ apiKey: "...", projectId: "..." }`} className="w-full h-48 bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-xs text-slate-600 outline-none resize-none focus:border-indigo-500" />
         </div>

         {error && <div className="mt-4 p-3 bg-red-50 text-red-600 text-xs font-medium rounded-lg border border-red-100 flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</div>}

         <div className="mt-6 flex justify-end"><button onClick={handleSave} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 flex items-center gap-2 transition-all active:scale-95"><Save className="w-4 h-4" /> Save & Connect</button></div>
      </div>
    </div>
  );
};

export default Settings;