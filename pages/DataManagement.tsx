
import React, { useState } from 'react';
import { PlanningRow } from '../types';
import { fetchCsvData, getGoogleSheetCsvUrl, mapToPlanningRows, parseCsvText } from '../services/dataService';

interface DataManagementProps {
  onDataImport: (rows: PlanningRow[]) => void;
}

const DataManagement: React.FC<DataManagementProps> = ({ onDataImport }) => {
  const [sheetId, setSheetId] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleGoogleSheetImport = async () => {
    if (!sheetId) return;
    setLoading(true);
    setStatus('Connecting to Google Drive...');
    try {
      const url = getGoogleSheetCsvUrl(sheetId);
      const rawData = await fetchCsvData(url);
      const rows = mapToPlanningRows(rawData);
      onDataImport(rows);
      setStatus(`Success! Imported ${rows.length} rows.`);
    } catch (err) {
      console.error(err);
      setStatus('Failed to fetch sheet. Ensure it is public or shared.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setStatus('Parsing CSV file...');
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rawData = parseCsvText(text);
        const rows = mapToPlanningRows(rawData);
        onDataImport(rows);
        setStatus(`Success! Uploaded ${rows.length} rows.`);
      } catch (err) {
        setStatus('Error parsing CSV file.');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto space-y-10 animate-in slide-in-from-right-4 duration-500">
      <div>
        <h1 className="text-4xl font-black dark:text-white tracking-tight">Data Integrations</h1>
        <p className="text-slate-500 mt-2 font-medium">Sync your planning data from Google Sheets or legacy CSV exports.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Google Sheets Card */}
        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark p-8 rounded-3xl shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <span className="material-symbols-outlined text-3xl">grid_on</span>
            </div>
            <div>
              <h3 className="text-xl font-bold dark:text-white">Google Sheets</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Cloud Integration</p>
            </div>
          </div>
          
          <p className="text-sm text-slate-600 dark:text-slate-400">Paste your Spreadsheet ID to pull data directly. Ensure the sheet is public or shared via link.</p>
          
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Enter Spreadsheet ID..."
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-primary focus:border-primary dark:text-white"
              value={sheetId}
              onChange={(e) => setSheetId(e.target.value)}
            />
            <button 
              onClick={handleGoogleSheetImport}
              disabled={loading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-600 text-white font-black rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20"
            >
              {loading ? 'Syncing...' : 'Sync Now'}
            </button>
          </div>
        </div>

        {/* Local CSV Card */}
        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark p-8 rounded-3xl shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <span className="material-symbols-outlined text-3xl">upload_file</span>
            </div>
            <div>
              <h3 className="text-xl font-bold dark:text-white">CSV Upload</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Local Files</p>
            </div>
          </div>
          
          <p className="text-sm text-slate-600 dark:text-slate-400">Import structured financial data from a CSV file. Perfect for manual exports from ERP systems.</p>
          
          <label className="block w-full cursor-pointer group">
            <div className="w-full py-10 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center gap-2 group-hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-3xl text-slate-400 group-hover:text-primary">cloud_upload</span>
              <span className="text-sm font-bold text-slate-500 group-hover:text-primary">Click to select file</span>
            </div>
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      {status && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${status.includes('Success') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
          <span className="material-symbols-outlined">{status.includes('Success') ? 'check_circle' : 'info'}</span>
          <span className="text-sm font-bold">{status}</span>
        </div>
      )}

      <div className="bg-slate-100 dark:bg-slate-800/30 p-8 rounded-3xl space-y-4">
        <h3 className="text-lg font-bold dark:text-white">Import Schema Requirements</h3>
        <p className="text-sm text-slate-500">For a successful import, your file/sheet must contain the following headers:</p>
        <div className="flex flex-wrap gap-2">
          {['Account', 'Department', 'Jul24', 'Aug24', 'Sep24', 'Budget', 'IsHeader'].map(tag => (
            <span key={tag} className="px-3 py-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-primary font-bold">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DataManagement;
