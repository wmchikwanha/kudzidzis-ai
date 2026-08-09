// In-app product tour. A lightweight guided walkthrough that follows the
// lecturer through the real workflow (paste → anonymise → variants → log →
// export) rather than a modal slideshow, so what they see is the actual app.
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

export type TourStep = {
  key: string;
  title: string;
  body: string;
  /** Matches the current pathname when the lecturer is on this step's screen. */
  match: (pathname: string) => boolean;
  hint: string;
};

export const TOUR_STEPS: TourStep[] = [
  {
    key: "dashboard",
    title: "1 · Start from your dashboard",
    body: "Every assessment you redesign lives here with its status: draft, variants generated, or log generated.",
    hint: "Click “+ New assessment” to begin.",
    match: (p) => p.startsWith("/dashboard"),
  },
  {
    key: "paste",
    title: "2 · Upload or paste a question",
    body: "Paste the original exam question, or upload a PDF / DOCX and we'll pull the text out. Give it a title, course code and subject area.",
    hint: "In a hurry? Use “Load demo assessment”, then “Continue to privacy check”.",
    match: (p) => p.endsWith("/assessments/new"),
  },
  {
    key: "anonymise",
    title: "3 · Pass the privacy check",
    body: "Nothing reaches any AI service until this gate passes. We scan for student names, Zimbabwean national IDs, phone numbers, emails and individual marks.",
    hint: "Redact anything flagged, then continue to generate variants.",
    match: (p) => p.includes("/anonymise"),
  },
  {
    key: "variants",
    title: "4 · Generate the three versions",
    body: "You get an AI-Assisted, AI-Limited and AI-Resistant version of the same assessment, each with a workforce alignment score out of 100 and Zimbabwean context anchors.",
    hint: "Expand a card to read it, or regenerate any single version.",
    match: (p) => p.includes("/results") || p.includes("/processing"),
  },
  {
    key: "log",
    title: "5 · Download the governance log",
    body: "A formal nine-section Faculty AI Governance Log — rationale, pedagogical justification, ZIMCHE graduate attributes and a signed declaration — downloadable as a PDF for your Dean.",
    hint: "Open “Governance Log” from the results page.",
    match: (p) => p.includes("/log"),
  },
  {
    key: "export",
    title: "6 · Export WhatsApp-ready text",
    body: "Pick a version and get clean plain text, auto-split into 1,500-character messages so it pastes straight into a class WhatsApp group.",
    hint: "Copy each message block in order. That's the whole tour — you're done.",
    match: (p) => p.includes("/export"),
  },
];

const STORAGE_KEY = "kudzidzisai.tour.completed";

type TourContextValue = {
  active: boolean;
  index: number;
  step: TourStep;
  total: number;
  start: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
};

const TourContext = createContext<TourContextValue | null>(null);

export function TourProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Follow the lecturer: if they navigate to a screen that belongs to a later
  // (or earlier) step, move the tour card with them.
  useEffect(() => {
    if (!active) return;
    const i = TOUR_STEPS.findIndex((s) => s.match(pathname));
    if (i >= 0) setIndex(i);
  }, [active, pathname]);

  const value = useMemo<TourContextValue>(
    () => ({
      active,
      index,
      total: TOUR_STEPS.length,
      step: TOUR_STEPS[Math.min(index, TOUR_STEPS.length - 1)],
      start: () => {
        const i = TOUR_STEPS.findIndex((s) => s.match(pathname));
        setIndex(i >= 0 ? i : 0);
        setActive(true);
      },
      stop: () => {
        setActive(false);
        try {
          localStorage.setItem(STORAGE_KEY, "1");
        } catch {
          /* storage unavailable — tour simply reappears next visit */
        }
      },
      next: () => setIndex((i) => Math.min(i + 1, TOUR_STEPS.length - 1)),
      prev: () => setIndex((i) => Math.max(i - 1, 0)),
    }),
    [active, index, pathname],
  );

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used inside <TourProvider>");
  return ctx;
}

export function hasCompletedTour() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}