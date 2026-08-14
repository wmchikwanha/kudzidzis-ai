import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AboutModal() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          About this demo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
            About KudzidzisAI
          </DialogTitle>
          <DialogDescription>
            What the Governance Log is, and how this demo session behaves.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 text-sm text-foreground">
          <section className="space-y-1.5">
            <h3 className="font-semibold text-primary">The Faculty AI Governance Log</h3>
            <p className="text-muted-foreground">
              Redesigning an assessment for the AI era is a judgement call, and judgement calls need a
              paper trail. The Governance Log is a formal, printable record generated alongside every
              redesign. It sets out nine numbered sections: identification of the course and lecturer
              role, a summary of the original assessment, the rationale for the redesign, the AI tools
              considered and used, the pedagogical justification, the workforce alignment reasoning,
              a ZIMCHE graduate attributes mapping, integrity and fairness considerations, and a
              signed declaration.
            </p>
            <p className="text-muted-foreground">
              The log JSON is hashed (SHA-256 over a canonical form) so the PDF you file can be checked
              against the record it came from. In practice it is the document you put in front of a Dean,
              an external examiner, or a quality assurance review when asked why an assessment changed.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-primary">How the demo session works</h3>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                No sign-up. Opening the dashboard creates a disposable demo session automatically, and
                you pick a role — Lecturer, Dean, or QA Officer — purely to decide what you see first.
              </li>
              <li>
                Everything you create belongs to that session only. "Reset demo" clears it and starts a
                fresh one, so treat any work here as throwaway.
              </li>
              <li>
                Nothing reaches an AI service until the anonymisation gate passes. A server-side
                tripwire rejects text containing national ID or email patterns outright.
              </li>
              <li>
                Sample questions on the dashboard let you reach variants, a scored workforce alignment,
                a governance log, and WhatsApp-ready export in one click — no pasting needed.
              </li>
              <li>
                This is a proof of concept. Generated content is a drafting aid: review it, and treat
                anything tagged <span className="font-medium text-foreground">[VERIFY]</span> as unconfirmed.
              </li>
            </ul>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
