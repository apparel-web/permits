import React, { useState } from 'react';
import { TransportPermit } from '../types/permit';
import { X, Download, Upload, FileSpreadsheet, Check } from 'lucide-react';

interface ExportImportModalProps {
  permits: TransportPermit[];
  isOpen: boolean;
  onClose: () => void;
  onImport: (imported: TransportPermit[]) => Promise<void> | void;
}

// RFC-4180 compliant single CSV line parser so quoted commas don't split columns
const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
};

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
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(permits, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `transport_permits_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCSV = () => {
    if (permits.length === 0) return;
    const headers = Object.keys(permits[0]);
    const csvRows = [headers.join(',')];

    permits.forEach((p) => {
      const values = headers.map((header) => {
        const val = (p as unknown as Record<string, unknown>)[header] ?? '';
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
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    setSuccessMsg('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed)) {
            await onImport(parsed);
            setSuccessMsg(`Successfully imported ${parsed.length} permits!`);
            setTimeout(() => {
              setSuccessMsg('');
              onClose();
            }, 1200);
          } else {
            setErrorMsg('Invalid JSON format. Expected array of permits.');
          }
        } else if (file.name.endsWith('.csv')) {
          const lines = content.replace(/\r\n/g, '\n').split('\n');
          if (lines.length < 2) {
            setErrorMsg('CSV file is empty or missing header');
            return;
          }
          const headers = parseCSVLine(lines[0]);
          const imported: TransportPermit[] = [];

          for (let i = 1; i < lines.length; i++) {
            if (!lines[i].trim()) continue;
            const cols = parseCSVLine(lines[i]);
            const rowData: Record<string, string> = {};
            headers.forEach((h, idx) => {
              rowData[h] = cols[idx] ?? '';
            });
            if (rowData.id) {
              imported.push(rowData as unknown as TransportPermit);
            }
          }

          if (imported.length > 0) {
            await onImport(imported);
            setSuccessMsg(`Successfully imported ${imported.length} permits from CSV!`);
            setTimeout(() => {
              setSuccessMsg('');
              onClose();
            }, 1200);
          } else {
            setErrorMsg('No valid rows found in CSV. Make sure ID column exists.');
          }
        } else {
          setErrorMsg('Please upload a valid .json or .csv file.');
        }
      } catch (err) {
        setErrorMsg('Error parsing file: ' + String(err));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center space-x-2 text-slate-900 font-semibold text-sm">
            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
            <span>Export & Import Permits Data</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2 font-medium">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Export Database</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExportJSON}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl text-xs font-medium flex items-center justify-center space-x-2 transition shadow-sm"
              >
                <Download className="w-4 h-4 text-blue-600" />
                <span>Export JSON</span>
              </button>
              <button
                onClick={handleExportCSV}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl text-xs font-medium flex items-center justify-center space-x-2 transition shadow-sm"
              >
                <Download className="w-4 h-4 text-emerald-600" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Import Database</h3>
            <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50">
              <Upload className="w-8 h-8 text-blue-600 mb-2" />
              <span className="text-xs text-slate-700 font-medium">Click to upload JSON or CSV file</span>
              <span className="text-[10px] text-slate-400 mt-1">Supports full transport permit records</span>
              <input type="file" accept=".json,.csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
