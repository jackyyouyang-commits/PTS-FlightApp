# PTS-FlightApp
Flight Details and Precision Timing Schedule (PTS) - Interactive web application for flight operations management

Use the sync icon beside the last-updated time to save and upload the current flight. Its tooltip shows the cloud sync status. The app saves, syncs and reloads every five minutes, waiting while an input or dialog is active; a failed save or upload prevents the reload. The account menu contains Clear, FX - Cancel or Reinstate, and Sign Out. These actions ask for confirmation; signing out also syncs pending flight changes first.

## Navigation and displayed weights

The section menu appears beside the selected tab on larger screens; use its arrow tab to collapse or expand it. On phones, select a section and use the back button to return to the menu. Submenus stay open until their back button is selected. **Upload** on the operational text tabs pastes from the clipboard; **Save** saves and locks the content, as before.

Choose **Overview**, then **Arrival Overview** or **Departure Overview**, to see the relevant summary alongside shared flight information. Defects and remarks appear in the departure summary.

Opening **PTS Schedule** starts at the top of the schedule. Select the pencil beside an activity to replace its log button with a time entry; entering four digits automatically adds the colon, and the checkmark shows the time in the button. A logged time later than its target is red, including when entered seconds are later; the variance remains measured in minutes. Hold a logged time to clear it.

Enter pre fuel, total fuel, actual fuel, MZFW, EZFW and AZFW in kilograms. While editing, the fields show kilograms; otherwise they show metric tonnes rounded to one decimal. The full converted values remain in reports, saved data and calculations. Existing saved and imported values remain in tonnes. Underload is shown in kilograms and is calculated from MZFW and AZFW, or EZFW when AZFW is absent. The overweight warning uses that same selected weight.

## Jump Seat Requests

The **Jump Seat** tab sits between Staff Acceptance and Disruption PPM. Paste text or Excel content into **Jump Seat Requests**, then choose **Save** to save the complete flight and prevent further pasting until unlocked. **Clear** removes the tab's content. Like other operational tabs, its text, formatted clipboard content and pasted images are included in flight saves and transfers; the generated report always includes its section.

Use **Disruption PPM** to choose **Arrival PPM** or **Departure PPM**. Departure PPM accepts pasted Excel content and offers **Save**, **Unlock**, and **Clear**. Its text, formatting and images are kept separately from Arrival PPM and included in flight saves and transfers; the report always includes Departure PPM immediately after Arrival Disruption PPM.

## Applications and useful links

The **Applications** tab provides shortcuts to external systems. Each opens in a new tab and may require network access, sign-in, or specific permissions. The ADD Defects shortcut omits temporary sign-in parameters; its destination has not been verified.

The installed app uses a takeoff-aircraft icon. Open the app online to receive the update; some devices may require removing and adding the home-screen shortcut again to refresh its icon.

## References library setup

The **References** tab stores documents separately from flight data. Each signed-in account has its own library across devices; clearing, importing, or transferring a flight does not change it. Create folders with **+ New folder**, choose one when uploading, or use the folder-arrow icon under **Manage** to move an existing document. Empty folders persist across devices. Choose a folder from the dropdown and select the pencil to open its **Rename** and **Delete** options. Deleting a folder keeps its documents under **All documents** with no folder. Documents without a folder are visible under **All documents**, not in a separate Unfiled folder. A folder can also be created from the upload or move dialog. Folder organization is separate from categories: enter a category (or leave it blank for **Uncategorized**) and select the pencil beside a document's category to change it for that document. Use the folder selector, search or category filter to find documents. Sort names A to Z or Z to A using the sort control. Select a document name to view PDF, PNG, JPEG, TXT, XLS, XLSX, XLSM, and XLSB files in a popup, then choose **Close** to return to the library. Excel files open as read-only tables processed on the device, with visible worksheet selection and row/column navigation. The viewer displays saved cell values without recalculating formulas or preserving all Excel formatting, charts, or images; macros do not run. On phones and tablets, PDF pages scroll continuously in the app with page and zoom controls; PDF.js must load from its CDN, and PDF content is processed on the device. Desktop PDF display and controls depend on browser support. Other formats download for opening in a compatible app. Select the trash icon under **Manage** and confirm to permanently remove a document from your library on all devices. The library requires an internet connection and does not provide offline copies; keep separate backups.

Before using the library, a Supabase project administrator must run [`supabase/references.sql`](supabase/references.sql) in the SQL Editor for the same project used by the app. It creates the private `pts-references` Storage bucket and account-scoped read/upload/delete policies. Existing installations must rerun the updated script to allow updating folder assignments when moving documents. The update policy applies only to metadata in the folder-metadata area, including category overrides, not document files. A restrictive policy also prevents other permissive Storage policies from granting access to another user's folder. Never make this bucket public or expose a service-role key, which bypasses row-level security. Confirm with two test accounts that neither can list, download, move, or remove the other's files. The app reports an error rather than saving locally if the bucket or policies are unavailable.

