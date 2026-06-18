// content.js - Scrapes page data and detects job application submissions

// Helper to clean up strings
function cleanText(text) {
  if (!text) return '';
  return text.trim().replace(/\s+/g, ' ');
}

// Wait for an element matching a selector to appear in the DOM (with timeout)
function waitForElement(selectors, timeoutMs = 5000) {
  return new Promise((resolve) => {
    const selectorList = Array.isArray(selectors) ? selectors : [selectors];

    // Check if already present
    for (const sel of selectorList) {
      const el = document.querySelector(sel);
      if (el && el.innerText?.trim().length > 20) {
        return resolve(el);
      }
    }

    const observer = new MutationObserver(() => {
      for (const sel of selectorList) {
        const el = document.querySelector(sel);
        if (el && el.innerText?.trim().length > 20) {
          observer.disconnect();
          return resolve(el);
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, timeoutMs);
  });
}

// --- Platform-specific scrapers ---

async function scrapeLinkedIn() {
  const url = window.location.href;

  // Title — LinkedIn uses h1 with specific classes or just h1
  const titleEl =
    document.querySelector('.job-details-jobs-unified-top-card__job-title h1') ||
    document.querySelector('.jobs-unified-top-card__job-title h1') ||
    document.querySelector('h1.t-24') ||
    document.querySelector('h1');
  const title = cleanText(titleEl?.textContent);

  // Company
  const companyEl =
    document.querySelector('.job-details-jobs-unified-top-card__company-name a') ||
    document.querySelector('.job-details-jobs-unified-top-card__company-name') ||
    document.querySelector('.jobs-unified-top-card__company-name a') ||
    document.querySelector('.jobs-unified-top-card__company-name') ||
    document.querySelector('[data-control-name="company_link"]');
  const company = cleanText(companyEl?.textContent);

  // Description — wait for #job-details or .jobs-description to appear
  let descEl = await waitForElement([
    '#job-details',
    '.jobs-description__content',
    '.jobs-description-content__text',
    '.jobs-box__html-content',
    '[class*="description__text"]',
    'article',
  ], 6000);

  // Fallback: any div whose id/class contains "description" and has enough text
  if (!descEl || descEl.innerText?.trim().length < 50) {
    const candidates = Array.from(document.querySelectorAll('div, section, article'));
    descEl = candidates.find(el => {
      const idClass = (el.id + ' ' + el.className).toLowerCase();
      return (idClass.includes('description') || idClass.includes('about')) &&
             el.innerText?.trim().length > 100;
    }) || null;
  }

  const description = cleanText(descEl?.innerText);

  return { title, company, description, url };
}

function scrapeIndeed() {
  const url = window.location.href;
  const title = cleanText(
    document.querySelector('.jobsearch-JobInfoHeader-title')?.textContent ||
    document.querySelector('h1')?.textContent
  );
  const company = cleanText(
    document.querySelector('[data-company-name="true"]')?.textContent ||
    document.querySelector('.jobsearch-CompanyInfoContainer')?.textContent ||
    document.querySelector('.jobsearch-InlineCompanyRating div')?.textContent
  );
  const description = cleanText(
    document.querySelector('#jobDescriptionText')?.textContent ||
    document.querySelector('.jobsearch-JobComponent-description')?.textContent
  );
  return { title, company, description, url };
}

function scrapeGreenhouse() {
  const url = window.location.href;
  const title = cleanText(
    document.querySelector('.app-title')?.textContent ||
    document.querySelector('h1')?.textContent
  );
  const company = cleanText(
    document.querySelector('.company-name')?.textContent ||
    document.querySelector('.header-logo img')?.getAttribute('alt') ||
    document.title.split(' at ')[1] ||
    document.title.split(' - ')[0]
  );
  const description = cleanText(
    document.querySelector('#content')?.textContent ||
    document.querySelector('.main-content')?.textContent
  );
  return { title, company, description, url };
}

function scrapeLever() {
  const url = window.location.href;
  const title = cleanText(
    document.querySelector('.posting-header h2')?.textContent ||
    document.querySelector('h2')?.textContent ||
    document.querySelector('h1')?.textContent
  );
  const company = cleanText(
    document.querySelector('.main-header-logo img')?.getAttribute('alt') ||
    document.title.split(' - ')[0]
  );
  const description = cleanText(
    document.querySelector('.content')?.textContent
  );
  return { title, company, description, url };
}

function scrapeWorkday() {
  const url = window.location.href;
  const title = cleanText(
    document.querySelector('[data-automation-id="jobPostingHeader"]')?.textContent ||
    document.querySelector('h1')?.textContent
  );
  const company = cleanText(
    document.querySelector('[data-automation-id="jobPostingCompanyName"]')?.textContent ||
    document.title.split(' - ')[0]
  );
  const description = cleanText(
    document.querySelector('[data-automation-id="jobPostingDescription"]')?.textContent ||
    document.querySelector('.wd-text')?.textContent
  );
  return { title, company, description, url };
}

function scrapeGeneric() {
  const url = window.location.href;
  const title = cleanText(document.querySelector('h1')?.textContent || document.title);

  const ogCompany = document.querySelector('meta[property="og:site_name"]')?.getAttribute('content');
  let company;
  if (ogCompany) {
    company = ogCompany;
  } else {
    const titleParts = document.title.split(/ at | - | \| /i);
    company = cleanText(titleParts.length > 1 ? titleParts[1] : window.location.hostname.replace('www.', ''));
  }

  // Find the largest text block that looks like a job description
  const candidates = Array.from(document.querySelectorAll('div, section, article, main'));
  let bestEl = null;
  let maxLen = 0;
  for (const el of candidates) {
    const idClass = (el.id + ' ' + el.className).toLowerCase();
    if (
      idClass.includes('description') ||
      idClass.includes('job-detail') ||
      idClass.includes('about') ||
      idClass.includes('content') ||
      idClass.includes('overview')
    ) {
      const len = el.innerText?.trim().length || 0;
      if (len > maxLen && len < 20000) {
        maxLen = len;
        bestEl = el;
      }
    }
  }

  const description = cleanText(bestEl?.innerText || '');
  return { title, company, description, url };
}

// Main scraper dispatcher
async function extractJobDetails() {
  const url = window.location.href;
  let data;

  if (url.includes('linkedin.com/jobs')) {
    data = await scrapeLinkedIn();
  } else if (url.includes('indeed.com')) {
    data = scrapeIndeed();
  } else if (url.includes('greenhouse.io') || url.includes('boards.greenhouse')) {
    data = scrapeGreenhouse();
  } else if (url.includes('lever.co')) {
    data = scrapeLever();
  } else if (url.includes('myworkdayjobs.com') || url.includes('workday.com')) {
    data = scrapeWorkday();
  } else {
    data = scrapeGeneric();
  }

  // Final fallbacks
  if (!data.title) data.title = document.title || 'Unknown Job Title';
  if (!data.company) data.company = window.location.hostname.replace('www.', '');
  if (!data.description) data.description = '';  // Leave empty so user pastes — don't show an error message

  return data;
}

// Listener for requests from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scrapeJob') {
    extractJobDetails().then(jobData => {
      sendResponse(jobData);
    }).catch(() => {
      sendResponse({ title: '', company: '', description: '', url: window.location.href });
    });
    return true; // Keep channel open for async response
  }
});

