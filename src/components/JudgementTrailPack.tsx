import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  TRAIL_ARTEFACTS,
  TRAIL_EMPHASIS,
  trailPackMarkdown,
  downloadText,
} from "@/lib/judgementTrail";
import type { VariantKind } from "@/lib/aiProvider";

export function JudgementTrailPack({
  variant,
  assessmentTitle,
}: {
  variant: VariantKind;
  assessmentTitle: string;
}) {
  const [open, setOpen] = useState(false);
  const emphasis = TRAIL_EMPHASIS[variant];

  return (
    <div className="mt-3 rounded-md border border-primary/25 bg-primary/5 px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
        Judgement Trail Pack · process evidence
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{emphasis.headline}</p>

      <ul className="mt-2 space-y-1 text-xs">
        {TRAIL_ARTEFACTS.map((a) => (
          <li key={a.id} className="flex items-start gap-1.5">
            <span className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
            <span>
              <span className="font-medium">{a.name}</span>
              {emphasis.primary.includes(a.id) && (
                <span className="ml-1 rounded bg-primary/15 px-1 text-[9px] uppercase tracking-wide text-primary">
                  weighted
                </span>
              )}
              <span className="text-muted-foreground"> — {a.evidences}</span>
            </span>
          </li>
        ))}
      </ul>

      {open && (
        <div className="mt-3 space-y-3 border-t border-primary/20 pt-3">
          {TRAIL_ARTEFACTS.map((a) => (
            <div key={a.id} className="text-xs">
              <div className="font-medium text-primary">{a.name}</div>
              <p className="mt-0.5 text-muted-foreground">
                <span className="text-foreground">Student submits:</span> {a.whatStudentSubmits}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                <span className="text-foreground">What good looks like:</span> {a.markerNote}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button className="text-xs text-primary hover:underline" onClick={() => setOpen((v) => !v)}>
          {open ? "Hide details" : "What students submit"}
        </button>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs"
          onClick={() =>
            downloadText(
              `judgement-trail-${variant}.txt`,
              trailPackMarkdown(variant, assessmentTitle),
            )
          }
        >
          Download templates
        </Button>
      </div>
    </div>
  );
}
