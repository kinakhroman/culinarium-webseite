/** Bearbeitungsstand einer Ausschreibung, wie er im Admin gewählt werden kann. */
export const TENDER_STATUS = {
  NEW: "Neu",
  REVIEW: "Wird geprüft",
  OFFER: "Angebot in Arbeit",
  SUBMITTED: "Angebot abgegeben",
  WON: "Zuschlag bekommen",
  LOST: "Nicht bekommen",
  DISMISSED: "Verworfen",
} as const;
export type TenderStatus = keyof typeof TENDER_STATUS;
