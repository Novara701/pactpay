import { TIMELINE_STEPS, stepIndex, type OrderStatus } from '@/lib/status';
import { Badge } from './ui';

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const current = stepIndex(status);

  return (
    <ol className="space-y-0">
      {TIMELINE_STEPS.map((step, i) => {
        const stepIdx = stepIndex(step.status);
        const done = current >= stepIdx;
        const active = current === stepIdx;
        return (
          <li
            key={step.status}
            className="flex items-start gap-4 py-4 ledger-rule first:border-t-0 last:border-b-0 relative"
          >
            <div className="flex flex-col items-center pt-1">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-[11px] font-mono ${
                  done
                    ? 'border-seal bg-seal text-vault shadow-glow'
                    : active
                    ? 'border-brass bg-brass/5 text-brass-dark'
                    : 'border-rule text-ink-light bg-vault'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              {i < TIMELINE_STEPS.length - 1 && (
                <span className="mx-auto h-[2.5rem] w-0.5 ${
                  done ? 'bg-seal' : active ? 'bg-brass' : 'bg-rule/40'
                }" />
              )}
            </div>
            <div className="flex-1">
              <p className={`font-medium ${done ? 'text-ink' : 'text-ink-light'}`}>
                {step.label}
              </p>
              {active && (
                <p className="text-sm text-brass-dark mt-0.5">Current status</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
