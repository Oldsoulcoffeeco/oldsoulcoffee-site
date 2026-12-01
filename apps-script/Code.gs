/**
 * Old Soul Coffee Co. — website forms
 * Saves each Private Event and Pre-Order request as a row in this Google Sheet,
 * emails the shop, and sends the customer a confirmation.
 * Setup steps: apps-script/SETUP.md
 */

var SHOP_EMAIL = "oldsoulcoffeeco@gmail.com";
var SHOP_NAME = "Old Soul Coffee Co.";

var FORMS = {
  "private-event": {
    tab: "Private Events",
    subject: "New private event request",
    fields: [
      ["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["eventType", "Event type"],
      ["date", "Preferred date"], ["backupDate", "Backup date"], ["startTime", "Start"], ["endTime", "End"],
      ["guests", "Guests"], ["foodDrink", "Food & drink"], ["details", "Details"]
    ]
  },
  "contact": {
    tab: "Contact",
    subject: "New message",
    fields: [
      ["firstName", "First name"], ["lastName", "Last name"], ["email", "Email"], ["phone", "Phone"], ["message", "Message"]
    ]
  },
  "pre-order": {
    tab: "Pre-Orders",
    subject: "New pre-order request",
    fields: [
      ["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["pickup", "Pickup"],
      ["items", "Order"], ["notes", "Notes"]
    ]
  }
};
var STATUSES = ["New", "Contacted", "Confirmed", "Declined"];

/** Run once from the editor: creates the tabs, headers and Status dropdowns. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(FORMS).forEach(function (key) {
    var f = FORMS[key];
    var sh = ss.getSheetByName(f.tab) || ss.insertSheet(f.tab);
    var headers = ["Received", "Status"].concat(f.fields.map(function (x) { return x[1]; }));
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sh.setFrozenRows(1);
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
    sh.getRange(2, 2, 1000, 1).setDataValidation(rule);
  });
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var f = FORMS[data.form];
    if (!f) return json({ ok: false, error: "Unknown form" });
    if (data.website) return json({ ok: true });                  // spam trap
    if (!data.name && data.firstName) data.name = (data.firstName + " " + (data.lastName || "")).trim();
    if (!data.name || !data.email) return json({ ok: false, error: "Missing name or email" });

    // Simple rate limit: one request per email per 2 minutes
    var cache = CacheService.getScriptCache();
    var key = "rl_" + String(data.email).toLowerCase();
    if (cache.get(key)) return json({ ok: false, error: "Please wait a moment before sending again." });
    cache.put(key, "1", 120);

    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(f.tab);
    if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(f.tab); }
    var row = [new Date(), "New"].concat(f.fields.map(function (x) { return clean(data[x[0]]); }));
    sh.appendRow(row);

    // Email the shop
    var lines = f.fields.map(function (x) { return x[1] + ": " + (clean(data[x[0]]) || "—"); });
    MailApp.sendEmail({
      to: SHOP_EMAIL,
      replyTo: data.email,
      subject: f.subject + " from " + clean(data.name),
      body: lines.join("\n") + "\n\nReply to this email to answer the customer directly.\nAll requests: " +
            SpreadsheetApp.getActiveSpreadsheet().getUrl()
    });

    // Confirm to the customer
    var first = String(clean(data.name)).split(" ")[0];
    var what = data.form === "pre-order" ? "pre-order" : data.form === "contact" ? "message" : "private event request";
    MailApp.sendEmail({
      to: data.email,
      replyTo: SHOP_EMAIL,
      name: SHOP_NAME,
      subject: "We got your " + what,
      body: "Hi " + first + ",\n\nThanks for reaching out to " + SHOP_NAME + ". We received your " + what +
            (data.form === "contact" ? " and will get back to you soon." : " and will be in touch soon to confirm the details.") +
            "\n\nHere's what you sent:\n\n" + lines.join("\n") +
            "\n\nSee you soon,\n" + SHOP_NAME
    });

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function clean(v) {
  if (v === undefined || v === null) return "";
  var s = String(v).slice(0, 4000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;   // stop spreadsheet formula injection
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
