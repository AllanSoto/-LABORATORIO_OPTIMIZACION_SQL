import React, { useState } from 'react';
import { ETL_STEPS, DATA_QUALITY_CHECKS } from '../data/labRepository';
import { EtlStep } from '../types/sql-lab';
import { Layers, Play, CheckCircle2, RefreshCw, Database, ShieldCheck } from 'lucide-react';

export const EtlSimulator: React.FC = () => {
  const [steps, setSteps] = useState<EtlStep[]>(ETL_STEPS);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    '[ETL Pipeline] Initialized Nova Recovery Solutions ETL pipeline simulator.',
    '[ETL Pipeline] Ready to process incoming batch feeds.'
  ]);

  const handleRunPipeline = async () => {
    setIsRunning(true);
    setCurrentStepIndex(0);
    setConsoleLogs([
      `[ETL Pipeline] Starting batch execution ${new Date().toISOString()}...`
    ]);

    for (let i = 0; i < steps.length; i++) {
      setCurrentStepIndex(i);
      setSteps(prev => prev.map((step, idx) => idx === i ? { ...step, status: 'running' } : step));

      await new Promise(resolve => setTimeout(resolve, 800));

      setConsoleLogs(prev => [...prev, ...steps[i].logMessages]);

      setSteps(prev => prev.map((step, idx) => idx === i ? { ...step, status: 'success' } : step));
    }

    setConsoleLogs(prev => [...prev, '[ETL Pipeline] Batch completed successfully! All records verified in dbo.Payments.']);
    setIsRunning(false);
    setCurrentStepIndex(-1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest">
              Ingeniería de Datos Basada en Conjuntos
            </span>
            <span className="text-xs text-slate-400 font-mono">Pipeline de Lote Idempotente</span>
          </div>
          <h2 className="text-xl font-bold font-mono text-white mt-1.5 flex items-center space-x-2 uppercase tracking-wide">
            <Layers className="w-5 h-5 text-emerald-400" />
            <span>Pipeline ETL y Auditor de Calidad de Datos</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Simula ingesta sin procesar (`RAW`), limpieza en buffer de staging, auditorías de calidad de datos, deduplicación con funciones de ventana y MERGE transaccional.
          </p>
        </div>

        <button
          onClick={handleRunPipeline}
          disabled={isRunning}
          className="inline-flex items-center px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider rounded-sm shadow-md text-slate-950 bg-emerald-400 hover:bg-emerald-300 focus:outline-none transition-colors disabled:opacity-50"
        >
          {isRunning ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              <span>EJECUTANDO_PIPELINE...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2 fill-slate-950" />
              <span>EJECUTAR_PIPELINE_ETL</span>
            </>
          )}
        </button>
      </div>

      {/* Pipeline Visual Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {steps.map((step, idx) => {
          const isCurrent = currentStepIndex === idx;
          const isDone = step.status === 'success';

          return (
            <div
              key={step.id}
              className={`p-4 rounded-sm border transition-all ${
                isCurrent
                  ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300 shadow-md ring-1 ring-emerald-500'
                  : isDone
                  ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-slate-950 border border-slate-800 text-emerald-400">
                  {step.layer}
                </span>
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : isCurrent ? (
                  <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
                ) : null}
              </div>

              <div className="text-xs font-mono font-bold text-white truncate">{step.title}</div>
              <div className="text-[11px] text-slate-400 mt-1 line-clamp-2 font-sans">{step.description}</div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Code Snippet & Live Execution Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SQL Mechanics Column */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-4">
          <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center space-x-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span>Mecánica de Transformación del Pipeline T-SQL</span>
          </h3>

          <div className="space-y-3">
            {steps.map((step) => (
              <div key={step.id} className="bg-slate-950 rounded-sm p-3 border border-slate-800">
                <div className="text-xs font-mono font-semibold text-emerald-400 mb-1">{step.title}</div>
                <div className="p-2.5 bg-slate-900/90 font-mono text-[11px] text-slate-300 rounded-sm border border-slate-800 overflow-x-auto">
                  <pre>{step.sqlSnippet}</pre>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Data Quality & Live Console Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Data Quality Audit Box */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Reglas Automatizadas de Auditoría de Calidad</span>
            </h3>

            <div className="space-y-2">
              {DATA_QUALITY_CHECKS.map((check) => (
                <div key={check.id} className="p-2.5 rounded-sm bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
                  <div>
                    <div className="font-semibold text-slate-200">{check.name}</div>
                    <div className="text-[10px] text-slate-400 font-sans">{check.description}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold font-mono ${
                    check.status === 'PASS'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {check.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Console Output */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex flex-col font-mono text-xs">
            <div className="text-xs font-bold font-mono text-slate-400 pb-2 border-b border-slate-800 mb-2 flex items-center justify-between uppercase tracking-wider">
              <span>Pipeline Logs Output</span>
              <span className="text-[10px] text-emerald-400">STATUS: READY</span>
            </div>
            <div className="space-y-1 max-h-56 overflow-y-auto text-slate-300 font-mono">
              {consoleLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed">{log}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
