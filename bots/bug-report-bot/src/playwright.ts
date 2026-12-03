// Types for the parts of Playwright's JSON reporter output that this tool reads,
// and a function that flattens the nested suite tree into one row per test.

export interface PwLocation {
  file: string;
  line: number;
  column: number;
}

export interface PwError {
  message?: string;
  stack?: string;
  value?: string;
  location?: PwLocation;
  snippet?: string;
}

export interface PwAttachment {
  name: string;
  contentType: string;
  path?: string;
  body?: string;
}

export interface PwStep {
  title: string;
  duration?: number;
  error?: PwError;
  steps?: PwStep[];
}

export interface PwAnnotation {
  type: string;
  description?: string;
}

export interface PwResult {
  status: "passed" | "failed" | "timedOut" | "skipped" | "interrupted";
  duration: number;
  retry: number;
  startTime?: string;
  workerIndex?: number;
  error?: PwError;
  errors?: PwError[];
  errorLocation?: PwLocation;
  attachments?: PwAttachment[];
  annotations?: PwAnnotation[];
  steps?: PwStep[];
}

export interface PwTest {
  projectName: string;
  projectId?: string;
  expectedStatus?: string;
  status: "expected" | "unexpected" | "flaky" | "skipped";
  annotations?: PwAnnotation[];
  timeout?: number;
  results: PwResult[];
}

export interface PwSpec {
  title: string;
  ok?: boolean;
  tags?: string[];
  id?: string;
  file: string;
  line: number;
  column?: number;
  tests: PwTest[];
}

export interface PwSuite {
  title: string;
  file?: string;
  line?: number;
  specs?: PwSpec[];
  suites?: PwSuite[];
}

export interface PwReport {
  config?: {
    version?: string;
    rootDir?: string;
    metadata?: Record<string, unknown>;
    projects?: { name?: string; id?: string; use?: Record<string, unknown> }[];
    workers?: number;
  };
  suites: PwSuite[];
  errors?: PwError[];
  stats?: {
    startTime?: string;
    duration?: number;
    expected?: number;
    unexpected?: number;
    flaky?: number;
    skipped?: number;
  };
}

/** One test (one spec in one project), with the describe-block path that leads to it. */
export interface FlatTest {
  file: string;
  line: number;
  titlePath: string[]; // describe titles (excluding the file) + test title
  title: string;
  tags: string[];
  projectName: string;
  status: PwTest["status"];
  annotations: PwAnnotation[];
  results: PwResult[];
}

export function flattenReport(report: PwReport): FlatTest[] {
  const out: FlatTest[] = [];
  const walk = (suite: PwSuite, path: string[], isFileSuite: boolean) => {
    // The top-level suite is the file; its title is the file name, which is not a describe block.
    const here = isFileSuite ? path : [...path, suite.title];
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        out.push({
          file: spec.file,
          line: spec.line,
          titlePath: [...here, spec.title],
          title: spec.title,
          tags: spec.tags ?? [],
          projectName: test.projectName ?? "",
          status: test.status,
          annotations: test.annotations ?? [],
          results: test.results ?? [],
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, here, false);
  };
  for (const s of report.suites ?? []) walk(s, [], true);
  return out;
}

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;]*m/g;

export function stripAnsi(s: string | undefined): string {
  return (s ?? "").replace(ANSI, "");
}
