import type { SubjectArea } from "@/lib/subjectAreas";

export type SampleQuestion = {
  id: string;
  title: string;
  courseCode: string;
  subjectArea: SubjectArea;
  summary: string;
  originalText: string;
};

// Zimbabwe-focused sample exam questions so a lecturer can generate variants
// immediately without pasting anything. Deliberately free of any student
// identifiers so they pass the anonymisation gate cleanly.
export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    id: "eco-inflation",
    title: "Macroeconomics — Inflation & Currency Policy",
    courseCode: "ECO 201",
    subjectArea: "economics_business",
    summary: "Multi-currency pricing, inflation and central bank policy trade-offs.",
    originalText: `Question 1 (25 marks)
Distinguish between demand-pull and cost-push inflation. With reference to a multi-currency economy where retailers quote both local currency and USD prices, explain the policy instruments a central bank can realistically use to stabilise prices. Illustrate your answer with a diagram.

Question 2 (25 marks)
A small open economy runs a persistent current account deficit while formal-sector employment falls and informal trading grows. Critically evaluate the monetary and fiscal policy mix available to the finance ministry and state the trade-offs of your recommended package.`,
  },
  {
    id: "agri-maize",
    title: "Agricultural Economics — Smallholder Maize Yields",
    courseCode: "AGR 210",
    subjectArea: "agriculture",
    summary: "Rain-fed smallholder maize production, input costs and drought risk.",
    originalText: `Question 1 (20 marks)
A communal farming household cultivates 1.5 hectares of rain-fed maize. Explain how planting date, fertiliser regime and rainfall distribution each affect expected yield, and outline how the household should sequence decisions across one cropping season.

Question 2 (30 marks)
Given rising fertiliser prices and increasingly erratic rainfall, evaluate two conservation-agriculture practices the household could adopt. Justify your recommendation on both agronomic and household-income grounds.`,
  },
  {
    id: "computing-mobilemoney",
    title: "Software Engineering — Mobile Money Payment Service",
    courseCode: "CS 304",
    subjectArea: "computing",
    summary: "Design an offline-tolerant mobile money integration for a retail SME.",
    originalText: `Question 1 (30 marks)
A retail SME wants to accept mobile money payments at ten branches, some with intermittent network coverage. Produce a design for the payment service covering data model, failure handling for timed-out transactions, reconciliation, and how you would prevent double-charging a customer.

Question 2 (20 marks)
Explain how you would test the reconciliation logic. Specify the test cases that matter most and justify why each one protects the business.`,
  },
  {
    id: "health-primarycare",
    title: "Public Health — Primary Care Clinic Triage",
    courseCode: "PHS 220",
    subjectArea: "health_sciences",
    summary: "Resource-constrained triage and referral decisions at a rural clinic.",
    originalText: `Question 1 (25 marks)
A rural clinic staffed by two nurses serves a catchment of 8,000 people with no on-site doctor and a single ambulance shared across the district. Describe a triage protocol for a morning with 60 waiting patients, and justify the clinical and ethical reasoning behind your prioritisation.

Question 2 (25 marks)
Discuss how you would monitor whether the protocol improves outcomes, naming the indicators you would collect and their limitations in a low-resource setting.`,
  },
  {
    id: "law-contract",
    title: "Commercial Law — Contract Formation in Informal Trade",
    courseCode: "LAW 214",
    subjectArea: "humanities_law",
    summary: "Oral agreements, proof and enforceability in informal-sector trade.",
    originalText: `Question 1 (25 marks)
Two traders conclude an oral agreement for the supply of goods, confirmed only through messages and a mobile money receipt. Advise on whether an enforceable contract exists, and on what evidence a court would rely.

Question 2 (25 marks)
"Written formalities protect the weaker party." Critically discuss this statement with reference to informal-sector commerce, and consider whether the law adequately serves traders who do not use written contracts.`,
  },
];
