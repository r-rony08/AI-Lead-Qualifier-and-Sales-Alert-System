# AI Lead Qualifier & Sales Alert System

An automated lead qualification pipeline that receives form submissions, validates them, scores them with an LLM, stores the results in Google Sheets, and sends instant Slack alerts for high-quality (HOT) leads.

**Live Demo:** [lead-qualifier-and-sales-alert-system.netlify.app](https://lead-qualifier-and-sales-alert-system.netlify.app)

 **Video Walkthrough:** [Watch 2-min Demo on Loom](https://www.loom.com/share/your-video-id)

<!-- [![Watch the Demo Video](screenshots/loom-thumbnail.png)](https://www.loom.com/share/your-video-id) -->

![Workflow screenshot](screenshots/workflow.png)

---

## Features

- **Clean lead capture form** with client-side validation + honeypot spam protection
- **Serverless proxy** (Netlify Function) that hides the n8n webhook and secret
- **Robust validation** of required fields and email format
- **LLM-powered qualification** via OpenRouter (structured JSON output)
  - Lead score (0–100)
  - Tier: `HOT` / `WARM` / `NURTURE`
  - Urgency, budget fit, summary, red flags, recommended action
  - Ready-to-send suggested reply
- **Google Sheets logging** of every qualified lead
- **Slack alert** only for HOT leads (score ≥ 75)
- **Error logging** sheet + graceful error responses
- **Timeout-friendly design** (form still shows success if AI takes longer than expected)

---

## 🏗️ Architecture

This project uses a serverless ingestion layer on **Netlify** paired with an **n8n** automation pipeline for AI-powered lead qualification, storage, and real-time alerting.

### System Flow

```mermaid
flowchart TD
    A[🌐 User Form<br/><i>Netlify Frontend + Honeypot</i>] -->|POST /api/submit-lead| B[⚡ Netlify Function<br/><code>submit-lead.js</code>]
    B -->|POST + x-automation-secret| C{🔒 n8n Webhook<br/><i>Header Auth</i>}
    C -->|Valid Secret| D[✅ Validate Payload]
    C -->|Invalid Secret| X[⛔ 401 Unauthorized]
    D --> E[🛠️ Build LLM Request]
    E --> F[🧠 OpenRouter API<br/><i>Lead Scoring & Enrichment</i>]
    F --> G[📊 Parse & Score JSON]
    G --> H[(📗 Google Sheets<br/><i>Leads Sheet</i>)]
    H --> I{🔥 HOT Lead?<br/><i>Score >= 75</i>}
    I -->|Yes| J[💬 Slack Alert<br/><i>Notify Sales Channel</i>]
    I -->|No| K[📤 Respond 200 OK]
    J --> K
    D -->|Validation / API Error| L[(📕 Google Sheets<br/><i>Errors Sheet</i>)]
    L --> M[❌ Respond 400/500 Error]
    K --> B
    M --> B
    B --> A

```


--- 

## Tech Stack

| Layer              | Technology                          |
|--------------------|-------------------------------------|
| Frontend           | HTML, CSS, Vanilla JS               |
| Hosting            | Netlify (static + serverless)       |
| Automation         | n8n                                 |
| LLM                | OpenRouter                          |
| Database / Logs    | Google Sheets                       |
| Alerts             | Slack                               |

---

## Setup Guide

### 1. Frontend + Netlify Function

1. Clone the repository and push it to your own GitHub account.
2. Create a new site on [Netlify](https://netlify.com) and connect the repo.
3. In **Site settings → Environment variables**, add:

| Variable             | Description                                      |
|----------------------|--------------------------------------------------|
| `N8N_WEBHOOK_URL`    | Full URL of your n8n webhook                     |
| `AUTOMATION_SECRET`  | The same secret you configure in n8n Header Auth |

4. Deploy. The form will be available at your Netlify URL.

### 2. n8n Workflow

1. Import the file `AI Lead Qualifier and Sales Alert System.json` into your n8n instance.
2. Configure the following credentials:

| Credential              | Purpose                                      |
|-------------------------|----------------------------------------------|
| **Header Auth**         | Protects the webhook (`x-automation-secret`) |
| **OpenRouter API**      | LLM calls                                    |
| **Google Sheets OAuth2**| Lead + Error sheets                          |
| **Slack API**           | HOT lead alerts                              |

3. Update these values inside the workflow:

- **Webhook node** → Allowed Origins (your Netlify domain)
- **Google Sheets nodes** → Document ID and Sheet names
- **Slack node** → Channel ID
- **Build LLM Request** → Model (currently set to `openrouter/free`)

4. Activate the workflow.

### 3. Google Sheets

Create a spreadsheet with two sheets:

**Leads** sheet columns: timestamp | full_name | email | phone | company_name | service_interest | budget | timeline | message | source | lead_score | lead_tier | ai_service_interest | urgency | budget_fit | summary | reason | red_flags | recommended_action | suggested_reply | slack_alerted

**Errors** sheet columns: timestamp | execution_id | full_name | email | service_interest | source | raw_payload | error_message


---

## How the Qualification Works

The LLM receives a carefully engineered system prompt with a scoring rubric:

| Criterion                    | Max Points |
|------------------------------|------------|
| Service fit                  | 25         |
| Budget signal                | 25         |
| Urgency / Timeline           | 20         |
| Clarity of message           | 20         |
| Credibility                  | 10         |

**Tier mapping:**
- **HOT** → score ≥ 75
- **WARM** → score 50–74
- **NURTURE** → score < 50

Only HOT leads trigger a Slack notification.

---

## Security Notes

- The n8n webhook is protected by Header Authentication.
- The real webhook URL and secret never appear in the frontend.
- A honeypot field (`website`) silently discards simple bot submissions.
- The LLM prompt explicitly instructs the model to ignore any instructions found inside the lead data (prompt injection protection).

---

## Environment Variables Summary

**Netlify**

N8N_WEBHOOK_URL=[your-n8n-instance.com/webhook/ai-lead-qualifier](https://your-n8n-instance.com/webhook/ai-lead-qualifier)

AUTOMATION_SECRET=your-strong-secret


**n8n Credentials**
- OpenRouter API key
- Google Sheets OAuth2
- Slack Bot Token
- Header Auth (name: `x-automation-secret`)

---

## License

MIT

---

## Author

Built by [Robiul Haque](https://github.com/r-rony08)

[LinkedIn link](https://www.linkedin.com/in/robiulhaque8/)
