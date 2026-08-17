export interface RepoFile {
  path: string;
  name: string;
  category: 'database' | 'data' | 'etl' | 'performance' | 'queries' | 'stored-procedures' | 'views' | 'aggregations' | 'demo' | 'docs' | 'benchmarks' | 'root';
  content: string;
  language: 'sql' | 'markdown' | 'json' | 'text';
}

export interface QueryComparison {
  id: number;
  name: string;
  description: string;
  antiPattern: string;
  fixDescription: string;
  before: {
    sql: string;
    operator: string;
    operatorType: 'scan' | 'lookup' | 'spool' | 'sort';
    logicalReads: number;
    cpuTimeMs: number;
    durationMs: number;
    planSteps: string[];
    costBreakdown: { step: string; costPct: number }[];
  };
  after: {
    sql: string;
    operator: string;
    operatorType: 'seek' | 'stream' | 'aggregate';
    logicalReads: number;
    cpuTimeMs: number;
    durationMs: number;
    planSteps: string[];
    costBreakdown: { step: string; costPct: number }[];
  };
  indexApplied: string;
  sargableReason: string;
}

export interface EtlStep {
  id: string;
  title: string;
  layer: 'RAW' | 'STAGING' | 'QUALITY' | 'TRANSFORM' | 'PRODUCTION';
  description: string;
  sqlSnippet: string;
  status: 'idle' | 'running' | 'success' | 'warning' | 'error';
  recordsProcessed: number;
  logMessages: string[];
}

export interface DataQualityCheck {
  id: number;
  name: string;
  status: 'PASS' | 'FAIL' | 'WARNING';
  orphanCount: number;
  description: string;
  sql: string;
}