Storage is subject to the Supabase project's file-size and storage limits; uploads are single-request and can be unreliable for large files. Document names and original categories and folder names are encoded in object paths (not encrypted); unusually long names or categories may need shortening. Folder assignments, renamed folder names, deletion markers and edited document categories are separate private metadata objects, so moving a document, changing its category or deleting a folder does not move, rewrite, or remove its contents. Older open app versions may show original categories or original or deleted folder names; refresh them to see current organization. Documents are stored as private downloads, not included in flight saves or QR transfers. If an upload, category edit or folder change cannot be confirmed, refresh the library before retrying.

## v1.22 stable: Navigation, variance and special-handling updates

Open **v1.22 stable**: https://jackyyouyang-commits.github.io/PTS-FlightApp/PTS_FlightApp.html

The three updates below are now included in the existing stable v1.22 app. Its version label, installed-app identity, saved-flight storage, 1.1-second QR cycling and transfer-file format are unchanged. Open the stable app online once to receive the updated offline assets. No Fast or Compact QR experiment is added to stable.

In **Flight Info**, **Arrival Info** and **Departure Info** now open dropdown navigation links to their respective sections. Choose a link to scroll to that section without hiding fields or changing flight data. The menus support touch, keyboard navigation and Escape to close. The toolbar occupies its own non-scrolling row below the app navigation, rather than relying on mobile browser sticky positioning. It stays visible while Flight Info scrolls, including after a section jump, and hides on other tabs. On tablet and narrower screens, all toolbar buttons wrap into a compact grid with labels fully visible instead of requiring horizontal scrolling; open dropdowns fit inside the viewport and scroll vertically as needed.

The header displays the current boarding status/countdown above the smaller **Boarding: HH:MM** time on desktop and mobile, with a divider between the boarding display and Gate. The time follows the scheduled boarding target until Boarding Signal Released is logged, then shows the logged time. If no boarding time is available, it displays **Boarding: --:--**.

When boarding is late, a red **Late Boarding** reminder shows the elapsed time. Like the Gate Closing reminder, acknowledging it snoozes the banner for one minute; logging Boarding Signal Released clears it.

The **Gate Closing** reminder is yellow with black text before the target, then red with white text at and after the target. Gate-closing and late-boarding elapsed times appear in their reminders rather than beneath the boarding status.

Reminder banners are 600 pixels wide where space allows and fit narrower screens. The number inside a reminder counts the visible reminder and other reminders waiting in the queue. Snoozed reminders return to the count when their snooze expires.

**ETA HKG recalculates automatically** from the effective departure time (logged ATD when available, otherwise effective ETD) plus BLK, converted from Vancouver to Hong Kong time. The ETA HKG field updates as BLK or departure timing changes; the header also shows the HKG day offset relative to the original STD date.

**Special handling keeps the complete Excel value.** Arrival Loading and Final Loading show counts together with seat numbers and notes, for example `4 (22G 23DK)`, across all special-handling categories. Long values wrap within the summary; import preview, fields, reports, saves and transfers retain the text. Previously saved arrival WCHR/S details are recombined with their count when available. Earlier departure imports discarded WCHR/S details, so re-import the original Excel data to restore those missing details.

The Arrival Overview includes **Connections** and **Baggage** subsections below Special Handling. Connections shows INTL CNX, US CNX, WS CNX / ITD Bags, WS WCH / MAAS, and AC WCH / MAAS; Baggage shows Doorside and Total Bags from Flight Info.

In the **Arrival Offload** preview, tap a position such as `31L` or its associated ULD code such as `AKE91160CX` to toggle it offloaded. A large green check and its local `HH:mm` mark time appear beneath the matching flight code. Marks and timestamps sync with the flight and appear on the offload layout in the generated PDF report; they clear when the instruction changes or is cleared. Existing device-only marks migrate when the matching instruction is loaded on that device from an older flight snapshot.

In Arrival Offload, `NO FIT` areas are marked with a red diagonal and an `N`.

For imported **Departure Gen Dec**, **Agent Positions**, and **Ramp Roster** PDFs, select the document thumbnail to open a popup reader. On phones and tablets, pinch or use the zoom buttons and scroll to move around enlarged pages. Preparing the thumbnail and mobile reader uses PDF.js on the device and may require an internet connection to load it; if the reader fails, the app offers a retry and shows the original PDF where supported.

The Arrival Offload header summarizes **Cargo AKE**, **Cargo pallets**, **Mail**, **Pax AKE**, and **Empties**. For recognized AKE/PMC/PLA/PAG identifiers, `/X/` on the corresponding second line counts as an empty, including when no position is shown. Otherwise, positioned `/C/` units count as cargo, `/M/` as mail, and PAG as cargo pallets; other positioned units count as Pax AKE. A numbered position without a ULD identifier is included when its corresponding code is `/M/`.

