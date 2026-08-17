import React from 'react';
import { Database, Zap, GitBranch, Download, FileText, Activity, Terminal, ShieldCheck, Layers, Film } from 'lucide-react';
import JSZip from 'jszip';
import { REPO_FILES } from '../data/labRepository';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const [isExporting, setIsExporting] = React.useState(false);

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('sql-server-data-engineering-optimization');

      REPO_FILES.forEach((file) => {
        if (folder) {
          folder.file(file.path, file.content);
        }
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sql-server-data-engineering-optimization.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate ZIP archive', err);
    } finally {
      setIsExporting(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Visión General', icon: Database },
    { id: 'demo', label: 'Demostración (Video & Media)', icon: Film },
    { id: 'explorer', label: 'Explorador del Repositorio', icon: GitBranch },
    { id: 'optimization', label: 'Lab de Optimización', icon: Zap },
    { id: 'benchmarks', label: 'Benchmarks de Rendimiento', icon: Activity },
    { id: 'etl', label: 'ETL y Calidad de Datos', icon: Layers },
    { id: 'playground', label: 'Ejecutor T-SQL en Vivo', icon: Terminal },
    { id: 'docs', label: 'Arquitectura y Documentación', icon: FileText }
  ];

  return (
    <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 text-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-emerald-500 rounded-sm rotate-45 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/20">
              <div className="w-4 h-4 border-2 border-slate-950"></div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-mono font-bold text-base tracking-tight text-white uppercase">
                  LABORATORIO_OPTIMIZACION_SQL
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-sm uppercase tracking-widest">
                  MSSQL 2022
                </span>
              </div>
              <p className="text-[10px] font-mono text-emerald-500 tracking-widest uppercase">
                Nova Recovery Solutions • Portafolio de Ingeniería de Datos
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleExportZip}
              disabled={isExporting}
              className="inline-flex items-center px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold rounded-sm shadow-sm text-slate-950 bg-emerald-400 hover:bg-emerald-300 focus:outline-none transition-colors disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              {isExporting ? 'EXPORTANDO_ZIP...' : 'EXPORTAR_REPO (.ZIP)'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/80">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const stepNum = String(idx + 1).padStart(2, '0');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-sm whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/50 shadow-sm font-bold'
                    : 'bg-slate-900/30 text-slate-400 border-slate-800/60 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <span className={`text-[10px] font-bold mr-1.5 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {stepNum}_
                </span>
                <Icon className={`w-3.5 h-3.5 mr-1.5 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
