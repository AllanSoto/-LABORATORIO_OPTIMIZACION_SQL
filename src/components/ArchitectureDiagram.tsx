import React from 'react';
import { Layers } from 'lucide-react';

export const ArchitectureDiagram: React.FC = () => {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-xl space-y-6">
      <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center space-x-2">
        <Layers className="w-4 h-4 text-emerald-400" />
        <span>Diagrama ERD Relacional Empresarial y Pipeline de Datos</span>
      </h3>

      {/* ERD Diagram Visualizer */}
      <div className="p-6 bg-slate-950 rounded-sm border border-slate-800 space-y-6">
        <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
          1. Esquema ERD Relacional (Nova Recovery Solutions)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="bg-slate-900/80 p-3 rounded-sm border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-400 border-b border-slate-800 pb-1">dbo.Customers</div>
            <div className="text-slate-400">id (PK)</div>
            <div className="text-slate-400">customer_code (UQ)</div>
            <div className="text-slate-400">full_name</div>
            <div className="text-slate-400">email</div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-sm border border-emerald-500/30 space-y-1 shadow-md">
            <div className="font-bold text-emerald-300 border-b border-slate-800 pb-1">dbo.Accounts</div>
            <div className="text-slate-400">id (PK)</div>
            <div className="text-emerald-400">customer_id (FK)</div>
            <div className="text-emerald-400">portfolio_id (FK)</div>
            <div className="text-slate-400">balance</div>
            <div className="text-slate-400">status</div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-sm border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-400 border-b border-slate-800 pb-1">dbo.Portfolios</div>
            <div className="text-slate-400">id (PK)</div>
            <div className="text-slate-400">portfolio_code</div>
            <div className="text-emerald-400">category_id (FK)</div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-sm border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-400 border-b border-slate-800 pb-1">dbo.Categories</div>
            <div className="text-slate-400">id (PK)</div>
            <div className="text-slate-400">category_code</div>
            <div className="text-slate-400">name</div>
          </div>
        </div>

        {/* Child Transaction Tables */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono pt-2">
          <div className="bg-slate-900/80 p-3 rounded-sm border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-400 border-b border-slate-800 pb-1">dbo.Payments</div>
            <div className="text-slate-400">id (PK)</div>
            <div className="text-emerald-400">account_id (FK)</div>
            <div className="text-emerald-400">advisor_id (FK)</div>
            <div className="text-emerald-400 font-bold">payment_date (IX)</div>
            <div className="text-slate-400">amount</div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-sm border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-400 border-b border-slate-800 pb-1">dbo.Promises</div>
            <div className="text-slate-400">id (PK)</div>
            <div className="text-emerald-400">account_id (FK)</div>
            <div className="text-emerald-400">advisor_id (FK)</div>
            <div className="text-emerald-400 font-bold">status = 'PENDING' (Filter)</div>
            <div className="text-slate-400">due_date</div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-sm border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-400 border-b border-slate-800 pb-1">dbo.Interactions</div>
            <div className="text-slate-400">id (PK)</div>
            <div className="text-emerald-400">account_id (FK)</div>
            <div className="text-emerald-400">advisor_id (FK)</div>
            <div className="text-slate-400">interaction_date</div>
            <div className="text-slate-400">result</div>
          </div>
        </div>
      </div>
    </div>
  );
};
