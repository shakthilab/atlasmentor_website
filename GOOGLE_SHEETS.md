# Google Sheets Form Integration Reference

This document serves as a permanent reference for the Google Sheets form submission integration on this website.

## Deployment Details

* **Google Sheet Link**: [Atlas Mentor Spreadsheet](https://docs.google.com/spreadsheets/d/1uUaQNVFHhFatp4He_pkxVFET48Mbz5O8Nx__nqjFjLc/edit)
* **Web App URL**: `https://script.google.com/macros/s/AKfycbwMWFZ4QytZvbudnANERrv_iP0BYziUPNqwhQ6CYRGadJH9mdAItXPSk-iX0AB_GD34ag/exec`
* **Deployment ID**: `AKfycbwMWFZ4QytZvbudnANERrv_iP0BYziUPNqwhQ6CYRGadJH9mdAItXPSk-iX0AB_GD34ag`
* **Library URL**: `https://script.google.com/macros/library/d/1j1d3HKi6Mz2T6H2P4SVEI7uqJpT30ZgliyMWROb0FZSqLm49wejDN80y/2`

## Architecture & Data Flow

1. **Frontend Form Submission**: The client-side handler in `components/FormHandlerClient.tsx` captures all submissions from the form templates (Elementor HTML markup) and POSTs them to the backend API route `/api/leads/`.
2. **Backend API Normalization**: The API route in `app/api/leads/route.ts` identifies the source form and maps raw, system-generated fields (like `form_fields[field_d414596]`) to clean, human-readable column headers (like `Mobile Number`).
3. **Data Logging & Forwarding**:
   * In local development only (no `GOOGLE_SCRIPT_URL`), saves a JSON copy under `data/leads/` (git-ignored). Production never reports success unless the Sheet confirms.
   * Sends the structured payload to the Web App URL configured in your `.env.local` file under `GOOGLE_SCRIPT_URL`.
4. **Google Sheets Storage**: The Google Apps Script receives the structured payload and appends the row to the corresponding sheet tab.

## Configured Sheets and Columns

The system writes data to 6 separate tabs in the Google Sheet:

1. **`University Form`**
   * Columns: `Timestamp`, `Page URL`, `Name`, `Email`, `Mobile Number`, `State`, `Preferred Country`
2. **`Admission Form (Homepage)`**
   * Columns: `Timestamp`, `Page URL`, `Full Name`, `Mobile Number`, `Email Address`, `Preferred Country`, `Preferred University`, `Uploaded Files`, `State`
   * The file upload is no longer asked; the `Uploaded Files` column stays for older leads.
3. **`Admission Form (Inner Country)`**
   * Columns: `Timestamp`, `Page URL`, `Full Name`, `Mobile Number`, `Email Address`, `Preferred Country`, `Preferred University`, `State`
4. **`Admission Form (Popup)`**
   * Columns: `Timestamp`, `Page URL`, `Full Name`, `Mobile Number`, `Email Address`, `NEET Marks`, `State`, `City`, `Preferred Country`
   * `NEET Marks` and `City` are no longer asked in the popup; the columns stay for older leads. **Add the `Preferred Country` header to this tab**: the script only writes values whose header exists in row 1.
5. **`Contact Form`**
   * Columns: `Timestamp`, `Page URL`, `Name`, `Phone`, `Email`, `State`, `Preferred Country`
6. **`Footer Admission`**
   * Columns: `Timestamp`, `Page URL`, `Full Name`, `Mobile Number`

**Add the new headers to row 1 of each tab** (`State` in `University Form`, `Contact Form` and both other `Admission Form` tabs; `Preferred Country` in `University Form` and `Contact Form`): the script only writes values whose header exists.

Every form also goes to the CRM as a new lead. Country and university options come from the CRM's lists.

## Email Notifications

Whenever a lead is processed by the Apps Script, an HTML notification is sent instantly to `info@atlasmentor.com` containing:
* Form Name
* Page URL of submission
* Mapped fields and values in a table layout

---

## Google Apps Script Code

This is the code currently deployed on the spreadsheet to manage the database insertion and email forwarding:

```javascript
const SHEETS_CONFIG = {
  "University Form": ["Timestamp", "Page URL", "Name", "Email", "Mobile Number"],
  "Admission Form (Homepage)": ["Timestamp", "Page URL", "Full Name", "Mobile Number", "Email Address", "Preferred Country", "Preferred University", "Uploaded Files"],
  "Admission Form (Inner Country)": ["Timestamp", "Page URL", "Full Name", "Mobile Number", "Email Address", "Preferred Country", "Preferred University"],
  "Admission Form (Popup)": ["Timestamp", "Page URL", "Full Name", "Mobile Number", "Email Address", "NEET Marks", "State", "City", "Preferred Country"],
  "Contact Form": ["Timestamp", "Page URL", "Name", "Phone", "Email"],
  "Footer Admission": ["Timestamp", "Page URL", "Full Name", "Mobile Number"]
};

// HTTP POST Handler for Lead Submissions
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const { targetSheet, payload } = data;
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(targetSheet);
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        error: "Sheet not found: " + targetSheet 
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Get headers to write data to correct columns
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const newRow = new Array(headers.length).fill("");
    
    for (let i = 0; i < headers.length; i++) {
      const header = headers[i];
      if (payload.hasOwnProperty(header)) {
        newRow[i] = payload[header];
      }
    }
    
    // 1. Save to Google Sheets
    sheet.appendRow(newRow);
    
    // 2. Send email notification
    sendNotificationEmail(targetSheet, payload);
    
    return ContentService.createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      error: err.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Helper to construct and send HTML email notifications
function sendNotificationEmail(formName, payload) {
  const recipient = "info@atlasmentor.com";
  const subject = "New Lead Received - " + formName;
  
  let htmlTableRows = "";
  for (const [key, value] of Object.entries(payload)) {
    htmlTableRows += `
      <tr style="border-bottom: 1px solid #dddddd;">
        <td style="padding: 12px 15px; font-weight: bold; background-color: #f8f9fa; width: 30%; border: 1px solid #dee2e6;">${key}</td>
        <td style="padding: 12px 15px; border: 1px solid #dee2e6;">${value || "<i>(not provided)</i>"}</td>
      </tr>
    `;
  }

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333333;">
      <h2 style="color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 8px;">New Form Submission</h2>
      <p>A new form has been submitted on the website. Here are the details:</p>
      
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 14px; text-align: left; border: 1px solid #dee2e6;">
        <thead>
          <tr style="background-color: #0056b3; color: white;">
            <th style="padding: 12px 15px; border: 1px solid #dee2e6;">Field</th>
            <th style="padding: 12px 15px; border: 1px solid #dee2e6;">Value</th>
          </tr>
        </thead>
        <tbody>
          ${htmlTableRows}
        </tbody>
      </table>
      
      <p style="font-size: 12px; color: #666666; margin-top: 30px; border-top: 1px solid #dee2e6; padding-top: 10px;">
        This email was automatically sent from the Google Sheets Lead Integration system.
      </p>
    </div>
  `;

  MailApp.sendEmail({
    to: recipient,
    subject: subject,
    htmlBody: htmlBody
  });
}

