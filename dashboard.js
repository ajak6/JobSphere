// dashboard.js - Logic for the Main JobSphere Dashboard

const SKILL_KEYWORDS = [
  // Languages
  { display: 'Python', pattern: /\bPython\b/i },
  { display: 'JavaScript', pattern: /\bJavaScript\b/i },
  { display: 'TypeScript', pattern: /\bTypeScript\b/i },
  { display: 'Java', pattern: /\bJava(?!Script)\b/i },
  { display: 'Go / Golang', pattern: /\bGolang\b|\bGo\s+(?:programming|developer|engineer)/i },
  { display: 'Rust', pattern: /\bRust\b/i },
  { display: 'C++', pattern: /\bC\+\+\b/i },
  { display: 'C#', pattern: /\bC#\b/i },
  { display: 'Ruby', pattern: /\bRuby\b/i },
  { display: 'PHP', pattern: /\bPHP\b/i },
  { display: 'Swift', pattern: /\bSwift\b/i },
  { display: 'Kotlin', pattern: /\bKotlin\b/i },
  { display: 'Scala', pattern: /\bScala\b/i },
  // Frontend
  { display: 'React', pattern: /\bReact(?:\.js)?\b/i },
  { display: 'Vue.js', pattern: /\bVue(?:\.js)?\b/i },
  { display: 'Angular', pattern: /\bAngular(?:JS)?\b/i },
  { display: 'Next.js', pattern: /\bNext(?:\.js)?\b/i },
  { display: 'Svelte', pattern: /\bSvelte(?:Kit)?\b/i },
  { display: 'Tailwind CSS', pattern: /\bTailwind(?:\s*CSS)?\b/i },
  { display: 'Redux', pattern: /\bRedux\b/i },
  { display: 'GraphQL', pattern: /\bGraphQL\b/i },
  { display: 'HTML / CSS', pattern: /\bHTML5?\b|\bCSS3?\b/i },
  // Backend
  { display: 'Node.js', pattern: /\bNode(?:\.js)?\b/i },
  { display: 'Django', pattern: /\bDjango\b/i },
  { display: 'FastAPI', pattern: /\bFastAPI\b/i },
  { display: 'Flask', pattern: /\bFlask\b/i },
  { display: 'Spring Boot', pattern: /\bSpring\s*Boot\b/i },
  { display: 'Ruby on Rails', pattern: /\bRails\b|\bRuby on Rails\b/i },
  { display: 'Express.js', pattern: /\bExpress(?:\.js)?\b/i },
  { display: 'NestJS', pattern: /\bNestJS\b/i },
  { display: 'gRPC', pattern: /\bgRPC\b/i },
  // Data / ML / AI
  { display: 'Machine Learning', pattern: /\bMachine\s+Learning\b/i },
  { display: 'Deep Learning', pattern: /\bDeep\s+Learning\b/i },
  { display: 'NLP', pattern: /\bNLP\b|\bNatural\s+Language\s+Processing\b/i },
  { display: 'TensorFlow', pattern: /\bTensorFlow\b/i },
  { display: 'PyTorch', pattern: /\bPyTorch\b/i },
  { display: 'scikit-learn', pattern: /\bscikit-?learn\b|\bsklearn\b/i },
  { display: 'Pandas', pattern: /\bPandas\b/i },
  { display: 'NumPy', pattern: /\bNumPy\b/i },
  { display: 'LLMs / Gen AI', pattern: /\bLLM[s]?\b|\bLarge\s+Language\s+Model|\bGenerative\s+AI\b|\bGenAI\b/i },
  { display: 'RAG / Embeddings', pattern: /\bRAG\b|\bRetrieval[\s-]+Augmented|\bEmbedding[s]?\b/i },
  { display: 'Computer Vision', pattern: /\bComputer\s+Vision\b/i },
  { display: 'Data Science', pattern: /\bData\s+Scien(?:ce|tist)\b/i },
  { display: 'Data Engineering', pattern: /\bData\s+Engin(?:eer|eering)\b/i },
  { display: 'Apache Spark', pattern: /\bApache\s+Spark\b|\bPySpark\b/i },
  { display: 'Snowflake', pattern: /\bSnowflake\b/i },
  { display: 'dbt', pattern: /\bdbt\b(?!\w)|\bData\s+Build\s+Tool\b/i },
  { display: 'Airflow', pattern: /\bAirflow\b/i },
  // Cloud & DevOps
  { display: 'AWS', pattern: /\bAWS\b|\bAmazon\s+Web\s+Services\b/i },
  { display: 'Azure', pattern: /\bAzure\b/i },
  { display: 'GCP', pattern: /\bGCP\b|\bGoogle\s+Cloud\b/i },
  { display: 'Docker', pattern: /\bDocker\b/i },
  { display: 'Kubernetes', pattern: /\bKubernetes\b|\bK8s\b/i },
  { display: 'Terraform', pattern: /\bTerraform\b/i },
  { display: 'CI/CD', pattern: /\bCI\/CD\b|\bContinuous\s+Integration\b/i },
  { display: 'GitHub Actions', pattern: /\bGitHub\s+Actions\b/i },
  { display: 'Linux', pattern: /\bLinux\b/i },
  { display: 'Ansible', pattern: /\bAnsible\b/i },
  { display: 'Helm', pattern: /\bHelm\b/i },
  // Databases
  { display: 'SQL', pattern: /\bSQL\b/i },
  { display: 'PostgreSQL', pattern: /\bPostgreSQL\b|\bPostgres\b/i },
  { display: 'MySQL', pattern: /\bMySQL\b/i },
  { display: 'MongoDB', pattern: /\bMongoDB\b/i },
  { display: 'Redis', pattern: /\bRedis\b/i },
  { display: 'Elasticsearch', pattern: /\bElasticsearch\b|\bOpenSearch\b/i },
  { display: 'DynamoDB', pattern: /\bDynamoDB\b/i },
  { display: 'Cassandra', pattern: /\bCassandra\b/i },
  { display: 'BigQuery', pattern: /\bBigQuery\b/i },
  // Messaging & Architecture
  { display: 'Kafka', pattern: /\bKafka\b/i },
  { display: 'RabbitMQ', pattern: /\bRabbitMQ\b/i },
  { display: 'REST APIs', pattern: /\bREST(?:ful)?\b/i },
  { display: 'Microservices', pattern: /\bMicroservices\b/i },
  { display: 'System Design', pattern: /\bSystem\s+Design\b/i },
  { display: 'Git', pattern: /\bGit\b(?!Hub)/i },
  { display: 'Agile / Scrum', pattern: /\bAgile\b|\bScrum\b/i },
  // Mobile
  { display: 'iOS', pattern: /\biOS\b/i },
  { display: 'Android', pattern: /\bAndroid\b/i },
  { display: 'React Native', pattern: /\bReact\s+Native\b/i },
  { display: 'Flutter', pattern: /\bFlutter\b/i },
  // Observability & Security
  { display: 'Datadog', pattern: /\bDatadog\b/i },
  { display: 'Prometheus', pattern: /\bPrometheus\b/i },
  { display: 'Grafana', pattern: /\bGrafana\b/i },
  { display: 'OAuth / JWT', pattern: /\bOAuth\b|\bJWT\b/i },
  // Leadership & Soft skills
  { display: 'Technical Leadership', pattern: /\bTech(?:nical)?\s+Lead(?:ership)?\b/i },
  { display: 'Cross-functional', pattern: /\bCross[-\s]+functional\b/i },
  { display: 'Stakeholder Mgmt', pattern: /\bStakeholder\b/i },
  { display: 'Mentoring', pattern: /\bMentor(?:ing|ship)?\b/i },
];

function extractSkills(text) {
  if (!text) return [];
  const found = [];
  for (const skill of SKILL_KEYWORDS) {
    if (skill.pattern.test(text)) found.push(skill.display);
  }
  return found;
}

document.addEventListener('DOMContentLoaded', () => {
  // State variables
  let currentJobs = [];
  let userProfile = { skills: '', resume: '' };
  
  // AI Config State
  let apiProvider = 'google';
  let apiKey = '';
  let apiEndpoint = '';
  let selectedModel = 'gemini-2.5-flash';
  
  let activeModalJobId = null;
  let activeAnalysisJobId = null;
  let activeAnalyticsFilter = 'all';

  // Cache DOM elements
  const tabs = document.querySelectorAll('.nav-item');
  const tabContents = document.querySelectorAll('.tab-content');
  const viewTitle = document.getElementById('view-title');
  const apiStatusIndicator = document.getElementById('api-status-indicator');

  // Modal elements
  const modal = document.getElementById('job-modal');
  const modalClose = document.getElementById('modal-close');
  const modalInputCompany = document.getElementById('modal-input-company');
  const modalInputTitle = document.getElementById('modal-input-title');
  const modalInputUrl = document.getElementById('modal-input-url');
  const modalInputStatus = document.getElementById('modal-input-status');
  const modalInputNotes = document.getElementById('modal-input-notes');
  const modalInputTranscript = document.getElementById('modal-input-transcript');
  const modalInputDescription = document.getElementById('modal-input-description');
  const modalBtnDelete = document.getElementById('modal-btn-delete');
  const modalBtnSave = document.getElementById('modal-btn-save');
  const modalBtnAnalyze = document.getElementById('modal-btn-analyze');

  // Settings DOM elements
  const providerSelect = document.getElementById('settings-provider');
  const apiKeyGroup = document.getElementById('settings-api-key-group');
  const apiKeyInput = document.getElementById('settings-api-key');
  const apiKeyHelp = document.getElementById('api-key-help');
  const endpointGroup = document.getElementById('settings-endpoint-group');
  const endpointInput = document.getElementById('settings-endpoint');
  const modelSelect = document.getElementById('settings-model');
  const customModelInput = document.getElementById('settings-model-custom');
  const btnSaveSettings = document.getElementById('btn-save-settings');
  const btnClearData = document.getElementById('btn-clear-data');
  const settingsStatus = document.getElementById('settings-status');

  // Load Initial Data
  loadData();

  // Tab switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      const targetTab = tab.getAttribute('data-tab');
      document.getElementById(`tab-${targetTab}`).classList.add('active');
      
      // Update Title
      viewTitle.textContent = tab.textContent.trim();
      
      if (targetTab === 'analysis') {
        renderAnalysisJobList();
        renderSkillAnalytics(activeAnalyticsFilter);
      }
    });
  });

  // Setup Settings Listeners
  providerSelect.addEventListener('change', (e) => {
    updateSettingsFields(e.target.value);
  });

  modelSelect.addEventListener('change', () => {
    if (modelSelect.value === 'custom') {
      customModelInput.classList.remove('hidden');
    } else {
      customModelInput.classList.add('hidden');
    }
  });

  // Analytics filter buttons
  document.getElementById('analytics-filter-group').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    renderSkillAnalytics(btn.dataset.filter);
  });

  // Load from local storage
  function loadData() {
    chrome.storage.local.get(['jobs', 'profile', 'provider', 'apiKey', 'endpoint', 'model'], (result) => {
      currentJobs = result.jobs || [];
      userProfile = result.profile || { skills: '', resume: '' };
      
      apiProvider = result.provider || 'google';
      apiKey = result.apiKey || '';
      apiEndpoint = result.endpoint || '';
      selectedModel = result.model || 'gemini-2.5-flash';

      // Update API Status
      updateApiIndicator();

      // Render Tracker Page
      renderTracker();

      // Update Settings Inputs
      providerSelect.value = apiProvider;
      updateSettingsFields(apiProvider, selectedModel, apiEndpoint);

      // Populate Profile Page
      document.getElementById('profile-skills').value = userProfile.skills || '';
      document.getElementById('profile-resume').value = userProfile.resume || '';
    });
  }

  // Handle showing/hiding settings fields based on provider selected
  function updateSettingsFields(providerKey, savedModel = null, savedEndpoint = null) {
    const providerObj = PROVIDERS[providerKey];
    if (!providerObj) return;

    // API Key input group
    if (providerObj.needsKey) {
      apiKeyGroup.style.display = 'block';
      apiKeyInput.value = apiKey;
      
      if (providerKey === 'google') {
        apiKeyHelp.innerHTML = `Your API key is stored locally. Obtain a free key from <a href="https://aistudio.google.com/" target="_blank">Google AI Studio</a>.`;
      } else if (providerKey === 'openai') {
        apiKeyHelp.innerHTML = `Your OpenAI API Key. Obtain from <a href="https://platform.openai.com/api-keys" target="_blank">OpenAI Platform</a>.`;
      } else if (providerKey === 'anthropic') {
        apiKeyHelp.innerHTML = `Your Anthropic API Key. Obtain from <a href="https://console.anthropic.com/" target="_blank">Anthropic Console</a>.`;
      }
    } else {
      apiKeyGroup.style.display = 'none';
      apiKeyInput.value = '';
    }

    // Endpoint input group
    if (providerKey === 'ollama') {
      endpointGroup.style.display = 'block';
      endpointInput.value = savedEndpoint || providerObj.defaultEndpoint;
    } else if (providerKey === 'openai' || providerKey === 'anthropic') {
      // Optionally let users change base URLs (e.g. for proxy/local endpoint)
      endpointGroup.style.display = 'block';
      endpointInput.value = savedEndpoint || providerObj.defaultEndpoint;
    } else {
      endpointGroup.style.display = 'none';
      endpointInput.value = '';
    }

    // Populate model list
    modelSelect.innerHTML = '';
    providerObj.models.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.name;
      modelSelect.appendChild(opt);
    });

    // Handle initial custom selection or custom value
    const hasPredefined = providerObj.models.some(m => m.id === savedModel);
    if (savedModel && !hasPredefined) {
      // Add custom or select custom
      const customOpt = document.createElement('option');
      customOpt.value = 'custom';
      customOpt.textContent = `Custom (${savedModel})`;
      customOpt.selected = true;
      modelSelect.appendChild(customOpt);
      
      customModelInput.value = savedModel;
      customModelInput.classList.remove('hidden');
    } else if (savedModel) {
      modelSelect.value = savedModel;
      customModelInput.classList.add('hidden');
    } else {
      modelSelect.value = providerObj.defaultModel;
      customModelInput.classList.add('hidden');
    }
  }

  function updateApiIndicator() {
    const currentProvider = PROVIDERS[apiProvider];
    if (!currentProvider) return;

    const isActive = !currentProvider.needsKey || !!apiKey;
    if (isActive) {
      apiStatusIndicator.textContent = `${currentProvider.name}: Active`;
      apiStatusIndicator.className = 'api-status badge-active';
    } else {
      apiStatusIndicator.textContent = `${currentProvider.name}: Key Required`;
      apiStatusIndicator.className = 'api-status badge-inactive';
    }

    const sidebarLabel = document.getElementById('sidebar-provider-label');
    if (sidebarLabel) {
      sidebarLabel.textContent = `AI: ${currentProvider.name}${isActive ? ' ✓' : ' (no key)'}`;
    }
  }

  // --- RENDERING FUNCTIONS ---

  function renderTracker() {
    const cols = {
      'Interested': { countEl: document.getElementById('count-interested'), container: document.getElementById('cards-interested'), list: [] },
      'Applied': { countEl: document.getElementById('count-applied'), container: document.getElementById('cards-applied'), list: [] },
      'Got a Call': { countEl: document.getElementById('count-call'), container: document.getElementById('cards-call'), list: [] },
      'Offered': { countEl: document.getElementById('count-offers'), container: document.getElementById('cards-offers'), list: [] },
      'Rejected': { countEl: document.getElementById('count-rejected'), container: document.getElementById('cards-rejected'), list: [] }
    };

    // Reset containers
    Object.keys(cols).forEach(key => {
      cols[key].container.innerHTML = '';
    });

    let counts = { 'Interested': 0, 'Applied': 0, 'Got a Call': 0, 'Offered': 0, 'Rejected': 0 };

    currentJobs.forEach(job => {
      let status = job.status;
      if (!cols[status]) {
        status = 'Applied';
      }
      
      counts[status]++;
      
      // Create card element
      const card = document.createElement('div');
      card.className = 'job-card';
      card.dataset.id = job.id;
      
      // Calculate fit score pill if present
      let scoreBadge = '';
      if (job.analysis && typeof job.analysis.fitScore === 'number') {
        const score = job.analysis.fitScore;
        let scoreClass = 'score-low';
        if (score >= 75) scoreClass = 'score-high';
        else if (score >= 50) scoreClass = 'score-medium';
        scoreBadge = `<span class="job-card-score ${scoreClass}">${score}% Fit</span>`;
      }

      card.innerHTML = `
        <div class="job-card-title">${escapeHTML(job.title)}</div>
        <div class="job-card-company">${escapeHTML(job.company)}</div>
        <div class="job-card-footer">
          <span>${job.dateApplied || 'N/A'}</span>
          ${scoreBadge}
        </div>
      `;

      card.addEventListener('click', () => openJobModal(job.id));
      cols[status].container.appendChild(card);
    });

    // Update headers and counts
    Object.keys(cols).forEach(key => {
      cols[key].countEl.textContent = counts[key];
    });

    // General Stats (Interested jobs are saved but not counted as "applied")
    const appliedTotal = currentJobs.filter(j => j.status !== 'Interested').length;
    document.getElementById('stats-total').textContent = appliedTotal;
    document.getElementById('stats-interviews').textContent = counts['Got a Call'];
    document.getElementById('stats-offers').textContent = counts['Offered'];
    document.getElementById('stats-rejections').textContent = counts['Rejected'];
  }

  // --- MODAL FUNCTIONS ---

  function openJobModal(jobId) {
    const job = currentJobs.find(j => j.id === jobId);
    if (!job) return;

    activeModalJobId = jobId;
    modalInputCompany.value = job.company || '';
    modalInputTitle.value = job.title || '';
    modalInputUrl.value = job.url || '';
    modalInputStatus.value = job.status || 'Applied';
    modalInputNotes.value = job.notes || '';
    modalInputTranscript.value = job.interviewTranscript || '';
    modalInputDescription.value = job.description || '';

    // Show modal
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
    activeModalJobId = null;
  }

  modalClose.addEventListener('click', closeModal);
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Save Modal Changes
  modalBtnSave.addEventListener('click', () => {
    if (!activeModalJobId) return;

    const index = currentJobs.findIndex(j => j.id === activeModalJobId);
    if (index !== -1) {
      currentJobs[index].company = modalInputCompany.value.trim();
      currentJobs[index].title = modalInputTitle.value.trim();
      currentJobs[index].url = modalInputUrl.value.trim();
      currentJobs[index].status = modalInputStatus.value;
      currentJobs[index].notes = modalInputNotes.value.trim();
      currentJobs[index].interviewTranscript = modalInputTranscript.value.trim();
      currentJobs[index].description = modalInputDescription.value.trim();

      chrome.storage.local.set({ jobs: currentJobs }, () => {
        renderTracker();
        closeModal();
      });
    }
  });

  // Delete Job
  modalBtnDelete.addEventListener('click', () => {
    if (!activeModalJobId) return;
    if (confirm("Are you sure you want to delete this job application?")) {
      currentJobs = currentJobs.filter(j => j.id !== activeModalJobId);
      chrome.storage.local.set({ jobs: currentJobs }, () => {
        renderTracker();
        closeModal();
      });
    }
  });

  // Modal Analysis shortcut
  modalBtnAnalyze.addEventListener('click', () => {
    if (!activeModalJobId) return;
    const jobId = activeModalJobId; // capture before closeModal() nulls it
    closeModal();

    document.querySelector('[data-tab="analysis"]').click();
    runSingleJobAnalysis(jobId);
  });

  // --- PROFILE LOGIC ---

  const btnSaveProfile = document.getElementById('btn-save-profile');
  const profileStatus = document.getElementById('profile-status');

  btnSaveProfile.addEventListener('click', () => {
    const skillsVal = document.getElementById('profile-skills').value.trim();
    const resumeVal = document.getElementById('profile-resume').value.trim();

    userProfile = {
      skills: skillsVal,
      resume: resumeVal
    };

    chrome.storage.local.set({ profile: userProfile }, () => {
      showToast(profileStatus, 'Profile saved successfully!', 'success');
    });
  });

  // --- SETTINGS LOGIC ---

  btnSaveSettings.addEventListener('click', () => {
    const providerVal = providerSelect.value;
    const keyVal = apiKeyInput.value.trim();
    const endpointVal = endpointInput.value.trim();
    let modelVal = modelSelect.value;
    
    if (modelVal === 'custom') {
      modelVal = customModelInput.value.trim();
    }

    chrome.storage.local.set({ 
      provider: providerVal, 
      apiKey: keyVal, 
      endpoint: endpointVal, 
      model: modelVal 
    }, () => {
      apiProvider = providerVal;
      apiKey = keyVal;
      apiEndpoint = endpointVal;
      selectedModel = modelVal;
      updateApiIndicator();
      showToast(settingsStatus, 'Settings updated successfully!', 'success');
    });
  });

  btnClearData.addEventListener('click', () => {
    if (confirm("Are you absolute sure you want to delete ALL data? This will reset all tracked jobs and profile information.")) {
      chrome.storage.local.clear(() => {
        currentJobs = [];
        userProfile = { skills: '', resume: '' };
        apiProvider = 'google';
        apiKey = '';
        apiEndpoint = '';
        selectedModel = 'gemini-2.5-flash';
        loadData();
        alert('All data has been cleared.');
      });
    }
  });

  // --- AI ANALYSIS TAB ---

  function renderAnalysisJobList() {
    const container = document.getElementById('analysis-job-list');
    container.innerHTML = '';

    if (currentJobs.length === 0) {
      container.innerHTML = '<p class="info-text">No jobs tracked yet. Capture jobs using the extension popup.</p>';
      return;
    }

    currentJobs.forEach(job => {
      const item = document.createElement('div');
      item.className = `job-select-item ${activeAnalysisJobId === job.id ? 'active' : ''}`;
      
      let badgeHtml = '';
      if (job.analysis) {
        badgeHtml = `<span class="count-badge" style="float:right; background: var(--color-success-glow); color: var(--color-success)">${job.analysis.fitScore}%</span>`;
      }

      item.innerHTML = `
        ${badgeHtml}
        <span class="title">${escapeHTML(job.title)}</span>
        <span class="company">${escapeHTML(job.company)}</span>
      `;
      
      item.addEventListener('click', () => {
        document.querySelectorAll('.job-select-item').forEach(el => el.classList.remove('active'));
        item.classList.add('active');
        activeAnalysisJobId = job.id;
        displayJobAnalysis(job.id);
      });

      container.appendChild(item);
    });

    if (activeAnalysisJobId) {
      const activeItem = container.querySelector(`[data-id="${activeAnalysisJobId}"]`);
      if (activeItem) activeItem.classList.add('active');
    }
  }

  async function runSingleJobAnalysis(jobId) {
    activeAnalysisJobId = jobId;
    renderAnalysisJobList();
    displayJobAnalysis(jobId);
    
    // Check key & endpoint requirements
    const providerObj = PROVIDERS[apiProvider];
    if (providerObj.needsKey && !apiKey) {
      alert(`Please configure your API Key for ${providerObj.name} in the Settings tab first.`);
      document.querySelector('[data-tab="settings"]').click();
      return;
    }
    
    const combinedProfile = `Skills: ${userProfile.skills}\n\nResume Details:\n${userProfile.resume}`;
    if (!userProfile.resume && !userProfile.skills) {
      alert("Please set up your Resume Profile in the Profile tab first.");
      document.querySelector('[data-tab="profile"]').click();
      return;
    }

    const job = currentJobs.find(j => j.id === jobId);
    if (!job) return;

    if (!job.description) {
      const placeholder = document.getElementById('no-analysis-placeholder');
      const resultsContainer = document.getElementById('analysis-results-container');
      placeholder.classList.remove('hidden');
      resultsContainer.classList.add('hidden');
      placeholder.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <h4>No job description found.</h4>
        <p style="font-size:0.85rem; color: var(--text-muted)">Open the job details (click any card) and paste the job description, then try again.</p>
      `;
      return;
    }

    // Show loading indicator in details pane
    const placeholder = document.getElementById('no-analysis-placeholder');
    const resultsContainer = document.getElementById('analysis-results-container');
    
    placeholder.classList.remove('hidden');
    resultsContainer.classList.add('hidden');
    placeholder.querySelector('h4').textContent = `Analyzing job requirements via ${providerObj.name}...`;
    
    try {
      const config = {
        provider: apiProvider,
        apiKey: apiKey,
        endpoint: apiEndpoint,
        model: selectedModel
      };

      const analysisResult = await runJobAnalysis(config, combinedProfile, job.description);
      
      // Update job model and save
      const index = currentJobs.findIndex(j => j.id === jobId);
      if (index !== -1) {
        currentJobs[index].analysis = analysisResult;
        chrome.storage.local.set({ jobs: currentJobs }, () => {
          renderTracker();
          renderAnalysisJobList();
          displayJobAnalysis(jobId);
        });
      }
    } catch (err) {
      placeholder.querySelector('h4').textContent = `Analysis failed: ${err.message}`;
      console.error(err);
    }
  }

  function displayJobAnalysis(jobId) {
    const job = currentJobs.find(j => j.id === jobId);
    if (!job) return;

    const placeholder = document.getElementById('no-analysis-placeholder');
    const resultsContainer = document.getElementById('analysis-results-container');

    if (!job.analysis) {
      placeholder.classList.remove('hidden');
      resultsContainer.classList.add('hidden');
      placeholder.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
        <h4>This job has not been analyzed yet.</h4>
        <button id="btn-run-analysis" class="btn-primary" style="margin-top: 10px;">Run AI Analysis</button>
      `;
      
      document.getElementById('btn-run-analysis').addEventListener('click', () => {
        runSingleJobAnalysis(jobId);
      });
      return;
    }

    placeholder.classList.add('hidden');
    resultsContainer.classList.remove('hidden');

    // Populate analysis
    document.getElementById('analysis-job-title').textContent = job.title;
    document.getElementById('analysis-job-company').textContent = job.company;
    
    // Fit Score Circular Chart
    const fitScore = job.analysis.fitScore || 0;
    const scoreVal = document.getElementById('fit-score-value');
    const scoreChart = document.getElementById('fit-score-chart');
    scoreVal.textContent = `${fitScore}%`;
    scoreChart.style.setProperty('--progress', `${fitScore}%`);
    
    // Color code based on score
    if (fitScore >= 75) {
      scoreChart.style.background = `radial-gradient(closest-side, var(--bg-secondary) 79%, transparent 80% 100%), conic-gradient(var(--color-success) ${fitScore}%, rgba(255,255,255,0.05) 0)`;
    } else if (fitScore >= 50) {
      scoreChart.style.background = `radial-gradient(closest-side, var(--bg-secondary) 79%, transparent 80% 100%), conic-gradient(var(--color-warning) ${fitScore}%, rgba(255,255,255,0.05) 0)`;
    } else {
      scoreChart.style.background = `radial-gradient(closest-side, var(--bg-secondary) 79%, transparent 80% 100%), conic-gradient(var(--color-danger) ${fitScore}%, rgba(255,255,255,0.05) 0)`;
    }

    // Summary
    document.getElementById('analysis-summary').textContent = job.analysis.summary || 'No summary generated.';

    // Matched Skills
    const matchedList = document.getElementById('matched-skills-list');
    matchedList.innerHTML = '';
    if (job.analysis.matchedSkills && job.analysis.matchedSkills.length > 0) {
      job.analysis.matchedSkills.forEach(skill => {
        const span = document.createElement('span');
        span.className = 'skill-tag';
        span.textContent = skill;
        matchedList.appendChild(span);
      });
    } else {
      matchedList.innerHTML = '<span class="info-text">No matching skills identified.</span>';
    }

    // Missing Skills
    const missingList = document.getElementById('missing-skills-list');
    missingList.innerHTML = '';
    if (job.analysis.missingSkills && job.analysis.missingSkills.length > 0) {
      job.analysis.missingSkills.forEach(skill => {
        const span = document.createElement('span');
        span.className = 'skill-tag';
        span.textContent = skill;
        missingList.appendChild(span);
      });
    } else {
      missingList.innerHTML = '<span class="info-text">No key missing skills identified.</span>';
    }

    // Upskill Plan
    const upskillContainer = document.getElementById('upskill-plan-list');
    upskillContainer.innerHTML = '';
    if (job.analysis.upskillPlan && job.analysis.upskillPlan.length > 0) {
      job.analysis.upskillPlan.forEach(plan => {
        const item = document.createElement('div');
        item.className = 'upskill-item';
        
        let roadmapHtml = '';
        if (plan.studyRoadmap && plan.studyRoadmap.length > 0) {
          roadmapHtml = `<ul class="roadmap-list">` + 
            plan.studyRoadmap.map(step => `<li>${escapeHTML(step)}</li>`).join('') + 
            `</ul>`;
        }

        item.innerHTML = `
          <h5>${escapeHTML(plan.topic)}</h5>
          <p class="upskill-why">${escapeHTML(plan.whyImportant)}</p>
          ${roadmapHtml}
        `;
        upskillContainer.appendChild(item);
      });
    } else {
      upskillContainer.innerHTML = '<p class="info-text">No specific upskilling plan needed for this job!</p>';
    }
  }

  // --- GLOBAL INSIGHTS ---

  const btnGenerateGlobal = document.getElementById('btn-generate-global');
  const globalInsightsContent = document.getElementById('global-insights-content');

  btnGenerateGlobal.addEventListener('click', async () => {
    const analyzedJobs = currentJobs.filter(j => j.analysis);

    if (analyzedJobs.length === 0) {
      alert("Please run individual AI analyses on your jobs first before generating the master plan.");
      return;
    }

    const providerObj = PROVIDERS[apiProvider];
    if (providerObj.needsKey && !apiKey) {
      alert(`Please configure your API Key for ${providerObj.name} in the Settings tab.`);
      return;
    }

    btnGenerateGlobal.disabled = true;
    btnGenerateGlobal.textContent = 'Generating...';
    globalInsightsContent.innerHTML = `
      <div class="placeholder-centered">
        <div class="spinner"></div>
        <p>Analyzing all applications and compiling your custom 4-week study plan...</p>
      </div>
    `;

    try {
      const combinedProfile = `Skills: ${userProfile.skills}\n\nResume Details:\n${userProfile.resume}`;
      const config = {
        provider: apiProvider,
        apiKey: apiKey,
        endpoint: apiEndpoint,
        model: selectedModel
      };

      const globalData = await runGlobalAnalysis(config, combinedProfile, analyzedJobs);
      renderGlobalInsights(globalData);
    } catch (err) {
      globalInsightsContent.innerHTML = `<p class="toast-error">Failed to generate insights: ${err.message}</p>`;
      console.error(err);
    } finally {
      btnGenerateGlobal.disabled = false;
      btnGenerateGlobal.textContent = 'Generate Master Upskilling Plan';
    }
  });

  function renderGlobalInsights(data) {
    let gapsHtml = '';
    if (data.topGaps && data.topGaps.length > 0) {
      gapsHtml = data.topGaps.map(gap => {
        const impactClass = (gap.impactLevel || 'Medium').toLowerCase() + '-impact';
        return `
          <div class="gap-card ${impactClass}">
            <div class="gap-info">
              <h5>${escapeHTML(gap.skill)}</h5>
              <p>${escapeHTML(gap.description)}</p>
            </div>
            <div class="gap-frequency">
              Impact: ${escapeHTML(gap.impactLevel)} (${gap.frequency}x required)
            </div>
          </div>
        `;
      }).join('');
    } else {
      gapsHtml = '<p class="info-text">No significant skill gaps found across applications.</p>';
    }

    let planHtml = '';
    if (data.masterPlan) {
      const weeks = ['week1', 'week2', 'week3', 'week4'];
      planHtml = weeks.map((w, index) => {
        const weekData = data.masterPlan[w];
        if (!weekData) return '';
        return `
          <div class="timeline-week">
            <h5>Week ${index + 1}: ${escapeHTML(weekData.focus)}</h5>
            <ul>
              ${weekData.actions.map(act => `<li>${escapeHTML(act)}</li>`).join('')}
            </ul>
          </div>
        `;
      }).join('');
    }

    let adviceHtml = '';
    if (data.resumeAdvice && data.resumeAdvice.length > 0) {
      adviceHtml = `<ul class="resume-advice-list">` + 
        data.resumeAdvice.map(adv => `<li>${escapeHTML(adv)}</li>`).join('') + 
        `</ul>`;
    }

    globalInsightsContent.innerHTML = `
      <div class="insights-grid">
        <div>
          <h4>Most Requested Skill Gaps</h4>
          <p class="description-text">These are the skills most frequently requested in your applications that you do not yet possess or haven't highlighted in your resume.</p>
          <div class="top-gaps-list">${gapsHtml}</div>
          
          <h4 style="margin-top: 24px;">Resume Enhancements</h4>
          <p class="description-text">AI recommendations on how to structure your resume to matching target industries.</p>
          ${adviceHtml}
        </div>
        <div>
          <h4>Master 4-Week Upskilling Roadmap</h4>
          <p class="description-text">Synthesized study track targeting high-yield skills that will address multiple vacancies.</p>
          <div class="master-timeline">${planHtml}</div>
        </div>
      </div>
    `;
  }

  // --- SKILL ANALYTICS ---

  function isSkillInProfile(skillDisplay) {
    if (!userProfile.skills && !userProfile.resume) return false;
    const profileText = (userProfile.skills || '') + ' ' + (userProfile.resume || '');
    const skillEntry = SKILL_KEYWORDS.find(s => s.display === skillDisplay);
    return skillEntry ? skillEntry.pattern.test(profileText) : false;
  }

  function renderSkillAnalytics(filter) {
    activeAnalyticsFilter = filter || 'all';
    const container = document.getElementById('skill-analytics-content');
    if (!container) return;

    // Update active filter button
    document.querySelectorAll('#analytics-filter-group .filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === activeAnalyticsFilter);
    });

    const jobsWithDesc = currentJobs.filter(j => j.description && j.description.length > 50);

    if (jobsWithDesc.length === 0) {
      container.innerHTML = '<p class="info-text" style="padding: 16px 0">No job descriptions found. Save jobs with descriptions to see skill analytics.</p>';
      return;
    }

    // Jobs to display in chart (filtered)
    let displayJobs = jobsWithDesc;
    if (activeAnalyticsFilter !== 'all') {
      displayJobs = jobsWithDesc.filter(j => j.status === activeAnalyticsFilter);
    }

    if (displayJobs.length === 0) {
      container.innerHTML = `<p class="info-text" style="padding: 16px 0">No jobs with descriptions match the "<strong>${activeAnalyticsFilter}</strong>" filter.</p>`;
      return;
    }

    // Skill frequency in the filtered set
    const skillCounts = {};
    for (const job of displayJobs) {
      for (const skill of extractSkills(job.description)) {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      }
    }

    // Call rate computed from ALL jobs (context for conversion insight)
    const skillTotals = {};
    const skillCallCounts = {};
    for (const job of jobsWithDesc) {
      const gotCall = job.status === 'Got a Call' || job.status === 'Offered';
      for (const skill of extractSkills(job.description)) {
        skillTotals[skill] = (skillTotals[skill] || 0) + 1;
        if (gotCall) skillCallCounts[skill] = (skillCallCounts[skill] || 0) + 1;
      }
    }

    const sortedSkills = Object.entries(skillCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 30);

    if (sortedSkills.length === 0) {
      container.innerHTML = '<p class="info-text" style="padding: 16px 0">No recognizable technical skills detected in job descriptions.</p>';
      return;
    }

    const maxCount = sortedSkills[0][1];
    const showCallRate = activeAnalyticsFilter === 'all';

    let html = `
      <div class="skill-bars-legend">
        <span class="has-skill-legend">● In your profile</span>
        <span class="missing-skill-legend">● Not in profile yet</span>
        ${showCallRate ? '<span class="call-rate-legend">  ✦ callback rate (all jobs)</span>' : ''}
      </div>
      <div class="skill-bars-container">
    `;

    for (const [skill, count] of sortedSkills) {
      const barWidth = Math.max(3, Math.round((count / maxCount) * 100));
      const hasSkill = isSkillInProfile(skill);

      const total = skillTotals[skill] || 1;
      const calls = skillCallCounts[skill] || 0;
      const callRate = Math.round((calls / total) * 100);
      const callRateClass = callRate >= 40 ? 'high-rate' : callRate >= 20 ? 'med-rate' : 'low-rate';

      html += `
        <div class="skill-bar-row">
          <span class="skill-bar-label ${hasSkill ? 'has-skill' : 'missing-skill'}">${escapeHTML(skill)}</span>
          <div class="skill-bar-track">
            <div class="skill-bar-fill ${hasSkill ? 'fill-success' : 'fill-primary'}" style="width:${barWidth}%"></div>
          </div>
          <span class="skill-bar-count">${count}</span>
          ${showCallRate ? `<span class="skill-call-rate ${callRateClass}">${callRate}% calls</span>` : ''}
        </div>
      `;
    }

    html += `</div>`;
    container.innerHTML = html;
  }

  // --- HELPERS ---

  function showToast(el, text, type) {
    el.textContent = text;
    el.className = `toast-message show toast-${type}`;
    setTimeout(() => {
      el.className = 'toast-message';
    }, 3000);
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
});
