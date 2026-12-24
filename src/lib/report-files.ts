// Progress-report PDFs attached to Messages: private storage, one file per mail thread.
export const REPORT_BUCKET = "progress-reports";
export const reportPath = (threadId: number) => `${threadId}.pdf`;
