import React, { useState } from 'react';
import { TransportPermit } from '../types/permit';
import { X, Download, Upload, FileSpreadsheet, Check } from 'lucide-react';

interface ExportImportModalProps {
  permits: TransportPermit[];
  isOpen: boolean;
  onClose: () => void;
  onImport: (imported: TransportPermit[]) => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  permits,
  isOpen,
  onClose,
  onImport
}) => {
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(permits, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `transport_permits_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCSV = () => {
    if (permits.length === 0) return;
    const headers = Object.keys(permits[0]);
    const csvRows = [headers.join(',')];

    permits.forEach(p => {
      const values = headers.map(header => {
        const val = (p as any)[header] || '';
        return `"${String(val).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transport_permits_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed)) {
            onImport(parsed);
            setSuccessMsg(`Successfully imported ${parsed.length} permits!`);
            setTimeout(() => { setSuccessMsg(''); onClose(); }, 1500);
          } else {
            setErrorMsg('Invalid JSON format. Expected array of permits.');
          }
        } else if (file.name.endsWith('.csv')) {
          // Simple CSV parser
          const lines = content.split('\n');
          if (lines.length < 2) {
            setErrorMsg('CSV file is empty or missing header');
            return;
          }
          const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
          const imported: TransportPermit[] = [];

          for (let i = 1; i < lines.length; i++) {
            if (!lines[i].trim()) continue;
            // Basic comma split (handling quoted values roughly)
            const rowData: any = {};
            const currentLine = lines[i];
            // Simple split
            const cols = currentLine.split(',');
            headers.forEach((h, idx) => {
              let val = cols[idx] || '';
              val = val.replace(/^"|"$/g, '').trim();
              rowData[h] = val;
            });
            if (rowData.id) {
              imported.push(rowData as TransportPermit);
            }
          }

          if (imported.length > 0) {
            onImport(imported);
            setSuccessMsg(`Successfully imported ${imported.length} permits from CSV!`);
            setTimeout(() => { setSuccessMsg(''); onClose(); }, 1500);
          } else {
            setErrorMsg('No valid rows found in CSV. Make sure ID column exists.');
          }
        } else {
          setErrorMsg('Please upload a valid .json or .csv file.');
        }
      } catch (err) {
        setErrorMsg('Error parsing file: ' + err);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center space-x-2 text-white font-semibold">
            <FileSpreadsheet className="w-5 h-5 text-blue-400" />
            <span>Export & Import Permits Data</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {successMsg && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 rounded-xl text-xs flex items-center space-x-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-950/80 border border-red-500/40 text-red-200 rounded-xl text-xs">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-slate-300">Export Database</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExportJSON}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium flex items-center justify-center space-x-2 transition"
              >
                <Download className="w-4 h-4 text-blue-400" />
                <span>Export JSON</span>
              </button>
              <button
                onClick={handleExportCSV}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium flex items-center justify-center space-x-2 transition"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-medium text-slate-300">Import Database</h3>
            <label className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-slate-800/40">
              <Upload className="w-8 h-8 text-blue-400 mb-2" />
              <span className="text-xs text-slate-300 font-medium">Click to upload JSON or CSV file</span>
              <span className="text-[10px] text-slate-500 mt-1">Supports full transport permit records</span>
              <input type="file" accept=".json,.csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
