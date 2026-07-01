// Home Pantry — runtime config.
// execUrl: the Google Apps Script /exec URL (filled in after the backend is deployed).
// While empty, the app runs in LOCAL mode (saves the reorder list to localStorage) so it
// is fully usable/testable without the backend. Once execUrl is set, it POSTs to the Sheet
// and reads the live list from ?action=list.
window.PANTRY_CONFIG = {
  execUrl: "https://script.google.com/macros/s/AKfycbwuxuDrDI8TY-eTKSlup5LOfD-O1ZN0jWTDMJZVYK17rEtS32yz5HXwJDJCOgJvkoQe/exec",
  submittedBy: "Home"
};
