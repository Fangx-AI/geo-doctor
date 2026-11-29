// Compare a later run with the previous run's failure evidence, item by item.
// A missing id is not a fix: the same check was not observed again.
// SPDX-License-Identifier: MIT

const FAILURE = new Set(['critical', 'fail']);

export function compareRuns(before, after) {
  if (!before || !Array.isArray(before.findings)) {
    throw new Error('baseline has no findings[]');
  }
  const prior = before.findings.filter((f) => FAILURE.has(f.severity));
  const afterById = new Map((after.findings || []).map((f) => [f.id, f]));
  const items = prior.map((f) => {
    const now = afterById.get(f.id);
    let status;
    if (!now) status = 'not-observed';
    else if (FAILURE.has(now.severity)) status = 'still-failing';
    else if (now.severity === 'warn') status = 'improved';
    else status = 'cleared';
    return {
      id: f.id,
      before: f.severity,
      after: now ? now.severity : null,
      status,
      summary: f.summary,
    };
  });
  const priorIds = new Set(prior.map((f) => f.id));
  const added = (after.findings || [])
    .filter((f) => FAILURE.has(f.severity) && !priorIds.has(f.id))
    .map((f) => ({ id: f.id, severity: f.severity, summary: f.summary }));
  return {
    baselineRanAt: before.ranAt || null,
    items,
    added,
    stillFailing: items.filter((i) => i.status === 'still-failing').length,
    cleared: items.filter((i) => i.status === 'cleared').length,
    notObserved: items.filter((i) => i.status === 'not-observed').length,
  };
}
