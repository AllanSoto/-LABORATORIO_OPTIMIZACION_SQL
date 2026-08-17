import React, { useState } from 'react';
import { QUERY_COMPARISONS } from '../data/labRepository';
import { QueryComparison } from '../types/sql-lab';
import { Zap, AlertTriangle, CheckCircle, Activity, Layers } from 'lucide-react';

export const OptimizationLab: React.FC = () => {
  const [selectedQuery, setSelectedQuery] = useState<QueryComparison>(QUERY_COMPARISONS[0]);
  const [activeTab, setActiveTab] = useState<'comparison' | 'plans' | 'sargability'>('comparison');

  const readsReduction = (
    ((selectedQuery.before.logicalReads - selectedQuery.after.logicalReads) / selectedQuery.before.logicalReads) * 100
  ).toFixed(1);

  const speedup = (selectedQuery.before.durationMs / selectedQuery.after.durationMs).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest">
                Motor de Refactorización Interactivo
              </span>
              <span className="text-xs text-slate-400 font-mono">10 Casos de Estudio Empresariales</span>
            </div>
            <h2 className="text-xl font-bold font-mono text-white mt-1.5 flex items-center space-x-2 uppercase tracking-wide">
              <Zap className="w-5 h-5 text-emerald-400" />
              <span>Optimización de Consultas y Analizador de Planes</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Seleccione cualquiera de las 10 consultas de prueba empresariales para inspeccionar cuellos de botella no SARGables, costos de operadores y soluciones refactorizadas.
            </p>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-950 p-1.5 rounded-sm border border-slate-800">
            <button
              onClick={() => setActiveTab('comparison')}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-sm transition-colors ${
                activeTab === 'comparison' ? 'bg-emerald-400 text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Diferencial SQL
            </button>
            <button
              onClick={() => setActiveTab('plans')}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-sm transition-colors ${
                activeTab === 'plans' ? 'bg-emerald-400 text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Árboles de Planes
            </button>
            <button
              onClick={() => setActiveTab('sargability')}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-sm transition-colors ${
                activeTab === 'sargability' ? 'bg-emerald-400 text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Análisis de SARGabilidad
            </button>
          </div>
        </div>

        {/* Query Selector Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-6">
          {QUERY_COMPARISONS.map((q) => {
            const isSelected = q.id === selectedQuery.id;
            return (
              <button
                key={q.id}
                onClick={() => setSelectedQuery(q)}
                className={`p-2.5 rounded-sm text-left transition-all border ${
                  isSelected
                    ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300 font-semibold shadow-md'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="text-[10px] uppercase font-mono text-emerald-500 font-bold tracking-wider">
                  Consulta #{q.id}
                </div>
                <div className="text-xs truncate font-medium mt-0.5">{q.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metrics Header Summary for Selected Query */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border-l-2 border-red-500 border-y border-r border-slate-800 rounded-sm p-4 flex items-center space-x-3">
          <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-sm text-red-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Lecturas ANTES (Scan)</div>
            <div className="text-lg font-bold text-red-400 font-mono">{selectedQuery.before.logicalReads.toLocaleString()}</div>
            <div className="text-[10px] text-slate-500 font-mono">{selectedQuery.before.durationMs} ms de duración</div>
          </div>
        </div>

        <div className="bg-slate-900/80 border-l-2 border-emerald-500 border-y border-r border-slate-800 rounded-sm p-4 flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-sm text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Lecturas DESPUÉS (Seek)</div>
            <div className="text-lg font-bold text-emerald-400 font-mono">{selectedQuery.after.logicalReads.toLocaleString()}</div>
            <div className="text-[10px] text-slate-500 font-mono">{selectedQuery.after.durationMs} ms de duración</div>
          </div>
        </div>

        <div className="bg-slate-900/80 border-l-2 border-emerald-500 border-y border-r border-slate-800 rounded-sm p-4 flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-sm text-emerald-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Reducción de Lecturas I/O</div>
            <div className="text-lg font-bold text-emerald-400 font-mono">-{readsReduction}%</div>
            <div className="text-[10px] text-slate-500 font-mono">Eficiencia de Lectura Lógica</div>
          </div>
        </div>

        <div className="bg-slate-900/80 border-l-2 border-emerald-500 border-y border-r border-slate-800 rounded-sm p-4 flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-sm text-emerald-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Aceleración Medida</div>
            <div className="text-lg font-bold text-emerald-400 font-mono">{speedup}x Más Rápida</div>
            <div className="text-[10px] text-slate-500 font-mono">CPU y Tiempo Transcurrido</div>
          </div>
        </div>
      </div>

      {/* Main Tab Views */}
      {activeTab === 'comparison' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* BEFORE Pane */}
          <div className="bg-slate-900/60 border border-red-500/30 rounded-lg overflow-hidden shadow-xl">
            <div className="bg-red-950/40 px-4 py-3 border-b border-red-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-red-400 font-bold text-xs font-mono uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>ANTES (Carga No Optimizada)</span>
              </div>
              <span className="text-[10px] font-mono bg-red-500/20 text-red-300 px-2 py-0.5 rounded-sm border border-red-500/30 uppercase">
                {selectedQuery.before.operator}
              </span>
            </div>

            <div className="p-4 bg-slate-950 font-mono text-xs text-slate-300 overflow-x-auto min-h-[160px] border-b border-slate-800">
              <pre>{selectedQuery.before.sql}</pre>
            </div>

            <div className="p-4 space-y-3 bg-slate-900/80">
              <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">Cuellos de Botella e Anti-Patrones Identificados:</div>
              <p className="text-xs text-red-300/90 leading-relaxed bg-red-950/20 p-2.5 rounded-sm border border-red-900/40 font-sans">
                {selectedQuery.antiPattern}
              </p>

              <div className="text-xs font-mono font-bold text-slate-300 pt-2 uppercase tracking-wider">Desglose de Costo de Ejecución:</div>
              <div className="space-y-1.5">
                {selectedQuery.before.costBreakdown.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>{item.step}</span>
                      <span className="font-mono text-red-400">{item.costPct}% del Costo</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-sm overflow-hidden">
                      <div className="bg-red-500 h-1.5 rounded-sm" style={{ width: `${item.costPct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AFTER Pane */}
          <div className="bg-slate-900/60 border border-emerald-500/30 rounded-lg overflow-hidden shadow-xl">
            <div className="bg-emerald-950/40 px-4 py-3 border-b border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs font-mono uppercase tracking-wider">
                <CheckCircle className="w-4 h-4" />
                <span>DESPUÉS (Carga SARGable Refactorizada)</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-sm border border-emerald-500/30 uppercase">
                {selectedQuery.after.operator}
              </span>
            </div>

            <div className="p-4 bg-slate-950 font-mono text-xs text-slate-300 overflow-x-auto min-h-[160px] border-b border-slate-800">
              <pre>{selectedQuery.after.sql}</pre>
            </div>

            <div className="p-4 space-y-3 bg-slate-900/80">
              <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">Solución de Optimización Aplicada:</div>
              <p className="text-xs text-emerald-300/90 leading-relaxed bg-emerald-950/20 p-2.5 rounded-sm border border-emerald-900/40 font-sans">
                {selectedQuery.fixDescription}
              </p>

              <div className="text-xs font-mono font-bold text-slate-300 pt-2 uppercase tracking-wider">Índice Objetivo Utilizado:</div>
              <div className="text-xs font-mono text-emerald-400 bg-slate-950 p-2 rounded-sm border border-slate-800">
                {selectedQuery.indexApplied}
              </div>

              <div className="text-xs font-mono font-bold text-slate-300 pt-2 uppercase tracking-wider">Desglose de Costo Refactorizado:</div>
              <div className="space-y-1.5">
                {selectedQuery.after.costBreakdown.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>{item.step}</span>
                      <span className="font-mono text-emerald-400">{item.costPct}% del Costo</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-sm overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-sm" style={{ width: `${item.costPct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 space-y-6">
          <h3 className="text-base font-bold text-white flex items-center space-x-2 font-mono uppercase tracking-wider">
            <Layers className="w-5 h-5 text-emerald-400" />
            <span>Comparación del Árbol de Operadores del Plan de Ejecución</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-950 rounded-sm p-4 border border-slate-800">
              <div className="text-xs font-bold font-mono text-red-400 mb-3 flex items-center space-x-1.5 uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Árbol de Operadores ANTES (Scan)</span>
              </div>
              <div className="space-y-2">
                {selectedQuery.before.planSteps.map((step, idx) => (
                  <div key={idx} className="p-2.5 rounded-sm bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between">
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-950 rounded-sm p-4 border border-slate-800">
              <div className="text-xs font-bold font-mono text-emerald-400 mb-3 flex items-center space-x-1.5 uppercase tracking-wider">
                <CheckCircle className="w-4 h-4" />
                <span>Árbol de Operadores DESPUÉS (Seek Óptimo)</span>
              </div>
              <div className="space-y-2">
                {selectedQuery.after.planSteps.map((step, idx) => (
                  <div key={idx} className="p-2.5 rounded-sm bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between">
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sargability' && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2 font-mono uppercase tracking-wider">
            <Zap className="w-5 h-5 text-emerald-400" />
            <span>Principios de Ingeniería de SARGabilidad</span>
          </h3>

          <div className="bg-slate-950 p-4 rounded-sm border border-slate-800 space-y-3">
            <p className="text-sm font-mono text-slate-300 leading-relaxed">
              <strong className="text-emerald-400">Por qué la Consulta #{selectedQuery.id} fue {speedup}x más rápida:</strong>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900 p-3 rounded-sm border border-slate-800 font-sans">
              {selectedQuery.sargableReason}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
