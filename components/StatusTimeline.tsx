import { TIMELINE_STEPS, stepIndex, type OrderStatus } from '@/lib/status';

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const current = stepIndex(status);

  return (
    <ol className="space-y-0">
      {TIMELINE_STEPS.map((step, i) => {
        const stepIdx = stepIndex(step.status);
        const done = current >= stepIdx;
        const active = current === stepIdx;
        return (
          <li key={step.status} className="flex items-start gap-4 py-3 ledger-rule first:border-t-0">
            <div className="flex flex-col items-center pt-0.5">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-mono ${
                  done
                    ? 'border-seal bg-seal text-paper'
                    : 'border-rule text-ink-light bg-paper'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
            </div>
            <div className="flex-1">
              <p className={`font-medium ${done ? 'text-ink' : 'text-ink-light'}`}>{step.label}</p>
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