**PTS variance uses local clock times, not the age of the saved Flight Info date.** All arrival/departure rows and printed variances use the nearest signed time difference across midnight: target 21:06 / actual 21:26 is **+00:20**, 23:50 / 00:10 is **+00:20**, and 00:10 / 23:50 is **-00:20**. The ATD disruption delay uses the same rule against STD; ETA HKG uses that same inferred ATD day.

Logging ATA recalculates arrival targets from ATA. When the time from ATA to the original ETD is 95 minutes or less, departure targets use ATA plus 95 minutes as their ATD target; otherwise departure targets remain unchanged. Other logged events do not shift subsequent targets. Clearing ATA restores the original ETD after an automatic turnaround adjustment. Time-only entries cannot distinguish genuine delays longer than 12 hours or multiple days; exactly 12 hours keeps the same-day sign. Reopening a saved flight on another day does not add 24 hours to its variance. Scheduled ETD/boarding countdowns retain their existing flight-date behavior.

Use **ETD Reset** for a new IOC departure time: targets through the last logged departure activity, including any unlogged rows in between, remain unchanged; later targets are recalculated from the new ETD. The reset remains in effect until **Revert ETD** is selected.

The departure **Delay Code(s)** field is entered in the app, not populated from Excel, and is saved and included in reports.

When inbound delay codes include durations such as `ROR 0347 / TDA 0057 / IAK 0004`, the app suggests aircraft-rotation codes in descending inbound-duration order (ties use entry order). Each mapped suggestion is capped at its inbound duration, the actual departure delay and the first 95 minutes after ATA. Inbound weather codes map to reactionary weather; otherwise remaining arrival-related minutes default to `RAN` for review. Unrecognized inbound prefixes also use that default and display a warning. Time after the 95-minute turn is left for manual coding; the app does not assume a local weather delay. For example, STD 01:05, ATA 01:38 and ATD 03:45 with `ASU 0034` suggest `RAQ 0034 / RAN 0134`, leaving 00:32 to code. Manually entered departure codes are never replaced automatically. Invalid durations require manual review. The inbound mappings reflect v18.0 and are not automatically updated when a reference document changes.

Logging or changing ATD opens the delay-code dialog only when it is at least one full minute later than a valid STD. Editing and leaving the inbound delay-code field also reopens it only when that actual departure delay exists. Partial minutes are not counted. When ATA is on time or early against STA, or no suggestion is available, the dialog requests manual codes instead; missing arrival times are not assumed to be on time. Existing manual departure codes are preserved; use **Use suggestion for Delay Code 1** to replace the first entry if desired. The dialog adds another entry while uncoded minutes remain and saves entries to the departure field in `CODE HHMM / CODE HHMM` format. A partial allocation can be saved for later; invalid entries or a total exceeding the actual departure delay must be corrected before saving. An empty departure code field can be filled directly; once the entry is committed or automatically populated, it is read-only and can be changed through **Edit delay codes**.

The dialog displays the manual's reason for the suggested code and beneath each entered three-letter code. It reads the signed-in user's `DCM_v18.0_220823 (effective from 1st Sep).pdf` from References each time the dialog opens; the manual is not included in the app. A connection and access to exactly one copy of this manual are required. If a reason cannot be read or found, the dialog reports that instead; reopening it retries the lookup.

## v1.23 beta: Fast QR experiment

Open **v1.23 beta**: https://jackyyouyang-commits.github.io/PTS-FlightApp/beta/PTS_FlightApp.html

The separate beta also includes the three updates above. Saved beta flights and its installed-app identity are retained, separate from stable and the deleted per-tab experiment. In beta, select **Connect**, then choose **Normal (1.1 seconds/QR)** or **Fast (0.5 seconds/QR)** on the laptop. Normal is the default on each page load. The QR grows to at most 480px where the viewport permits and shrinks on small screens; the dialog scrolls to keep controls reachable. On the other device, use **Scan QR Code to Connect**.

Speed changes affect only the outgoing timer: the current frame, complete payload, transfer ID and collected receiver parts stay unchanged. One QR remains static in either mode. The dialog shows the actual part count and selected-mode **minimum full cycle**. For 1,000 parts, Normal takes at least **18m 20s**, Fast **8m 20s** per cycle. Missed frames require extra cycles, and Fast may miss more; no physical iPad speed improvement has been measured. Enlarging the QR does **not** reduce the part count.

The stable complete-flight protocol, 650-character parts, integrity checks, viewing-copy quality, every image/PDF page, and all flight/schedule import and auto-field behavior are retained. Flight data travels in QR images only: no backend upload or device-to-device network transfer. Loading the app/PDF.js may require internet access; content is processed locally.