// Run this function in the editor to authorize email permissions
function testEmail() {
  sendNotificationEmail("Test Form Verification", {
    "Timestamp": new Date().toISOString(),
    "Name": "Jane Doe",
    "Email": "info@atlasmentor.com",
    "Status": "Permission verified successfully!"
  });
}
```

---

## Update required for reliable delivery (Dec 2026)

`app/api/leads/route.ts` now retries failed deliveries and sends an `idempotencyKey` (one per submission) plus a `"Lead ID"` payload value. The script below is backwards-compatible and makes those retries safe. **Deploy it as a new version of the same web app** (Deploy → Manage deployments → Edit → New version) so the URL does not change.

What changes:
1. **De-duplication:** a repeated `idempotencyKey` returns `{success:true, duplicate:true}` without appending a second row. It holds a script lock and remembers keys for 6 hours in `CacheService`, and checks the "Lead ID" column if you add one.
2. **The email no longer decides success:** the row is appended first, then the email is sent in its own `try`. A mail-quota error used to return `success:false` after the row was already saved, which made the site report failure (and a retry would duplicate the row).
3. **Optional shared secret:** set a Script Property `SCRIPT_SECRET` and the Vercel env var `GOOGLE_SCRIPT_SECRET` to the same value. Requests without it are rejected. The current web-app URL is in this public file and in git history, so anyone who has it can post rows.
4. Optional: add a `Lead ID` header to each tab to store the ID.

```javascript
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty("SCRIPT_SECRET");
    if (secret && data.secret !== secret) return json_({ success: false, error: "unauthorized" });

    const { targetSheet, payload } = data;
    const key = data.idempotencyKey ? String(data.idempotencyKey) : "";
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(targetSheet);
    if (!sheet) return json_({ success: false, error: "Sheet not found: " + targetSheet });

    lock.waitLock(10000);
    const cache = CacheService.getScriptCache();
    if (key && (cache.get("lead:" + key) || leadIdExists_(sheet, key))) {
      return json_({ success: true, duplicate: true });
    }
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    sheet.appendRow(headers.map(function (h) { return payload.hasOwnProperty(h) ? payload[h] : ""; }));
    if (key) cache.put("lead:" + key, "1", 21600);
    lock.releaseLock();

    let emailed = true;
    try { sendNotificationEmail(targetSheet, payload); } catch (mailErr) { emailed = false; }
    return json_({ success: true, duplicate: false, emailed: emailed });
  } catch (err) {
    return json_({ success: false, error: "script_error" });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

function leadIdExists_(sheet, key) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const col = headers.indexOf("Lead ID");
  if (col < 0 || sheet.getLastRow() < 2) return false;
  const from = Math.max(2, sheet.getLastRow() - 499); // last 500 rows
  return sheet.getRange(from, col + 1, sheet.getLastRow() - from + 1, 1).getValues()
    .some(function (r) { return String(r[0]) === key; });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```
Keep the existing `SHEETS_CONFIG` and `sendNotificationEmail` functions.
