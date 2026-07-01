// Home Pantry — runtime config.
// execUrl: the Google Apps Script /exec URL (filled in after the backend is deployed).
// While empty, the app runs in LOCAL mode (saves the reorder list to localStorage) so it
// is fully usable/testable without the backend. Once execUrl is set, it POSTs to the Sheet
// and reads the live list from ?action=list.
window.PANTRY_CONFIG = {
  execUrl: "",            // e.g. "https://script.google.com/macros/s/AKfyc.../exec"
  submittedBy: "Home"
};
