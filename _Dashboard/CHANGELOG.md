# What's new

The broad changes in each version, newest first. The Help Guide and the README describe everything in full.

## 0.11.1

Released 2026-12-17

- **Project folders:** the dashboard no longer makes a `Projects` folder when it starts or when you switch entity. A project directory is made when you create its first project, under the name in Options, so it can't clash with a folder spelt differently (such as `PROJECTS`), which Syncthing reported as an error.
- **Tidying up:** an empty `Projects` folder made by an earlier version isn't removed for you. Delete it on one computer once every computer has this version, and Syncthing passes the deletion on.
- **Windows program:** the icon and version details on `Octapu.exe` are now set with a tool that's still supported, as the old one was retired.

## 0.11.0

Released 2026-12-15

- **Director accounts:** a new Finances page for money a director lends the business or takes out. Record it on Transactions with the Type `Director-D001`, and see what each has deposited, withdrawn and is still owed. Click a director to list their transactions.
- **Revenue shares:** a new page for the share of a release's sales owed to an artist or anyone else, with separate physical and digital percentages and optional start and end dates. Earned is worked out from each sale less its postage and fees, and payments are recorded with the Type `RevSplit-RS001`.
- **Pending money:** what's still owed to or by directors and in revenue shares is added to the Financial Overview's pending totals, with a new Directors table and a Revenue shares column in Top releases. The financial health also shows, in brackets, what it would be once everything pending is settled.
- **Transactions:** a transaction whose lines cancel each other out shows the money that went through it in orange, rather than a blank total.
- **New logo:** the menu's logo is now a drawing in your theme's own colours, so it suits light and dark themes alike.

## 0.10.1

Released 2026-12-07

- **Editing:** double-clicking notes, a contact's or event's fields, an idea or the Raw view keeps the text's size and style, puts the cursor where you clicked and keeps your place on the page.
- **Mentions:** while you're logged in, everywhere your `#tag` has been written is listed below the Todos, apart from where you're a project's leader.
- **Finances:** a link in a release's or product's name now works on the Financial Overview.

## 0.10.0

Released 2026-12-07

- **History:** Octapu keeps each version of your markdown and CSV files on your own computer for 90 days, including changes made in Obsidian or arriving through Syncthing while it's running. Compare and restore them from a document's **Changelog** tab, now always shown, or find any file, even a deleted one, on the new **Sync** page.
- **Sync conflicts:** the Sync page lists every conflict copy in all your entities, CSV files included, with a count in the menu. Both versions are kept in the history whichever you choose.
- **Syncthing:** connect Octapu to the Syncthing on your computer to send each change as soon as it's saved, with a light in the menu showing whether you're up to date. Octapu warns you before a Review, a Plan or another far-reaching change if you're behind, disconnected or have conflicts waiting.
- **Projects:** each projects directory has a `_Projects.csv` listing its projects and whether each is active. Making a project active or inactive changes that list rather than renaming the folder, and a note on the project offers to match the two when they disagree.
- **Finances:** transactions can be **Digital** sales and can name the **Release** they're for. The Financial Overview has a Top releases table of physical and digital sales.

## 0.9.8

Released 2026-12-02

- **Tentacles:** rename a tentacle or change its ID from its page, and everything that names it follows: folders, project folders and titles, links, dependencies, the agenda, catalogs, the Inventory and the Plan. Archive a tentacle you no longer use, then move its projects to another tentacle or archive them from Compatibility. A plus on the top row of tabs adds a top-level tentacle, every plus in the tabs above a tentacle's page lines up on the left in front of the names, and each tentacle's ID is shown on its page.
- **Events:** a single **Booking Status** (Proposed, Applied, Booked or Declined) replaces Application Submitted and Booking Confirmed. Compatibility converts older events, and Declined events drop off the Timeline.
- **Contacts and Leads:** the Contacts page has a Leads tab for the `## Leads` in the same file. Contacts, Leads and Events all fold, search, sort and show 50 to a page.
- **Timeline and Dashboard:** dependency arrows still waiting are gold and release lines green, and pointing at a timeframe hides the arrows not joined to it or its neighbours. With more than one leader, Priorities this month lists each leader's projects under their name. On the Report tab, Reviews to clear open tasks now allows for your plan follow-through.
- **Finances:** a new Report tab on the Financial Overview shows one month day by day against the month before, with each tentacle's money, the products sold and the money out to each supplier, and saves it all as a report to keep or print. Suppliers have a Type (Service, Material or Product), so Materials only offer Material suppliers, and products and transactions can name their supplier. Compatibility adds the new columns to older files. The projection now adds 10% of your average monthly profit over the last six months to last year's same month (or takes off 10% of an average loss), instead of adding 10% to last year.
- **Look:** a new app icon, for the program, its window and browser tabs. The Lite theme has firmer contrast, so cards, borders and status colours stand out more clearly.

