// popup.js - Show form immediately, populate from scraper if available

document.addEventListener('DOMContentLoaded', () => {
  const txtTitle = document.getElementById('job-title');
  const txtCompany = document.getElementById('company');
  const selectStatus = document.getElementById('status');
  const txtDescription = document.getElementById('description');
  const hiddenUrl = document.getElementById('url');
  const btnSave = document.getElementById('btn-save');
  const btnDashboard = document.getElementById('btn-dashboard');
  const statusMessage = document.getElementById('status-message');
  const scrapeIndicator = document.getElementById('scrape-indicator');

  // Show the form immediately — no waiting
  hiddenUrl.value = '';

  // Try to scrape in the background and fill if successful
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs.length) return;

    const activeTab = tabs[0];
    const url = activeTab.url || '';

    // Skip non-scrapable pages
    if (
      url.startsWith('chrome://') ||
      url.startsWith('chrome-extension://') ||
      url.startsWith('about:') ||
      url.startsWith('file://')
    ) {
      return;
    }

    // Set the URL immediately
    hiddenUrl.value = url;

    // Show a subtle "fetching..." hint in the description
    txtDescription.placeholder = '⏳ Fetching job description from page...';

    // The content script uses async/MutationObserver so we give it enough time
    // Chrome's default message timeout is well over 6s, so this is fine
    chrome.tabs.sendMessage(activeTab.id, { action: 'scrapeJob' }, (response) => {
      // Reset placeholder
      txtDescription.placeholder = 'Paste or edit the job description here...';

      // Suppress any error — failure is fine, user can fill manually
      if (chrome.runtime.lastError) {
        // Try injecting the content script programmatically as a fallback
        chrome.scripting.executeScript(
          { target: { tabId: activeTab.id }, files: ['content.js'] },
          () => {
            if (chrome.runtime.lastError) return;
            // Retry once after injection
            chrome.tabs.sendMessage(activeTab.id, { action: 'scrapeJob' }, (retryResponse) => {
              if (chrome.runtime.lastError || !retryResponse) return;
              populateFields(retryResponse);
            });
          }
        );
        return;
      }

      if (!response) return;
      populateFields(response);
    });
  });

  function populateFields(response) {
    let filledCount = 0;

    if (!txtTitle.value && response.title) {
      txtTitle.value = response.title;
      filledCount++;
    }
    if (!txtCompany.value && response.company) {
      txtCompany.value = response.company;
      filledCount++;
    }
    if (!txtDescription.value && response.description) {
      txtDescription.value = response.description;
      filledCount++;
    }
    if (response.url) hiddenUrl.value = response.url;

    if (scrapeIndicator && filledCount > 0) {
      scrapeIndicator.textContent = `✓ Auto-filled ${filledCount} field${filledCount > 1 ? 's' : ''} from page`;
      scrapeIndicator.style.color = '#10b981';
      setTimeout(() => { scrapeIndicator.textContent = ''; }, 3000);
    } else if (scrapeIndicator && filledCount === 0) {
      scrapeIndicator.textContent = 'ℹ️ Fill in details manually';
      scrapeIndicator.style.color = '#94a3b8';
      setTimeout(() => { scrapeIndicator.textContent = ''; }, 3000);
    }
  }

  // Handle Save
  btnSave.addEventListener('click', () => {
    const job = {
      id: Date.now().toString(),
      title: txtTitle.value.trim(),
      company: txtCompany.value.trim(),
      description: txtDescription.value.trim(),
      url: hiddenUrl.value,
      status: selectStatus.value,
      dateApplied: new Date().toISOString().split('T')[0],
      feedback: '',
      notes: ''
    };

    if (!job.title || !job.company) {
      showStatus('Please fill in Job Title and Company.', 'error');
      return;
    }

    btnSave.disabled = true;
    btnSave.textContent = 'Saving...';

    chrome.storage.local.get(['jobs'], (result) => {
      const jobs = result.jobs || [];
      jobs.push(job);
      chrome.storage.local.set({ jobs }, () => {
        btnSave.disabled = false;
        btnSave.textContent = '✓ Saved!';
        showStatus('Job saved to your tracker!', 'success');
        setTimeout(() => { btnSave.textContent = 'Save to Tracker'; }, 2000);
      });
    });
  });

  // Open Dashboard
  btnDashboard.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  document.getElementById('link-dashboard').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });

  function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.style.display = 'block';
    statusMessage.className = `status-message ${type}`;
    setTimeout(() => { statusMessage.style.display = 'none'; }, 3000);
  }
});
