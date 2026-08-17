/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { RepoExplorer } from './components/RepoExplorer';
import { OptimizationLab } from './components/OptimizationLab';
import { EtlSimulator } from './components/EtlSimulator';
import { BenchmarkDashboard } from './components/BenchmarkDashboard';
import { SqlEnginePlayground } from './components/SqlEnginePlayground';
import { DocsViewer } from './components/DocsViewer';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { DemoShowcase } from './components/DemoShowcase';
import { Database, Zap, Activity, Layers, Terminal, BookOpen, ShieldCheck, CheckCircle2, ArrowRight, Download, Award, GitBranch, Film } from 'lucide-react';
import JSZip from 'jszip';
import { REPO_FILES } from './data/labRepository';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');

  const handleExportZip = async () => {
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
      console.error('Failed to export ZIP', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Sticky Header */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Hero Card */}
            <div className="relative overflow-hidden bg-slate-900/60 border border-slate-800 rounded-lg p-8 shadow-2xl">
              <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

              <div className="relative z-10 max-w-3xl space-y-4">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-sm text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest">
                  <Award className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  <span>Portafolio Senior de Ingeniería de Bases de Datos SQL Server</span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight uppercase font-mono">
                  Laboratorio de Ingeniería de Datos y Optimización SQL Server
                </h1>

                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  Un laboratorio práctico de nivel de producción que demuestra diseño de bases de datos relacionales, pipelines ETL empresariales, T-SQL avanzado, estrategias de indexación, ajuste de operadores en planes de ejecución y benchmarking reproducible de rendimiento.
                </p>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    onClick={() => setActiveTab('demo')}
                    className="inline-flex items-center px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider rounded-sm shadow-md text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors"
                  >
                    <Film className="w-4 h-4 mr-2" />
                    <span>VER_DEMOSTRACION_EN_VIDEO</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('optimization')}
                    className="inline-flex items-center px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider rounded-sm border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                  >
                    <Zap className="w-4 h-4 mr-2 text-emerald-400" />
                    <span>EXPLORAR_LAB_OPTIMIZACION</span>
                  </button>

                  <button
                    onClick={handleExportZip}
                    className="inline-flex items-center px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider rounded-sm border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                  >
                    <Download className="w-4 h-4 mr-2 text-emerald-400" />
                    <span>EXPORTAR_REPO (.ZIP)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Metrics & Target Data Scale */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 border-l-2 border-emerald-500 border-y border-r border-slate-800 rounded-sm p-4">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">REGISTROS_TOTALES</div>
                <div className="text-2xl font-bold text-white mt-1 font-mono">4,080,000</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">2M Interacciones, 800k Pagos</div>
              </div>

              <div className="bg-slate-900/80 border-l-2 border-slate-700 border-y border-r border-slate-800 rounded-sm p-4">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">CANTIDAD_DE_INDICES</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1 font-mono">42</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">Cubiertos, Filtrados y Compuestos</div>
              </div>

              <div className="bg-slate-900/80 border-l-2 border-slate-700 border-y border-r border-slate-800 rounded-sm p-4">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">LECTURAS_IO_AHORRADAS</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1 font-mono">99.6%</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">125k → 450 Lecturas Lógicas</div>
              </div>

              <div className="bg-slate-900/80 border-l-2 border-slate-700 border-y border-r border-slate-800 rounded-sm p-4">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">ARCHIVOS_T_SQL</div>
                <div className="text-2xl font-bold text-white mt-1 font-mono">41 ARCHIVOS</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">100% T-SQL de Producción</div>
              </div>
            </div>

            {/* Before vs After Lifecycle Workflow */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center space-x-2 font-mono uppercase tracking-wider">
                  <Activity className="w-5 h-5 text-emerald-400" />
                  <span>Arquitectura del Ciclo de Vida de Optimización</span>
                </h3>
                <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  ESTADO_PIPELINE: ACTIVO
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
                <div className="p-4 bg-red-950/20 rounded-sm border border-red-500/30 space-y-2">
                  <div className="font-bold text-red-400 uppercase tracking-wider text-[10px]">01_Problemas Base</div>
                  <p className="text-slate-300 font-sans text-xs">
                    Funciones de predicado no SARGables (`YEAR()`, `UPPER()`, `ISNULL()`), índices faltantes, escaneos de tabla (Table Scans) y Key Lookups.
                  </p>
                </div>

                <div className="p-4 bg-slate-950 rounded-sm border border-slate-800 space-y-2">
                  <div className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">02_Diagnóstico de Plan</div>
                  <p className="text-slate-300 font-sans text-xs">
                    Inspección en Query Store, `sys.dm_exec_query_stats`, costos de operadores, concesión de memoria y lecturas lógicas de I/O.
                  </p>
                </div>

                <div className="p-4 bg-slate-950 rounded-sm border border-slate-800 space-y-2">
                  <div className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">03_Indexación y Refactorización</div>
                  <p className="text-slate-300 font-sans text-xs">
                    Creación de índices cubiertos con `INCLUDE`, índices filtrados, claves compuestas y reescritura de predicados SARGables.
                  </p>
                </div>

                <div className="p-4 bg-emerald-950/20 rounded-sm border border-emerald-500/30 space-y-2">
                  <div className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">04_Ganancia de Rendimiento</div>
                  <p className="text-slate-300 font-sans text-xs">
                    Ejecución de benchmarks con reducciones de lecturas lógicas superiores al 95% y aceleraciones de hasta 170x.
                  </p>
                </div>
              </div>
            </div>

            {/* What I Learned / Skills Demonstrated */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2 font-mono uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Capacidades Clave de Ingeniería de Bases de Datos</span>
                </h3>

                <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside">
                  <li>Normalización de esquema relacional (1NF, 2NF, 3NF) con restricciones de integridad referencial.</li>
                  <li>Motor de staging multietapa, limpieza de datos, deduplicación y auditoría de calidad.</li>
                  <li>Indexación avanzada: Clustered, Nonclustered, Compuesta, Cubierta (`INCLUDE`) e Índices Filtrados.</li>
                  <li>Análisis de Planes de Ejecución: Key Lookups, Hash Match spools y concesión de memoria en ordenamientos.</li>
                  <li>Refactorización de consultas SARGables, Funciones de Ventana (`ROW_NUMBER`, `RANK`, `LAG`/`LEAD`) y CTEs.</li>
                </ul>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2 font-mono uppercase tracking-wider">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>Resumen del Portafolio</span>
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Este proyecto demuestra la capacidad para diseñar, analizar y optimizar entornos de bases de datos SQL Server. Se centra en técnicas prácticas de ingeniería de bases de datos que incluyen indexación, optimización de consultas, análisis de planes de ejecución, flujos ETL, procedimientos almacenados y T-SQL avanzado.
                </p>

                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab('explorer')}
                    className="inline-flex items-center text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 uppercase tracking-wider"
                  >
                    <span>INSPECCIONAR_SCRIPTS_REPOSITORIO</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </button>
                </div>
              </div>
            </div>

            <ArchitectureDiagram />
          </div>
        )}

        {activeTab === 'demo' && <DemoShowcase />}
        {activeTab === 'explorer' && <RepoExplorer />}
        {activeTab === 'optimization' && <OptimizationLab />}
        {activeTab === 'benchmarks' && <BenchmarkDashboard />}
        {activeTab === 'etl' && <EtlSimulator />}
        {activeTab === 'playground' && <SqlEnginePlayground />}
        {activeTab === 'docs' && <DocsViewer />}
      </main>

      {/* Footer Telemetry Bar */}
      <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 py-3 px-6 mt-12 font-mono text-[11px]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-4">
            <span>MSSQL Server 2022</span>
            <span>•</span>
            <span>T-SQL Advanced</span>
            <span>•</span>
            <span>MIT License</span>
          </div>
          <div className="text-emerald-400 flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>CONNECTED_TO_INSTANCE</span>
            <span className="text-slate-600">[LOCALDB_PORT_1433]</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
