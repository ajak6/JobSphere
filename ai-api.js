// ai-api.js - Pluggable AI Client for multiple LLM providers (Google, OpenAI, Anthropic, Ollama)

// Route all fetch calls through the background service worker.
// Extension pages carry an 'Origin: chrome-extension://...' header which triggers
// server-side CORS gates (Anthropic's dangerous-direct-browser-access check, etc.).
// Service workers don't add this Origin header, so requests reach the API as plain
// server-to-server calls with no CORS restriction.
async function proxyFetch(url, init) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ action: 'proxyFetch', url, init }, (response) => {
      if (chrome.runtime.lastError) {
        return reject(new Error(chrome.runtime.lastError.message));
      }
      if (!response) {
        return reject(new Error('No response from background service worker. Try reloading the extension.'));
      }
      if (response.success) {
        resolve(response.data);
      } else {
        reject(new Error(response.error || 'Unknown API error'));
      }
    });
  });
}

const PROVIDERS = {
  google: {
    name: "Google AI Studio",
    defaultModel: "gemini-2.5-flash",
    models: [
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
      { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
      { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash" }
    ],
    needsKey: true,
    defaultEndpoint: "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
    execute: async (config, systemInstruction, prompt) => {
      const model = config.model || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;

      const data = await proxyFetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemInstruction + "\n\n" + prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Google Gemini API returned an empty response.");
      return JSON.parse(text.trim());
    }
  },

  openai: {
    name: "OpenAI",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", name: "GPT-4o Mini" },
      { id: "gpt-4o", name: "GPT-4o" }
    ],
    needsKey: true,
    defaultEndpoint: "https://api.openai.com/v1/chat/completions",
    execute: async (config, systemInstruction, prompt) => {
      const model = config.model || "gpt-4o-mini";
      const url = config.endpoint || "https://api.openai.com/v1/chat/completions";

      const data = await proxyFetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" }
        })
      });

      const text = data.choices?.[0]?.message?.content;
      if (!text) throw new Error("OpenAI API returned an empty response.");
      return JSON.parse(text.trim());
    }
  },

  anthropic: {
    name: "Anthropic",
    defaultModel: "claude-sonnet-4-6",
    models: [
      { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6 (Latest)" },
      { id: "claude-haiku-4-5-20251001", name: "Claude Haiku 4.5 (Fast)" },
      { id: "claude-3-5-sonnet-latest", name: "Claude 3.5 Sonnet" }
    ],
    needsKey: true,
    defaultEndpoint: "https://api.anthropic.com/v1/messages",
    execute: async (config, systemInstruction, prompt) => {
      const model = config.model || "claude-sonnet-4-6";
      const url = config.endpoint || "https://api.anthropic.com/v1/messages";

      // Request is routed via background service worker (no browser Origin header),
      // so the anthropic-dangerous-direct-browser-access header is not required.
      const data = await proxyFetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": config.apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model,
          max_tokens: 8000,
          system: systemInstruction,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const text = data.content?.[0]?.text;
      if (!text) throw new Error("Anthropic API returned an empty response.");

      // Extract JSON in case the model wraps in markdown fences
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}') + 1;
      if (jsonStart !== -1 && jsonEnd > jsonStart) {
        return JSON.parse(text.slice(jsonStart, jsonEnd));
      }
      return JSON.parse(text.trim());
    }
  },

  ollama: {
    name: "Ollama (Local)",
    defaultModel: "llama3",
    models: [
      { id: "llama3", name: "Llama 3" },
      { id: "mistral", name: "Mistral" },
      { id: "gemma2", name: "Gemma 2" },
      { id: "custom", name: "Custom (Enter model ID)" }
    ],
    needsKey: false,
    defaultEndpoint: "http://localhost:11434/api/generate",
    execute: async (config, systemInstruction, prompt) => {
      const model = config.model || "llama3";
      const url = config.endpoint || "http://localhost:11434/api/generate";

      const data = await proxyFetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          system: systemInstruction,
          prompt,
          stream: false,
          format: "json"
        })
      });

      const text = data.response;
      if (!text) throw new Error("Ollama returned an empty response.");
      return JSON.parse(text.trim());
    }
  }
};