Fast QR beta uses a new isolated storage namespace, distinct from both stable and the deleted per-tab beta. To seed it without re-entering a laptop flight, **Save** in stable, then open beta **Connect > Whole-flight beta help / copy saved stable flight > Copy saved flight from stable v1.22**. Confirm replacement of the entire beta flight. This explicitly reads a detached copy of stable's complete snapshot, without changing stable or falling back to stale standalone fields. The existing local transfer-file import/export is also available.

Its separate PWA identity and beta-scoped worker use only Fast QR beta caches, never an old per-tab cache or stable cache. Open online once to replace an old beta worker and install this experiment's offline assets. The stable worker can evict other caches on activation; reopen beta online if its offline cache is lost. PDF viewing-copy preparation may still need PDF.js online; the original-attachment fallback remains explicit.

## Import a downloaded transfer file on iPad

In **Connect**, select **Download Transfer File** to save one compressed `*-PTS-Connect.txt` file containing the complete flight and original attachments. Move it to the iPad using a company-approved method, then choose **Save to Files** and select a folder such as **Downloads**. In the app, use **Connect > Upload Transfer File** (or **Read Transfer File Locally** in beta) to select it. This reads the file on the device; it does not upload flight data to a server.

Existing `.pts` files remain compatible. The picker no longer filters by extension or MIME type, which can grey out custom file types on iPad; the importer still checks the PTS transfer contents and rejects unrelated files. New downloads use the standard `.txt` extension and `text/plain` type without changing the compressed format. Renaming an unrelated document does not make it a PTS transfer file. Company restrictions on Safari accessing a file or its storage provider can still prevent selection.

## Transfer to an iPad without file uploads

1. Open the published app on both devices: https://jackyyouyang-commits.github.io/PTS-FlightApp/PTS_FlightApp.html
2. On the laptop, fill in the flight and operational tabs, then select **Connect**. Wait while the app prepares smaller, readable attachment copies and calculates the QR sequence.
3. On the iPad, select **Connect > Scan QR Code to Connect**, allow camera access, and point the camera at the laptop's QR code. Use the scanner inside this app, not the iPad Camera app.
4. Keep scanning the automatically cycling codes until **Flight Data Successfully Retrieved** appears. Missing parts are picked up on the next cycle; duplicates and out-of-order parts are supported.

The transfer includes Flight Info, PTS actual times, all operational text tabs, rich formatting, pasted images, and imported PDFs. Data is imported only after the complete sequence passes its integrity check, then saved immediately on the receiving device. It remains compatible with the single- and multi-part QR formats introduced in `43e25dc`.

**A single QR is intentionally static.** When all current data fits in 650 compressed characters, the status reads **QR 1 of 1**. Larger payloads automatically cycle through 650-character parts every 1.1 seconds, with the same 320px QR display. Parts are chunks of the complete flight, not one QR per tab.

**QR transfer uses viewing copies, not smaller desktop originals.** Plain text, table data and rich formatting are preserved; no tab, image or PDF page is discarded or cropped. Suitable images are reduced to at most 1600 pixels wide (long screenshots retain their full height at that scale). Opaque images may use JPEG quality 0.8; transparent images retain transparency, and vector/animated images remain intact. PDFs are rebuilt as readable page images with every page and its aspect ratio preserved; these PDF viewing copies do not retain selectable/searchable text. All processing is on the sending device. PDF rendering uses the app's existing PDF.js loader and may need internet access to load that library, but flight content is not uploaded. Desktop attachments and saved state are unchanged.

The dialog compares original and outgoing payload sizes and shows the outgoing QR part count and **minimum full-cycle time**. For source payloads up to 8 MB, it also compares original QR part counts and keeps the smaller complete sequence; larger source payloads skip that extra compression pass to limit memory use. Allow additional cycles for missed scans: for example, 1,000 parts require at least **18 minutes 20 seconds per cycle** and can still take much longer to receive completely. This is not an instant transfer. Individual attachments are kept unchanged when their viewing copies would be larger. If preparation fails, the dialog names the failed attachment and offers an explicit **Use original attachments (slower)** fallback; nothing is silently omitted. Closing the dialog or switching to the scanner cancels preparation.

The Connect dialog shows how many operational tabs on this device contain content. If it says no flight data is loaded, populate the laptop app before sending, or use the scanner on the receiving device. The laptop only displays the QR and does not need camera access. Cancelling scanning or encountering a camera error returns to the outgoing QR display and resumes any multi-part sequence.

No file picker, download, upload, or account is required for QR transfer. The iPad must permit camera access to the HTTPS app; the app cannot override company device restrictions. If storage is full or blocked, **Flight Data Retrieved - Not Saved** warns that the received flight is not yet saved; keep the page open and retry **Save** when storage is available. Complete-flight ten-minute autosave and save-before-suspension remain in place.
