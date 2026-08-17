import React, { useState } from 'react';
import { Folder, FileText, Copy, Check, Download, Search, Code } from 'lucide-react';
import { REPO_FILES } from '../data/labRepository';
import { RepoFile } from '../types/sql-lab';

export const RepoExplorer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<RepoFile>(REPO_FILES[0]);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFiles = REPO_FILES.filter(file =>
    file.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
    file.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([selectedFile.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = selectedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const categories = [
    { key: 'root', label: 'Raíz del Repositorio' },
    { key: 'database', label: 'database/' },
    { key: 'data', label: 'data/' },
    { key: 'etl', label: 'etl/' },
    { key: 'performance', label: 'performance/' },
    { key: 'queries', label: 'queries/' },
    { key: 'stored-procedures', label: 'stored-procedures/' },
    { key: 'views', label: 'views/' },
    { key: 'aggregations', label: 'aggregations/' },
    { key: 'demo', label: 'demo/' },
    { key: 'docs', label: 'docs/' },
    { key: 'benchmarks', label: 'benchmarks/' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/60 rounded-lg p-6 border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold font-mono uppercase tracking-wide text-white flex items-center space-x-2">
              <Folder className="w-5 h-5 text-emerald-400" />
              <span>Explorador de Archivos del Repositorio GitHub</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Navegue, inspeccione y copie los 41 scripts de producción T-SQL, pipelines ETL y archivos de documentación (`sql-server-data-engineering-optimization`).
            </p>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar scripts y código..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-slate-200 text-xs font-mono rounded-sm pl-9 pr-3 py-2 border border-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* File Tree Column */}
          <div className="lg:col-span-4 bg-slate-950/80 rounded-sm p-3 border border-slate-800 max-h-[600px] overflow-y-auto">
            {categories.map((cat) => {
              const categoryFiles = filteredFiles.filter(f => f.category === cat.key);
              if (categoryFiles.length === 0) return null;

              return (
                <div key={cat.key} className="mb-3">
                  <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest px-2 py-1 flex items-center space-x-1.5">
                    <Folder className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{cat.label}</span>
                  </div>

                  <div className="space-y-0.5 mt-1">
                    {categoryFiles.map((file) => {
                      const isSelected = selectedFile.path === file.path;
                      return (
                        <button
                          key={file.path}
                          onClick={() => setSelectedFile(file)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-sm text-xs font-mono transition-colors flex items-center justify-between border ${
                            isSelected
                              ? 'bg-emerald-950/40 text-emerald-300 font-semibold border-emerald-500/40'
                              : 'text-slate-300 border-transparent hover:bg-slate-900 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <FileText className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                            <span className="truncate">{file.name}</span>
                          </div>
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded-sm bg-slate-900 text-slate-400 border border-slate-800">
                            {file.language}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Code View Column */}
          <div className="lg:col-span-8 flex flex-col bg-slate-950 rounded-sm border border-slate-800 overflow-hidden">
            <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Code className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-xs text-emerald-300 font-semibold">
                  {selectedFile.path}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center px-2.5 py-1 text-xs font-mono uppercase tracking-wider rounded-sm bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400 mr-1" />
                      <span className="text-emerald-400">COPIADO</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      <span>COPIAR</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownloadFile}
                  className="inline-flex items-center px-2.5 py-1 text-xs font-mono uppercase tracking-wider rounded-sm bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  <span>DESCARGAR</span>
                </button>
              </div>
            </div>

            <div className="p-4 overflow-x-auto font-mono text-xs text-slate-200 leading-relaxed bg-slate-950 max-h-[550px]">
              <pre className="whitespace-pre-wrap">{selectedFile.content}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
