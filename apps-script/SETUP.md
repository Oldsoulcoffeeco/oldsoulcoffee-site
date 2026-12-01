# Turning on the website forms (about 10 minutes)

Do this signed in to **oldsoulcoffeeco@gmail.com**.

1. Go to sheets.google.com and create a blank sheet named **Old Soul Website Requests**.
2. In the sheet: **Extensions → Apps Script**.
3. Delete what's there, paste in everything from `apps-script/Code.gs`, and click **Save**.
4. In the function dropdown at the top, choose **setup** and click **Run**. Approve the permissions when Google asks (it needs the Sheet and Gmail). This creates the "Contact", "Private Events" and "Pre-Orders" tabs.
5. Click **Deploy → New deployment → Select type: Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
6. Paste that URL into `assets/js/config.js` as `formEndpoint: "https://script.google.com/macros/s/…/exec"`.
7. Send a test from the Contact page and the Events page. You should see a new row in the sheet and an email in the inbox.

**Day to day:** every request lands in the sheet with Status "New". Change the Status dropdown as you follow up (Contacted, Confirmed, Declined). Reply to the notification email to answer the customer directly.

**If you change Code.gs later:** Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy. The URL stays the same.
