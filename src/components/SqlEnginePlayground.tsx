import React, { useState, useEffect } from 'react';
import alasql from 'alasql';
import { Terminal, Play, Copy, Check, Table } from 'lucide-react';

export const SqlEnginePlayground: React.FC = () => {
  const [sqlQuery, setSqlQuery] = useState<string>(
    `SELECT p.id, p.payment_method, p.amount, a.full_name AS advisor_name\nFROM Payments p\nJOIN Advisors a ON p.advisor_id = a.id\nWHERE p.amount > 500.00\nORDER BY p.amount DESC\nLIMIT 20;`
  );
  const [queryResult, setQueryResult] = useState<any[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    initDatabase();
  }, []);

  const initDatabase = () => {
    try {
      alasql('DROP TABLE IF EXISTS Customers');
      alasql('DROP TABLE IF EXISTS Advisors');
      alasql('DROP TABLE IF EXISTS Categories');
      alasql('DROP TABLE IF EXISTS Portfolios');
      alasql('DROP TABLE IF EXISTS Accounts');
      alasql('DROP TABLE IF EXISTS Payments');

      // Create Tables
      alasql('CREATE TABLE Categories (id INT, category_code STRING, name STRING)');
      alasql('INSERT INTO Categories VALUES (1, "BANK", "Banking & Cards"), (2, "TELECOM", "Telecommunications"), (3, "AUTO", "Auto Finance")');

      alasql('CREATE TABLE Advisors (id INT, advisor_code STRING, full_name STRING, team STRING)');
      alasql('INSERT INTO Advisors VALUES (1, "ADV-001", "Advisor Agent 1", "Alpha Debt Recovery"), (2, "ADV-002", "Advisor Agent 2", "Bravo Field Ops"), (3, "ADV-003", "Advisor Agent 3", "Charlie Legal")');

      alasql('CREATE TABLE Customers (id INT, customer_code STRING, full_name STRING, email STRING)');
      alasql('INSERT INTO Customers VALUES (1, "CUST-000001", "Alice Johnson", "alice@example.com"), (2, "CUST-000002", "Bob Smith", "bob@example.com"), (3, "CUST-000003", "Charlie Davis", "charlie@example.com")');

      alasql('CREATE TABLE Accounts (id INT, account_number STRING, customer_id INT, balance NUMBER, status STRING)');
      alasql('INSERT INTO Accounts VALUES (101, "ACC-0000001", 1, 4500.00, "ACTIVE"), (102, "ACC-0000002", 2, 12000.50, "ACTIVE"), (103, "ACC-0000003", 3, 0.00, "SETTLED")');

      alasql('CREATE TABLE Payments (id INT, account_id INT, advisor_id INT, payment_date STRING, amount NUMBER, payment_method STRING)');
      alasql('INSERT INTO Payments VALUES (1, 101, 1, "2026-06-05", 1500.00, "BANK_TRANSFER"), (2, 101, 1, "2026-06-20", 3000.00, "CREDIT_CARD"), (3, 102, 2, "2026-07-01", 2500.00, "BANK_TRANSFER"), (4, 102, 2, "2026-07-15", 4500.00, "CASH"), (5, 103, 3, "2026-08-01", 1200.00, "CHECK")');

      executeSql(`SELECT p.id, p.payment_method, p.amount, a.full_name AS advisor_name FROM Payments p JOIN Advisors a ON p.advisor_id = a.id WHERE p.amount > 500.00 ORDER BY p.amount DESC LIMIT 20;`);
    } catch (err: any) {
      console.error('Failed to initialize AlaSQL', err);
    }
  };

  const executeSql = (queryToRun?: string) => {
    const code = queryToRun || sqlQuery;
    setErrorMessage(null);
    try {
      const res = alasql(code);
      if (Array.isArray(res)) {
        setQueryResult(res);
      } else {
        setQueryResult([{ result: String(res) }]);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Syntax or execution error');
      setQueryResult(null);
    }
  };

  const sampleTemplates = [
    {
      label: '1. Payments Join Advisors',
      sql: `SELECT p.id, p.payment_method, p.amount, a.full_name AS advisor_name\nFROM Payments p\nJOIN Advisors a ON p.advisor_id = a.id\nORDER BY p.amount DESC;`
    },
    {
      label: '2. Portfolio Recovery Aggregations',
      sql: `SELECT c.full_name, SUM(a.balance) AS total_balance\nFROM Customers c\nJOIN Accounts a ON c.id = a.customer_id\nGROUP BY c.full_name\nHAVING SUM(a.balance) > 0;`
    },
    {
      label: '3. Grouping by Payment Method',
      sql: `SELECT payment_method, COUNT(*) AS tx_count, SUM(amount) AS total_amount\nFROM Payments\nGROUP BY payment_method;`
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest">
              Motor de Ejecución en Navegador
            </span>
            <span className="text-xs text-slate-400 font-mono">BD de Muestra Nova Recovery</span>
          </div>
          <h2 className="text-xl font-bold font-mono text-white mt-1.5 flex items-center space-x-2 uppercase tracking-wide">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <span>Entorno Interactivo de Ejecución T-SQL</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Ejecute consultas directamente en su navegador sobre la base de datos precargada de Nova Recovery Solutions (`Customers`, `Advisors`, `Accounts`, `Payments`, `Categories`).
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => executeSql()}
            className="inline-flex items-center px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider rounded-sm shadow-md text-slate-950 bg-emerald-400 hover:bg-emerald-300 focus:outline-none transition-colors"
          >
            <Play className="w-4 h-4 mr-1.5 fill-slate-950" />
            <span>EJECUTAR_SQL</span>
          </button>
        </div>
      </div>

      {/* Query Templates */}
      <div className="flex space-x-2 overflow-x-auto pb-1">
        {sampleTemplates.map((tmpl, idx) => (
          <button
            key={idx}
            onClick={() => {
              setSqlQuery(tmpl.sql);
              executeSql(tmpl.sql);
            }}
            className="px-3 py-1.5 rounded-sm text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors whitespace-nowrap"
          >
            {tmpl.label}
          </button>
        ))}
      </div>

      {/* Main Grid: Query Editor & Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor */}
        <div className="lg:col-span-6 bg-slate-950 rounded-sm border border-slate-800 overflow-hidden flex flex-col">
          <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider">Editor de Consultas T-SQL</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(sqlQuery);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="text-[10px] font-mono uppercase tracking-wider text-slate-400 hover:text-white flex items-center space-x-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'COPIADO' : 'COPIAR'}</span>
            </button>
          </div>
          <textarea
            value={sqlQuery}
            onChange={(e) => setSqlQuery(e.target.value)}
            className="w-full bg-slate-950 text-slate-200 font-mono text-xs p-4 focus:outline-none min-h-[220px] resize-none"
            spellCheck={false}
          />
        </div>

        {/* Output Table */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800 rounded-sm overflow-hidden flex flex-col">
          <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
              <Table className="w-4 h-4 text-emerald-400" />
              <span>Resultados de la Consulta</span>
            </span>
            {queryResult && (
              <span className="text-[10px] text-emerald-400 font-mono bg-slate-950 px-2 py-0.5 rounded-sm border border-slate-800">
                {queryResult.length} filas retornadas
              </span>
            )}
          </div>

          <div className="p-4 overflow-auto max-h-[300px]">
            {errorMessage ? (
              <div className="text-xs font-mono text-red-400 bg-red-950/40 p-3 rounded-sm border border-red-500/30">
                {errorMessage}
              </div>
            ) : queryResult && queryResult.length > 0 ? (
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    {Object.keys(queryResult[0]).map((col) => (
                      <th key={col} className="py-2 px-3">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {queryResult.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-800/40">
                      {Object.values(row).map((val: any, cIdx) => (
                        <td key={cIdx} className="py-2 px-3">{String(val)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-xs text-slate-500 text-center py-8 font-mono">
                No records returned or query executed.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