## 0.9.7

Released 2026-12-01

- **Catalogs:** the Image column picks from the pictures in your `_Images` folder, with folders opening beside the list, and the Owner column picks a tentacle.
- **Dates everywhere** share one box with a calendar button, including catalog and inventory dates and the Archive Index.
- **Links in notes** work on every Finances & Inventory page, including a transaction's total row.
- **What's new:** these release notes, on the About page.

## 0.9.6

Released 2026-12-01

- **Repeating payments:** Transactions take **Monthly** and **Annual** types. A payment due within a week waits at the top of the list as a faded **Estimated** line, and its plus button adds it for real. One not added within 6 weeks is taken as stopped.
- **Simpler projection:** the Financial Overview projects each of the next six months from the same month last year plus 10%, with the repeating payments due in it added on.

## 0.9.5

Released 2026-12-01

- **Hide parts you don't use:** five Options switches hide Contacts, Events, Catalogs, Finances & Inventory or Time Management, with their menu links, Dashboard cards and Timeline lines. No files are changed.
- **Contacts** fold to their names until opened (flagged ones start open), with a search box and A–Z / Z–A sorting.
- **New examples:** two made-up organisations, Inkwell Records and Eight Arms Studio, show every feature. New installs' Demo is a trimmed Inkwell Records.
- **Help Guide** brought up to date, with new screenshots and a reprinted PDF.

## 0.9.3

Released 2026-12-01

- **An installable app:** Octapu runs as its own window from an installer (Windows) or a package (Linux), and remembers where your data folder is. The About page shows the version and changes the folder.
- **Finances & Inventory:** suppliers, materials, products, recipes and transactions, with stock, costs, profit, stock warnings and a Financial Overview chart of your financial health over time, with a trend and a projection.
- **Timeline overhaul:** hover cards for every bar, event and release, editing a timeframe from its bar, and catalog releases as lines.
- **Reviews and plans** highlight items in your current focus, and the Scratchpad, Review and Plan lists were tidied.
- **Old names** from earlier versions are no longer read: Compatibility lists them and renames them for you.

## 0.8

Released 2026-11-24, with updates to 0.8.6 on 2026-11-27. There was no 0.7.

- **Several organisations in one place:** each is an entity with its own folder, listed in `entities.csv` and chosen from the top of the menu. What were entities inside one organisation are now its **tentacles**, and a project's person in charge is its **leader**.
- **Task Archive:** finished tasks move out of your files at each review, into a Task Archive you can read on the Options page.
- **Subtasks and dependencies:** tasks nest under each other. Projects can depend on particular milestones of another, and a project can have more than one timeframe, each covering some of its milestones. The Timeline zooms and groups projects by tentacle.
- **Themes:** Dark, Lite, Mono, Cyan and Neon, round or square corners, and a wider layout (0.8.6).
- The settings folder is now `_Options`.

## 0.6

Released 2026-11-19

- **Review agenda:** choose what each review goes through, such as particular tentacles, projects or deadlines.
- **Task and milestone menus:** cancel, delete, move or promote a task, or finish or promote a whole milestone, from its menu.
- The Help Guide is also available as a PDF.

## 0.5

Released 2026-11-18

- **Incubator:** keep project ideas until they're ready, then promote them to projects. It replaced the Timeline's commitments.
- **Archiving:** finished projects are archived into `_Archive.md` (or a dated folder), with an Archive Index to look back on.
- **Working together:** an optional login by leader, a change log for every document showing who changed what, and a warning with a choice of versions when Syncthing finds a conflict.
- **Ongoing projects** with task lists instead of milestones, and projects that depend on others.
- Info notes, a project search box, tabs on entity pages and a choice of port.

## 0.4

Released 2026-11-10

- **Reports:** the Dashboard's Report tab charts the figures logged at each review, and can be saved as a document of its own.
- **Catalogs:** tables of your releases or products, with pictures, shown on the Timeline by release date.

## 0.3

Released 2026-11-10

- A first-time setup that walks you through creating your organisation.
- New logo and branding.
- A slim version without the example data, beside the demo version.

## 0.2

Released 2026-11-10

- Demo version tweaks and an updated README.

## 0.1

Released 2026-11-10

- **The first release:** a dashboard over plain markdown files for organisations, their projects and tasks.
- **Projects** with milestones, tasks, statuses and priorities, and a Todos sidebar across everything.
- **A Timeline** of each project's active timeframe.
- **Reviews and plans:** look back over each period, record your wins and choose what to focus on next.
- **Networking:** contacts and events, linked to each other and to your projects.
- **Options:** project directories, statuses, leaders, colours, and a Compatibility page that lists files the dashboard can't read yet.