// Auto-detect application submissions
function setupSubmissionListener() {
  document.addEventListener('submit', (e) => {
    const form = e.target;
    const formText = form.innerText.toLowerCase();
    const actionAttr = (form.getAttribute('action') || '').toLowerCase();

    const isJobForm =
      formText.includes('resume') ||
      formText.includes('cv') ||
      formText.includes('apply') ||
      actionAttr.includes('apply') ||
      actionAttr.includes('submit') ||
      window.location.href.includes('apply');

    if (isJobForm) {
      extractJobDetails().then(jobData => {
        setTimeout(() => {
          chrome.runtime.sendMessage({
            action: 'showNotification',
            title: 'Job Application Detected',
            message: `Did you just apply for ${jobData.title} at ${jobData.company}? Click to add to your tracker!`,
            jobData
          });
        }, 1500);
      });
    }
  });

  // LinkedIn Easy Apply submit button
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button');
    if (!target) return;
    const btnText = target.innerText.trim().toLowerCase();
    if (btnText === 'submit application' || target.closest('[aria-label="Submit application"]')) {
      extractJobDetails().then(jobData => {
        setTimeout(() => {
          chrome.runtime.sendMessage({
            action: 'showNotification',
            title: 'Applied on LinkedIn?',
            message: `Log your application for ${jobData.title} at ${jobData.company}?`,
            jobData
          });
        }, 2000);
      });
    }
  });
}

setupSubmissionListener();
