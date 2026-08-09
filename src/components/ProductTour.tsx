import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { TOUR_STEPS, hasCompletedTour, useTour } from "@/lib/tour";

/** Floating walkthrough card, plus a first-visit invitation to start the tour. */
export function ProductTour() {
  const { active, index, step, total, start, stop, next, prev } = useTour();
  const [invite, setInvite] = useState(false);

  useEffect(() => {
    if (!hasCompletedTour()) setInvite(true);
  }, []);

  function dismissInvite() {
    setInvite(false);
  }

  if (!active) {
    if (!invite) return null;
    return (
      <div className="fixed bottom-5 right-5 z-50 w-[19rem] rounded-lg border border-primary/30 bg-card p-4 shadow-lg animate-fade-in">
        <div
          className="text-sm text-primary"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
        >
          New here? Take the 6-step tour
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          We'll walk you from pasting a question through to WhatsApp-ready text for your class.
        </p>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={() => {
              dismissInvite();
              start();
            }}
          >
            Start tour
          </Button>
          <Button size="sm" variant="ghost" onClick={dismissInvite}>
            Not now
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 w-[21rem] rounded-lg border border-primary/40 bg-card p-4 shadow-xl animate-scale-in">
      <div className="flex items-start justify-between gap-2">
        <div
          className="text-sm text-primary"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
        >
          {step.title}
        </div>
        <button
          onClick={stop}
          aria-label="Close tour"
          className="text-xs text-muted-foreground hover:text-primary"
        >
          ✕
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-foreground">{step.body}</p>
      <p className="mt-2 border-l-2 border-accent bg-accent/5 px-2 py-1.5 text-xs text-muted-foreground">
        {step.hint}
      </p>

      <div className="mt-3 flex items-center gap-1.5">
        {TOUR_STEPS.map((s, i) => (
          <span
            key={s.key}
            className={
              "h-1.5 flex-1 rounded-full " +
              (i <= index ? "bg-primary" : "bg-border")
            }
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Step {index + 1} of {total}
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" disabled={index === 0} onClick={prev}>
            Back
          </Button>
          {index === total - 1 ? (
            <Button size="sm" onClick={stop}>
              Finish
            </Button>
          ) : (
            <Button size="sm" onClick={next}>
              Next
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}