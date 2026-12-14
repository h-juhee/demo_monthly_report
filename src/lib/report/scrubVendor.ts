export function scrubVendor(w: unknown): unknown {
  const c = JSON.parse(JSON.stringify(w)) as {
    report?: Record<string, unknown>;
    meta?: unknown;
  };
  delete c.meta;
  const r = c.report as
    | {
        warnings?: unknown[];
        executionItems?: {
          vendor?: string;
        }[];
        contractCheck?: {
          comparable?: {
            vendor?: string;
          }[];
        };
        dataset?: {
          months?: {
            executionItems?: {
              vendor?: string;
            }[];
          }[];
        };
        metrics?: {
          monthly?: {
            executionItems?: {
              vendor?: string;
            }[];
          }[];
        };
      }
    | undefined;
  if (r) {
    r.warnings = [];
    r.executionItems?.forEach((it) => {
      if (it) it.vendor = "";
    });
    r.contractCheck?.comparable?.forEach((x) => {
      if (x) x.vendor = "";
    });
    r.dataset?.months?.forEach((m) =>
      m.executionItems?.forEach((it) => {
        if (it) it.vendor = "";
      }),
    );
    r.metrics?.monthly?.forEach((m) =>
      m.executionItems?.forEach((it) => {
        if (it) it.vendor = "";
      }),
    );
  }
  return c;
}
