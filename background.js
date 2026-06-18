// background.js - Service worker for JobSphere Extension

// Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

  // Generic fetch proxy — called from dashboard/ai-api to avoid CORS issues.
  // Service worker fetch requests don't carry a browser Origin header, so
  // APIs like Anthropic process them as normal server requests (no CORS gate).
  if (request.action === "proxyFetch") {
    const { url, init } = request;
    fetch(url, init)
      .then(async (res) => {
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { data = { _rawText: text }; }
        if (!res.ok) {
          const msg = data?.error?.message || data?.message || `API returned status ${res.status}`;
          sendResponse({ success: false, error: msg });
        } else {
          sendResponse({ success: true, data });
        }
      })
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // keep channel open for async sendResponse
  }

  if (request.action === "showNotification") {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: request.title || "Job Application Detected",
      message: request.message || "Would you like to save this job to your tracker?",
      buttons: [{ title: "Save Application" }, { title: "Ignore" }],
      priority: 2
    }, (notificationId) => {
      // Store the pending job info temporarily, keyed by notificationId
      if (request.jobData) {
        chrome.storage.local.set({ [`pending_job_${notificationId}`]: request.jobData });
      }
    });
    sendResponse({ status: "notification_created" });
  }
  return true;
});

// Handle notification button clicks
chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (buttonIndex === 0) { // "Save Application" button clicked
    const storageKey = `pending_job_${notificationId}`;
    chrome.storage.local.get([storageKey, 'jobs'], (result) => {
      const pendingJob = result[storageKey];
      if (pendingJob) {
        const jobs = result.jobs || [];
        // Add ID and timestamp
        pendingJob.id = Date.now().toString();
        pendingJob.dateApplied = new Date().toISOString().split('T')[0];
        pendingJob.status = "Applied";
        
        jobs.push(pendingJob);
        chrome.storage.local.set({ jobs: jobs }, () => {
          chrome.storage.local.remove(storageKey);
          
          // Show confirmation
          chrome.notifications.create({
            type: "basic",
            iconUrl: "icons/icon128.png",
            title: "Application Saved!",
            message: `Successfully saved ${pendingJob.title} at ${pendingJob.company}.`,
            priority: 1
          });
        });
      }
    });
  } else {
    // Ignore clicked, cleanup
    chrome.storage.local.remove(`pending_job_${notificationId}`);
  }
});
