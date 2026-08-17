import React, { useState } from 'react';
import { REPO_FILES } from '../data/labRepository';
import { BookOpen } from 'lucide-react';

export const DocsViewer: React.FC = () => {
  const docFiles = REPO_FILES.filter((f) => f.category === 'docs' || f.name === 'README.md');
  const [selectedDoc, setSelectedDoc] = useState(docFiles[0]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-bold font-mono text-white flex items-center space-x-2 uppercase tracking-wide">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <span>Documentación Técnica de Ingeniería</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Guías arquitectónicas completas sobre Diseño de Bases de Datos (1NF-3NF), SARGabilidad, Estrategia de Indexación, Análisis de Operadores en Planes de Ejecución y Arquitectura ETL.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 mt-4">
          {docFiles.map((doc) => {
            const isSelected = selectedDoc.path === doc.path;
            return (
              <button
                key={doc.path}
                onClick={() => setSelectedDoc(doc)}
                className={`p-2.5 rounded-sm text-left transition-all border font-mono text-xs ${
                  isSelected
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300 font-semibold shadow-md'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="truncate">{doc.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-xl">
        <div className="prose prose-invert max-w-none text-slate-300 text-xs leading-relaxed font-sans">
          <pre className="whitespace-pre-wrap font-sans text-xs bg-slate-950 p-6 rounded-sm border border-slate-800 text-slate-200">
            {selectedDoc.content}
          </pre>
        </div>
      </div>
    </div>
  );
};
