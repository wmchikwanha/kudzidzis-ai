// Sample exam text used by the "Load demo assessment" button on the New
// Assessment page. Intentionally free of any student identifiers so it flows
// through the anonymisation gate cleanly and lets a demo reach variants +
// governance log without any real student data.

export const DEMO_ASSESSMENT = {
  title: "Introduction to Macroeconomics — Test 2",
  courseCode: "ECO 201",
  subjectArea: "economics_business" as const,
  originalText: `Test 2 (60 marks, 2 hours)

Instructions: Answer all questions. Show your working. Cite any sources used.

Question 1 (20 marks)
Explain the difference between demand-pull inflation and cost-push inflation. Using a real-world example from the past ten years, discuss the policy responses a central bank might use to address each type. Your answer should include a diagrammatic illustration.

Question 2 (20 marks)
A small open economy is facing a persistent balance-of-payments deficit alongside rising unemployment. Critically evaluate the mix of monetary and fiscal policies available to the finance ministry, and explain the trade-offs your recommended policy set would involve.

Question 3 (20 marks)
"Foreign direct investment is unambiguously good for developing economies."
Discuss this statement, drawing on both theoretical arguments and empirical evidence. Reference at least two case studies from sub-Saharan Africa.`,
};