/**
 * Runs a match analysis for a single job against the user's profile.
 */
async function runJobAnalysis(config, resumeText, jobDescription) {
  const provider = PROVIDERS[config.provider];
  if (!provider) throw new Error(`Unknown AI Provider: ${config.provider}`);
  if (provider.needsKey && !config.apiKey) {
    throw new Error(`${provider.name} requires an API Key. Go to Settings to add one.`);
  }

  const systemInstruction = `You are an expert technical recruiter and career coach. Your task is to perform a detailed comparison between a candidate's resume/profile and a specific job description.
Analyze what skills match, what key skills are missing, calculate a matching score, and suggest a structured, actionable learning path to acquire the top missing skills.

Return a JSON object only. Do not wrap in markdown \`\`\`json blocks.
The JSON object must have exactly the following structure:
{
  "fitScore": 75,
  "summary": "2-3 sentences overview of the candidate fit.",
  "matchedSkills": ["Skill A", "Skill B"],
  "missingSkills": ["Skill X", "Skill Y"],
  "upskillPlan": [
    {
      "topic": "Skill X",
      "whyImportant": "Short description of how this skill is needed in this job.",
      "studyRoadmap": [
        "Actionable learning step 1",
        "Actionable learning step 2"
      ]
    }
  ]
}`;

  const prompt = `
--- CANDIDATE RESUME / PROFILE ---
${resumeText}

--- JOB DESCRIPTION ---
${jobDescription}
`;

  return await provider.execute(config, systemInstruction, prompt);
}

/**
 * Runs a global analysis over all jobs to identify major trends.
 */
async function runGlobalAnalysis(config, resumeText, analyzedJobs) {
  const provider = PROVIDERS[config.provider];
  if (!provider) throw new Error(`Unknown AI Provider: ${config.provider}`);
  if (provider.needsKey && !config.apiKey) {
    throw new Error(`${provider.name} requires an API Key. Go to Settings to add one.`);
  }

  const formattedJobs = analyzedJobs.map(job => {
    let entry = `Company: ${job.company}\nTitle: ${job.title}\nStatus: ${job.status}\n`;
    entry += `Matched Skills: ${job.analysis.matchedSkills.join(', ')}\n`;
    entry += `Missing Skills: ${job.analysis.missingSkills.join(', ')}\n`;
    if (job.notes) entry += `Feedback/Notes: ${job.notes}\n`;
    if (job.interviewTranscript) entry += `Interview Transcript (excerpt): ${job.interviewTranscript.substring(0, 800)}\n`;
    return entry;
  }).join("\n\n---\n\n");

  const systemInstruction = `You are a senior career mentor analyzing a developer's job search pipeline. Identify core patterns in their job applications, particularly focusing on skills missing in jobs where they were rejected versus jobs where they got a call. Where available, interview transcripts and notes have been included — use them to identify communication patterns, technical gaps surfaced in actual interviews, and coaching opportunities.
Generate a consolidated 4-week study plan targeting the most impactful skill gaps.

Return a JSON object only. Do not wrap in markdown.
The JSON object must have exactly this structure:
{
  "topGaps": [
    { "skill": "Skill Name", "frequency": 3, "impactLevel": "High/Medium/Low", "description": "Why this skill is high-impact based on the jobs." }
  ],
  "masterPlan": {
    "week1": { "focus": "Topic/Skill", "actions": ["Task 1", "Task 2"] },
    "week2": { "focus": "Topic/Skill", "actions": ["Task 1", "Task 2"] },
    "week3": { "focus": "Topic/Skill", "actions": ["Task 1", "Task 2"] },
    "week4": { "focus": "Topic/Skill", "actions": ["Task 1", "Task 2"] }
  },
  "resumeAdvice": [
    "Advice point 1 regarding keywords and structuring",
    "Advice point 2 regarding projects to add"
  ]
}`;

  const prompt = `
--- USER RESUME / PROFILE ---
${resumeText}

--- PIPELINE DATA ---
${formattedJobs}
`;

  return await provider.execute(config, systemInstruction, prompt);
}
