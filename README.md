# AI Lead Qualifier and Sales Alert System

An n8n automation that receives website leads, scores them with an LLM, stores every lead in Google Sheets and alerts the sales team on Slack when a lead is HOT.

![Workflow screenshot](screenshots/workflow.png)

## Problem
Small agencies lose hot leads in a shared inbox. Sales needs to know within minutes which leads deserve a call.

## Solution
Form → n8n webhook → validation → LLM scoring (structured JSON) → Google Sheets → Slack alert for HOT leads, with an error log and retries.

## Features
- Webhook protected by a shared-secret header
- Server-side validation with clear JSON errors
- LLM scoring with a strict JSON schema, re-validated in code
- Tier rules enforced in code: HOT >= 75, WARM 50-74, NURTURE < 50
- Every lead saved to Google Sheets (Leads tab)
- Slack alert only for HOT leads
- Failed leads logged to an Errors tab, with retries on API failures

## Tech stack
n8n, OpenRouter AI, Google Sheets, Slack, HTML/CSS/JavaScript

## Architecture
(Paste the flow diagram or a screenshot)

## Setup
1. Import `workflow/ai-lead-qualifier.json` into n8n.
2. Create credentials: Header Auth (x-automation-secret), OpenRouter, Google Sheets OAuth2, Slack.
3. Create the Google Sheet with the headers in `docs/sheet-headers.md`.
4. Set the sheet, Slack channel and credentials in the nodes.
5. Activate the workflow and copy the Production webhook URL.
6. Put the URL and secret into `form/index.html` (demo only).

## Test it
curl -X POST YOUR_WEBHOOK_URL 
  -H "Content-Type: application/json" 
  -H "x-automation-secret: YOUR_SECRET"  
  -d @docs/sample-requests.json

## API
Success: `{ "status": "received", "lead_tier": "HOT", "lead_score": 88, "message": "Thank you. Your request has been received." }`
Validation error (400): `{ "status": "error", "errors": ["email is required"] }`

## Security notes
Shared-secret header, CORS allow-list, input limits, prompt-injection mitigation, no secrets in the repo. For production, route the form through a server-side proxy so the secret is not in browser code.

## Roadmap
PostgreSQL storage, CRM integration, auto-reply email, duplicate detection, dashboard.

## Author
Robiul Haque – [LinkedIn link](https://www.linkedin.com/in/robiulhaque8/)
