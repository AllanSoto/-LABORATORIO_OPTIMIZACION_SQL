import React, { useState } from 'react';
import { Play, Pause, Film, Image, CheckCircle2, Zap, Database, Layers, Activity, Maximize2, ExternalLink, ShieldCheck, Award } from 'lucide-react';

interface Screenshot {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
}

export const DemoShowcase: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedImage, setSelectedImage] = useState<Screenshot | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const screenshots: Screenshot[] = [
    {
      id: 'dash',
      title: 'Visión General del Laboratorio y Métricas RDBMS',
      category: 'Overview & Architecture',
      description: 'Vista del tablero principal mostrando métricas de 4.08M de registros, volumen de tablas y arquitectura de datos SQL Server.',
      src: '/demo/screenshot-1.png'
    },
    {
      id: 'repo',
      title: 'Explorador del Repositorio de Código T-SQL',
      category: 'Database Artifacts',
      description: 'Exploración interactiva de scripts de creación de esquemas, relaciones, procedimientos almacenados y vistas indexadas.',
      src: '/demo/screenshot-2.png'
    },
    {
      id: 'opt',
      title: 'Laboratorio de Optimización de Consultas SQL',
      category: 'Query Tuning',
      description: 'Comparación paso a paso de planes de ejecución, costos de I/O y lectura de páginas en memoria antes y después de indexar.',
      src: '/demo/screenshot-3.png'
    },
    {
      id: 'bench',
      title: 'Dashboard de Benchmarking de Rendimiento',
      category: 'Performance Benchmarking',
      description: 'Pruebas comparativas reproduciendo cargas de trabajo con aceleraciones de hasta 95% en tiempos de ejecución.',
      src: '/demo/screenshot-4.png'
    },
    {
      id: 'etl',
      title: 'Simulador de Pipeline ETL y Calidad de Datos',
      category: 'ETL Data Pipeline',
      description: 'Demostración del flujo Staging -> Transformación -> Carga incremental con validaciones de integridad referencial.',
      src: '/demo/screenshot-5.png'
    },
    {
      id: 'play',
      title: 'Ejecutor T-SQL en Vivo y Diagrama de Arquitectura',
      category: 'SQL Engine',
      description: 'Consola interactiva ejecutando motor SQL en navegador y diagrama visual ERD de la cartera de cobros.',
      src: '/demo/screenshot-6.png'
    }
  ];

  const handleTogglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-sm text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest mb-3">
              <Film className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              <span>Demostración Visual y Grabación de Pantalla</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-mono uppercase tracking-tight">
              Demostración Interactiva del Sistema
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Recorrido en video HD y captura detallada de los módulos de optimización, tuning de T-SQL, simulación de ETL y benchmarking de SQL Server.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/demo/video-demo.mp4"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-sm text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors shadow-md"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Abrir Video en Pantalla Completa
            </a>
          </div>
        </div>
      </div>

      {/* Main Video Player Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg overflow-hidden shadow-2xl">
        <div className="border-b border-slate-800 px-5 py-3 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
            <span className="text-xs font-mono text-slate-400 ml-2">
              SQL_Server_Lab_Walkthrough_Demo.mp4
            </span>
          </div>
          <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-sm">
            GRABACIÓN_HD 1080P
          </span>
        </div>

        <div className="relative bg-slate-950 group">
          <video
            ref={videoRef}
            src="/demo/video-demo.mp4"
            className="w-full max-h-[540px] object-contain mx-auto"
            controls
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        </div>

        <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono text-slate-400">
          <div className="flex items-center space-x-4">
            <span className="flex items-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              Demostración Completa de Flujo de Datos
            </span>
            <span>• 4.08M Registros Simulados</span>
          </div>
          <div className="flex items-center space-x-2 text-slate-300">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Muestra de Desempeño: Reducción de I/O de 14.8k lecturas a 42 lecturas</span>
          </div>
        </div>
      </div>

      {/* Screenshot Gallery Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Image className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white font-mono uppercase tracking-wide">
              Galería de Capturas del Sistema
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {screenshots.length} CAPTURAS DE PANTALLA
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {screenshots.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedImage(item)}
              className="group bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 rounded-lg overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/10 flex flex-col"
            >
              <div className="relative overflow-hidden aspect-video bg-slate-950">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="bg-emerald-500 text-slate-950 font-mono font-bold text-xs px-3 py-1.5 rounded-sm flex items-center shadow-lg">
                    <Maximize2 className="w-3.5 h-3.5 mr-1.5" />
                    AMPLIAR CAPTURA
                  </div>
                </div>
                <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded-sm">
                  {item.category}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <h4 className="font-mono text-sm font-bold text-slate-200 group-hover:text-emerald-400 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
          <div className="w-9 h-9 rounded-sm bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Zap className="w-5 h-5" />
          </div>
          <h4 className="font-mono font-bold text-sm text-white uppercase">Ajuste de Planes de Ejecución</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Muestra el análisis de operadores costosos como Table Scan, Clustered Index Scan, Key Lookups y la implementación de índices cubrientes (COVERING INDEX) e índices filtrados.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
          <div className="w-9 h-9 rounded-sm bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Layers className="w-5 h-5" />
          </div>
          <h4 className="font-mono font-bold text-sm text-white uppercase">Arquitectura ETL Empresarial</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Demuestra la carga de staged data a producción con transformaciones limpias, deduplicación mediante `ROW_NUMBER()` OVER partitioning y registros fallidos aislados para auditoría.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
          <div className="w-9 h-9 rounded-sm bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Activity className="w-5 h-5" />
          </div>
          <h4 className="font-mono font-bold text-sm text-white uppercase">Benchmarking Reproducible</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Mediciones cuantitativas antes y después del tuning utilizando `SET STATISTICS TIME ON` y `SET STATISTICS IO ON`, logrando mejoras drásticas en ms de CPU y lecturas lógicas.
          </p>
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md p-4 sm:p-8 flex flex-col items-center justify-center"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">
                  {selectedImage.category}
                </span>
                <h3 className="font-mono text-base font-bold text-white">
                  {selectedImage.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedImage(null)}
                className="px-3 py-1 text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-sm"
              >
                CERRAR [ESC]
              </button>
            </div>

            <div className="p-2 bg-slate-950 overflow-auto flex-1 flex items-center justify-center">
              <img
                src={selectedImage.src}
                alt={selectedImage.title}
                className="max-h-[70vh] w-auto object-contain rounded-sm border border-slate-800"
              />
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 text-xs text-slate-300 font-sans">
              {selectedImage.description}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
