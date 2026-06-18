# JobSphere AI - Job Tracker & Skills Analyzer

JobSphere AI is a Chrome Extension designed to help you track your job applications and automatically analyze your skill gaps against job requirements using the Gemini API. It provides a visual Kanban board to manage applications, tracks your success rate ("Got a Call" vs. "Rejected"), and constructs personalized 4-week upskilling plans.

## Key Features

1. **Auto-Scraping & Quick Save**: Detects when you're browsing job descriptions on major platforms (LinkedIn, Indeed, Greenhouse, Lever) and auto-populates the details in a popup panel.
2. **Auto-Application Detection**: Listens to application form submissions and notifies you to quickly log the job.
3. **Interactive Kanban Board**: Manage your job hunt in four phases: `Applied`, `Got a Call`, `Offered`, and `Rejected`.
4. **Detailed Feedback Tracking**: Add specific recruiter feedback, interviewer notes, or reasons for rejection at the resume screen or later stages.
5. **AI Fit & Skills Analysis**: Compare any tracked job description with your resume using the Gemini API. Instantly discover:
   - Match Score (%).
   - Matched Skills.
   - Missing Skills (Skill Gaps).
   - A step-by-step upskill roadmap.
6. **Aggregate Pipeline Insights**: Click a button to scan your entire job pipeline and discover the most common skill gaps and a consolidated 4-week study path.

---

## Installation Instructions

Since this is a developer extension, you can load it directly into Google Chrome:

1. Open Google Chrome.
2. Navigate to **Extensions** by entering `chrome://extensions/` in the URL bar.
3. Enable **Developer mode** using the toggle switch in the top right corner.
4. Click **Load unpacked** in the top left corner.
5. Select the folder containing these files: `/Users/amey/Coding/JobMadeForYour`.

---

## How to Setup

1. **Set your Gemini API Key**:
   - Go to [Google AI Studio](https://aistudio.google.com/) to get a free API Key.
   - Click the JobSphere AI extension icon in your browser toolbar, then click the **Dashboard** icon in the upper right.
   - Go to the **Settings** tab.
   - Enter your API Key and click **Save Settings**.
2. **Build Your Profile**:
   - Go to the **My Profile** tab on the dashboard.
   - Enter your core skills (comma-separated).
   - Paste your full resume text or experience highlights.
   - Click **Save Profile**.

---

## How to Use

1. **Adding Jobs**:
   - Browse any job board (e.g., a LinkedIn job posting).
   - Click the extension icon. It will scrape the job title, company, and description.
   - Adjust the status or details if needed and click **Save to Tracker**.
2. **Tracking Progress**:
   - Open the dashboard (either click the dashboard icon in the popup or right-click the extension icon -> Options).
   - View your jobs on the Kanban board.
   - Drag or edit any card to change status to `Got a Call` or `Rejected`. Add notes or interview questions.
3. **Running Analysis**:
   - Go to the **AI Insights** tab.
   - Select a job and click **Run AI Analysis**.
   - Review your matched skills, missing skills, and customized study guide!
   - Click **Generate Master Upskilling Plan** to aggregate your data and find out which high-priority skills you should study first based on all your application attempts.
