import { useState } from 'preact/hooks';
import type { NpcEntry } from '../types/wiki';
import { handleLinkClick, withBase } from '../lib/router';
import { AutoLinkText } from './AutoLinkText';
import { CheckIcon, WarningIcon } from './Icons';

export function QuestFlowchart({ npc }: { npc: NpcEntry }) {
  const storageKey = `ds3wiki:quest:${npc.slug}`;
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [selectedId, setSelectedId] = useState<string | null>(npc.questSteps[0]?.id ?? null);

  const toggleStep = (stepId: string) => {
    setCompleted((prev) => {
      const next = prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const resetProgress = () => {
    setCompleted([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  };

  const stepMap = new Map(npc.questSteps.map((s) => [s.id, s]));

  return (
    <div>
      {npc.warnings.length > 0 && (
        <div class="warning-stack" role="region" aria-label="Questline cutoff warnings">
          {npc.warnings.map((w, idx) => (
            <div key={idx} class={`warning-callout ${w.severity === 'caution' ? 'caution' : ''}`}>
              <div style={{ paddingTop: '2px', color: w.severity === 'caution' ? 'var(--warn)' : 'var(--unmet)' }}>
                <WarningIcon size={18} />
              </div>
              <div>
                <div class="warning-callout-title">{w.title}</div>
                <p style={{ margin: '4px 0 0', fontSize: 'var(--size-name)' }}>
                  <AutoLinkText text={w.detail} />
                </p>
                <span class="warning-cutoff">
                  Cutoff: <strong>{w.cutoffTrigger}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {npc.questSteps.length > 0 && (
        <>
          <div class="table-meta" style={{ marginBottom: '12px' }}>
            <span>
              Progress:{' '}
              <strong class="num-pop" key={completed.length} style={{ color: 'var(--accent)' }}>
                {completed.length}/{npc.questSteps.length}
              </strong>{' '}
              steps checked (saved locally)
            </span>
            {completed.length > 0 && (
              <button type="button" class="btn btn-sm btn-ghost" onClick={resetProgress}>
                Reset tracker
              </button>
            )}
          </div>

          <div class="flowchart" role="list" aria-label={`${npc.name} quest steps`}>
            {npc.questSteps.map((step) => {
              const isDone = completed.includes(step.id);
              const isSelected = selectedId === step.id;
              const missingDeps = (step.dependsOn ?? []).filter((d) => !completed.includes(d));

              return (
                <div key={step.id} class="flow-node-wrap" role="listitem">
                  <button
                    type="button"
                    class={`flow-dot ${isDone ? 'done' : ''}`}
                    onClick={() => toggleStep(step.id)}
                    aria-label={isDone ? `Uncheck step ${step.order}` : `Mark step ${step.order} complete`}
                    title={isDone ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {isDone ? <CheckIcon size={12} /> : step.order}
                  </button>

                  <div
                    class={`flow-node ${isSelected ? 'selected' : ''} ${isDone ? 'done' : ''}`}
                    onClick={() => setSelectedId(step.id)}
                  >
                    <div class="flow-node-head">
                      <div>
                        <strong style={{ color: 'var(--accent)' }}>
                          Step {step.order}
                        </strong>
                        {step.branch && <span class="tag tag-accent" style={{ marginLeft: '8px' }}>{step.branch}</span>}
                        {step.optional && <span class="tag" style={{ marginLeft: '8px' }}>Optional</span>}
                      </div>
                      {step.locationSlug ? (
                        <a
                          href={withBase(`/areas/${step.locationSlug}`)}
                          class="tag"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLinkClick(e, `/areas/${step.locationSlug}`);
                          }}
                        >
                          {step.locationName}
                        </a>
                      ) : (
                        <span class="tag">{step.locationName}</span>
                      )}
                    </div>

                    <p style={{ margin: '4px 0', fontSize: 'var(--size-name)' }}>
                      <span class="dim">Trigger: </span>
                      <AutoLinkText text={step.trigger} />
                    </p>
                    <p style={{ margin: '4px 0', fontSize: 'var(--size-name)' }}>
                      <span class="dim">Outcome: </span>
                      <AutoLinkText text={step.outcome} />
                    </p>

                    {step.dependsOn && step.dependsOn.length > 0 && (
                      <div style={{ marginTop: '6px', fontSize: 'var(--size-small)' }} class="dim">
                        Requires:{' '}
                        {step.dependsOn.map((depId, i) => {
                          const dep = stepMap.get(depId);
                          const met = completed.includes(depId);
                          return (
                            <span key={depId}>
                              {i > 0 ? ', ' : ''}
                              <span style={{ color: met ? 'var(--gain)' : 'var(--accent)' }}>
                                Step {dep?.order ?? depId}
                              </span>
                            </span>
                          );
                        })}
                        {!isDone && missingDeps.length > 0 && (
                          <span style={{ color: 'var(--warn)', marginLeft: '6px' }}>
                            (Prerequisite unchecked)
                          </span>
                        )}
                      </div>
                    )}

                    {step.deadline && (
                      <div class="flow-deadline">
                        <strong>Deadline:</strong> <AutoLinkText text={step.deadline} />
                      </div>
                    )}

                    {step.failCondition && (
                      <div class="flow-fail">
                        <strong>Fail state:</strong> <AutoLinkText text={step.failCondition} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
