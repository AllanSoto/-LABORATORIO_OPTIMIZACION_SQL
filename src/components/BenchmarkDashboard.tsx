import React from 'react';
import { QUERY_COMPARISONS } from '../data/labRepository';
import { Activity, BarChart2, TrendingUp } from 'lucide-react';

export const BenchmarkDashboard: React.FC = () => {
  const avgReadsReduction = (
    QUERY_COMPARISONS.reduce((acc, q) => {
      const red = ((q.before.logicalReads - q.after.logicalReads) / q.before.logicalReads) * 100;
      return acc + red;
    }, 0) / QUERY_COMPARISONS.length
  ).toFixed(1);

  const avgSpeedup = (
    QUERY_COMPARISONS.reduce((acc, q) => {
      return acc + (q.before.durationMs / q.after.durationMs);
    }, 0) / QUERY_COMPARISONS.length
  ).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Top Banner Stats */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest">
                Rendimiento Medible
              </span>
              <span className="text-xs text-slate-400 font-mono">Conjunto de 4.1M de Registros</span>
            </div>
            <h2 className="text-xl font-bold font-mono text-white mt-1.5 flex items-center space-x-2 uppercase tracking-wide">
              <Activity className="w-5 h-5 text-emerald-400" />
              <span>Resumen de Benchmarks de Rendimiento</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Métricas comparativas recopiladas con `SET STATISTICS IO ON` y `SET STATISTICS TIME ON` comparando la línea base no optimizada vs consultas SARGables refactorizadas.
            </p>
          </div>

          <div className="flex items-center space-x-4 bg-slate-950 p-3 rounded-sm border border-slate-800">
            <div className="text-center px-2">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Prom. Lecturas Ahorradas</div>
              <div className="text-xl font-bold font-mono text-emerald-400">-{avgReadsReduction}%</div>
            </div>
            <div className="h-8 w-px bg-slate-800"></div>
            <div className="text-center px-2">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Aceleración Prom.</div>
              <div className="text-xl font-bold font-mono text-emerald-400">{avgSpeedup}x</div>
            </div>
          </div>
        </div>
      </div>

      {/* Benchmark Summary Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg overflow-hidden shadow-xl">
        <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center space-x-2">
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <span>10 Benchmarks de Consultas (ANTES vs DESPUÉS)</span>
          </h3>
          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Motor SQL Server 2022</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Carga de Consulta</th>
                <th className="py-3 px-4">Técnica Clave</th>
                <th className="py-3 px-4 text-right">Lecturas Base</th>
                <th className="py-3 px-4 text-right">Lecturas Optimizadas</th>
                <th className="py-3 px-4 text-right">Lecturas Ahorradas</th>
                <th className="py-3 px-4 text-right">Duración (Antes → Después)</th>
                <th className="py-3 px-4 text-right">Aceleración</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {QUERY_COMPARISONS.map((q) => {
                const readsRed = (
                  ((q.before.logicalReads - q.after.logicalReads) / q.before.logicalReads) * 100
                ).toFixed(1);

                const speed = (q.before.durationMs / q.after.durationMs).toFixed(1);

                return (
                  <tr key={q.id} className="hover:bg-slate-800/40 transition-colors text-slate-300">
                    <td className="py-3.5 px-4 font-bold text-slate-500 font-mono">{q.id}</td>
                    <td className="py-3.5 px-4 font-sans font-semibold text-white">{q.name}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-sans text-[11px] max-w-xs truncate">
                      {q.fixDescription}
                    </td>
                    <td className="py-3.5 px-4 text-right text-red-400 font-mono">
                      {q.before.logicalReads.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right text-emerald-400 font-mono font-bold">
                      {q.after.logicalReads.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-400">
                      -{readsRed}%
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-300 font-mono">
                      <span className="text-slate-500 line-through mr-1">{q.before.durationMs}ms</span>
                      <span className="text-emerald-400 font-bold">{q.after.durationMs}ms</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-400 bg-emerald-500/5">
                      {speed}x
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visual Chart Comparison */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 space-y-4">
        <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center space-x-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Visualización de Reducción de Lecturas Lógicas</span>
        </h3>

        <div className="space-y-3 pt-2">
          {QUERY_COMPARISONS.map((q) => {
            const readsRed = (
              ((q.before.logicalReads - q.after.logicalReads) / q.before.logicalReads) * 100
            ).toFixed(1);

            return (
              <div key={q.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200 font-medium font-sans">
                    #{q.id} {q.name}
                  </span>
                  <span className="text-emerald-400 font-mono font-bold">
                    -{readsRed}% ({q.before.logicalReads.toLocaleString()} → {q.after.logicalReads.toLocaleString()} Reads)
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-sm overflow-hidden flex border border-slate-800">
                  <div className="bg-emerald-500 h-full rounded-sm transition-all" style={{ width: `${readsRed}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
