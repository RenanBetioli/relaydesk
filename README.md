# RelayDesk

A local review queue for solo consultants and small firms who want to separate administrative preparation from the decision to act. A possible buyer is a small practice that values a visible approval step; this prototype does not establish customer demand or savings.

## How it works

Open `index.html` directly in a modern desktop or mobile browser; no server, installation, account, model, or network connection is needed. Use one tab. Select **Load example inbox**, or enter a fictional request. Save any edits, approve the reply or event separately, then export its `.eml` or `.ics`. Nothing is sent or synchronized. Review the exported files in an appropriate application; an export is not a delivery or calendar booking.

- Priority is high only when the subject or message contains the whole word `urgent` or `asap`, case-insensitively; otherwise it is normal. This is a simple rule, not an AI classification.
- A UTC range in the exact form `2027-02-01T10:00 to 2027-02-01T11:00 UTC` can be extracted if fields are empty. Otherwise enter dates manually. A fixed reply template is provided. Proposals require human review.
- Event approvals validate dates and overlap against other approved proposals and previously exported events in this browser state. They do not inspect a real calendar. Times are UTC, not the browser's local timezone.
- Approval is per action and binds the message, proposed dates, reply and version. Saving edits clears all approvals. Reject clears approvals. Each action is recorded with its version and content snapshot. The UI shows the latest 50 log entries; browser storage holds the full log until cleared.
- The same action/version cannot be exported twice in the same state. A new edited version can be exported again; downstream duplicates, multiple tabs, storage resets and manual file copies are outside this check. Export is recorded before the browser download; a blocked or failed download can consume it.

## Boundary and limitations

Browser local storage is editable, unencrypted, and not an authentication or tamper-evident audit system. Use synthetic data only; clearing site data loses the queue and history. Use one tab: there is no cross-tab locking. Another local process, browser extension, user, or modified local file may change data or bypass approvals. Treat downloaded artifacts as untrusted until reviewed. No external integrations exist; message content cannot invoke tools, grant approval, or send mail. Text is rendered as text, not HTML. There is no HTTP service, eliminating this app's HTTP CSRF and DNS-rebinding surface; browser/local-machine compromise is not addressed.

Calendar comparison is limited to this queue and retained exports, including exported events from earlier edited versions. It cannot know external cancellations; no rescheduling/cancellation workflow exists. The `.eml` and `.ics` generators are deliberately minimal and not validated against every client, including internationalized email headers or long folded calendar lines. The application is a single-user prototype, not a production records system. No verified screenshot is included.

## Verification

`test.js` exercises the rule engine with Node.js and dummy data. In the isolated test run it printed `PASS: import, injection, approval, cross-action, edit, exports, duplicate, conflicts, invalid dates, rejection, audit, time extraction`. This covers the tested behavior, not every edge case. Manual browser checks exercised approval, conflict detection, persistence after reload, edit invalidation, duplicate denial, `.eml` and `.ics` Blob contents, and a 390px viewport. Downloads were intercepted for inspection rather than verified in external mail/calendar clients. The UI and CSS were not covered by strict test-first cycles.

## Architecture

```text
Synthetic form / fixtures → deterministic rules → browser state + event snapshots
                                  ↓                     ↓
                       human edit / approve       localStorage
                                  ↓
                        approved .eml / .ics download
```

See [Português](README.pt-BR.md). No dependencies or integrations are installed.
