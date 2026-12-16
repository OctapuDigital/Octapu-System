# Octapu System Dashboard

Version 0.9.8

A small, self-contained dashboard for the markdown-driven project management system in this folder. Markdown files are the source of truth, so you can keep editing them in any text editor. The dashboard only changes them when you make an edit in it.

- **No build step.** There's nothing to compile or bundle.
- **No dependencies.** It uses only Node's built-in modules, so there's no `npm install` and no `node_modules`.
- **System agnostic.** It runs the same way on Windows, macOS and Linux.
- **Offline.** No CDNs, external fonts or external requests. The one font it uses, Bytesized, ships in `_Dashboard/public/font`.

## Entities and tentacles

An **entity** is a separate organisation with its own data, such as a record label and your freelance work. Each one is a row of `entities.csv` in the main folder:

```
Name,Directory
Inkwell Records,Inkwell
Eight Arms Studio,EightArms
```

These two ship as made-up examples, run by an octopus called Quacken, and show every feature: Inkwell Records is a record label with three levels of tentacles, catalogs, a year of finances and a review history, and Eight Arms Studio is a design studio with the `LITE` theme, `ARCHIVEMODE` `FULL` and Catalogs switched off. The installed app's Demo (`_Dashboard/defaults/demo`) is a trimmed copy of Inkwell Records.

`Directory` is a folder directly inside the main folder. Everything an entity holds lives in it: `_Catalogs`, `_Inventory`, `_Images`, `_Tentacles`, `_Options`, `_Networking`, `_Time_Management`, `_Archive.md`, `_Incubator.md` and its project directories, which `PROJECTS` names relative to that folder. The Help Guide, this README, `HelpGuide.pdf` and the main `_Images` folder (the guide's screenshots and the logo) are shared, and stay in the main folder. Every other picture, such as a catalog cover, is in the entity's own `_Images`.

A dropdown at the top of the left menu, also on the setup and login pages, chooses the entity. The choice is kept in a browser cookie, so each browser can work on a different one. Every page then reads and writes only that entity's folder, including the `_Options` CSVs, so its statuses, tentacles, leaders, colours and options are its own. Switching from a project, tentacle or catalog page goes to the Dashboard, as that item may not exist in the other entity. The file is read on every request, so a new row appears without a restart. Choosing a new entity creates its folders and starter files, then opens first-time setup for it. With only one entity the dropdown is hidden. Before 0.8 the file was `_Dashboard/entities.csv`, and start-up moves it to the main folder unless one is there already. Without `entities.csv`, or with no usable rows, the main folder itself is the only entity, as before entities existed. A `Directory` that's `_Dashboard`, `_Images`, starts with `.`, or isn't a single folder name is skipped.

Inside an entity, its organisations and sub-organisations are **tentacles**: each row of `_Options/Tentacles.csv` (`id,Name,Parent`), top-level or not. A project's person in charge is its **leader**, from `_Options/Leaders.csv`, written `**Leader**:` in its header.

Older versions called tentacles "entities" or "owners", and a project's leader its "Owner". Those old names aren't read any more: Compatibility lists each one and offers to rename it (see Compatibility). That covers `_Options/Owners.csv` (now `Tentacles.csv`) and `**Owner**:` fields (now `**Leader**:`). Until a project's Owner field is renamed, it has no leader.

## First-time setup

1. Install **Node.js 18 or newer** from <https://nodejs.org> (the LTS version is fine).
2. Check it's installed. In a terminal, run:
   ```
   node --version
   ```
   It should print something like `v18.x` or higher.

No packages need installing.

The first time you open the dashboard, or an entity, a short form asks for its first tentacle's name and ID, your name and a date format. It then creates the CSV files in `_Options/`, and your tentacle's folder and markdown file, using sensible defaults for everything else (`PROJECTS` starts as `Projects`; that folder is made when you create the first project). All of this can be changed later in Options.

The form comes back whenever one of `Status.csv`, `Tentacles.csv`, `Leaders.csv`, `Options.csv` or `Colours.csv` is missing, or `Tentacles.csv` has no tentacle without a `Parent`. It only asks for what's needed and only creates what's missing, so existing files are never replaced.

Each time it starts, the dashboard creates any of these that are missing in every entity's folder: the `_Catalogs`, `_Inventory`, `_Images`, `_Tentacles`, `_Options`, `_Networking` and `_Time_Management` folders, starter `_Networking/Contacts.md` and `_Networking/Events.md` files, and a blank `_Tentacles/Reports.md` that each Review adds to. In the main folder it creates `_Images` and copies in `_Help_Guide.md`, the screenshots the guide uses (`_Images/Screenshots`) and a logo (`_Images/Logo.svg`) from `_Dashboard/defaults`. The logo is only added if `_Images` has no logo of its own; the white `Logo.png` shipped before 0.11.0 is replaced by it, but only while it's exactly as shipped. Anything already there is left alone, so a deleted screenshot comes back but an edited guide is kept. To change what a new install gets, edit the copies in `_Dashboard/defaults`.

A picture named `logo` in `_Images`, such as `_Images/Logo.svg`, appears at the bottom of the left menu, with **OCTAPU SYSTEM** beside it in capitals in the Bytesized font, and links to the Dashboard. It can be a PNG, JPEG, GIF, WebP or SVG, and an SVG is used first if there are several. An SVG is drawn in the theme's colours: its black parts in the text colour and its white parts in the menu's background, so a black-on-white drawing suits every theme. Other pictures are shown as they are (turned light-for-dark on a light theme). The browser tab, app window and taskbar icon is the colour logo instead, `_Dashboard/public/favicon.ico` (made by `dev/make-icons.js` from `packaging/icon.png`), as a white logo disappears on a light taskbar. Every page also links `public/manifest.webmanifest` (name, colours, and 192 and 512 pixel icons in `public/img`), so Chrome and Edge can install Octapu as an app, and have the large logo for its window and taskbar pin.

## Running the dashboard

From the `Octapu-System` folder, run:

```
node _Dashboard/server.js
```

Then open the address it prints in your browser:

```
http://127.0.0.1:4173
```

Stop the server with `Ctrl + C`.

You can also run it from any directory. Paths are resolved relative to `server.js`, so this works too:

```
node /path/to/Octapu-System/_Dashboard/server.js
```

Run this way, it uses the folder `_Dashboard` is in, unless `--data <folder>` or the `OCTAPU_DATA` environment variable names another. It never reads the installed app's settings, so an installed copy can't move it elsewhere.

### The installed app

The same dashboard also runs as a program, so nobody needs Node or a terminal. `_Dashboard/launcher.js` is its starting point (`node _Dashboard/launcher.js [--data <folder>] [--port <n>] [--no-open]` runs it from here too):

- **Data folder:** `--data`, else `OCTAPU_DATA`, else the folder saved in the app's settings (`%APPDATA%\Octapu\config.json` on Windows, `~/.config/octapu/config.json` on Linux). The first time there's none, it shows a small page asking for one, suggesting `Documents/Octapu`.
- **Existing setups are used as they are:** a folder with an `entities.csv`, or with one organisation's folders (`_Options`, `_Tentacles` and so on), is opened without creating or changing anything in it, so the app can be pointed at a folder you already use, such as a Syncthing one. Only an empty or new folder (or one with other, unrelated things in it) gets a starter `entities.csv` naming **My Organisation**, which the usual setup form then asks about, and a **Demo** organisation (`_Dashboard/defaults/demo`, made up) to explore.
- **One at a time:** it starts on port 4173, or the next free one. Starting it while it's already running just opens another window on it.
- **The window:** it opens in app mode, a window without an address bar, in the first of Chromium, Google Chrome or Edge (on every Windows 10 and 11) that's installed (on Linux: Chromium, Chrome, Brave, then Edge), or else in the default browser.
- **Stopping:** **Quit Octapu** at the bottom of the menu, after asking, or closing the console window that shows its messages.
- **About** (in the menu): the version, the data folder, and **What's new**: the release notes in `_Dashboard/CHANGELOG.md` (`GET /api/release-notes`), one folding section per `## version`, newest first, with the running version's open and marked. In the installed app it can switch to another folder: the app saves it and starts again on it, with the same rules for existing setups. Nothing is copied or deleted.

### Building the program

`node _Dashboard/dev/build.js` builds it for the computer it runs on, into `_Dashboard/dist` (ignored by git), with Node and free tools only. It needs **Node 20.12 or later** (24 recommended), because the program is made from the Node that runs the build; running the dashboard itself still works on Node 18. Ubuntu's and Linux Mint's own Node is too old (18 or 12), so on Linux download the "Standalone Binary" of the current LTS from nodejs.org, unpack it anywhere (no sudo), and run the build with its `bin/node`. The build checks and says so.

- **The program** is Node's own, with `_Dashboard/sea-main.js` built in (Node's single executable applications, injected by `postject`, which `npx` fetches at build time and which never ships). The app's files sit beside it in `app/`, which `sea-main.js` loads them from.
- **The icon** is the porthole picture, `_Dashboard/packaging/icon.png` (1024 pixels square). `node _Dashboard/dev/make-icons.js` (Windows, using its own image library) turns it into `packaging/windows/octapu.ico`, the square `packaging/linux/octapu.png`, the browser tab and app window icon `public/favicon.ico`, and `public/img/app-icon-192.png`, `-512.png` and `-1024.png` for the web app manifest; run it again after changing `icon.png`. On Windows the build gives `Octapu.exe` that icon and its own name and version with `resedit` (MIT, plain JavaScript, run by `dev/exe-details.mjs`; fetched by npm at a pinned version into a temporary folder, never shipped. It replaced `rcedit`, whose project was archived in 2026), so the program, its shortcuts and the installer all show the logo. The `.deb` puts the PNG where Linux menus look for it.
- **Windows:** `Octapu-System-<version>-windows-x64/` (`Octapu.exe` and `app/`), a `.zip` of it, and, if [Inno Setup](https://jrsoftware.org/isinfo.php) (free) is installed, an installer from `_Dashboard/packaging/windows/octapu.iss`: installed for the current user without needing an administrator, with Start-menu and optional desktop shortcuts and an uninstaller that never touches the data folder. The program isn't code-signed yet, so Windows warns about it the first time (More info, then Run anyway).
- **Linux:** `Octapu-System-<version>-linux-x64/` (`octapu` and `app/`), a `.tar.gz`, and, where `dpkg-deb` is available, a `.deb` for Ubuntu, Mint and other Debian-based systems: the program in `/opt/octapu`, an `octapu` command, and a menu entry that opens in a terminal showing its messages. Build on Linux: each system's program is made from its own Node.
- **Releases:** `_Dashboard/packaging/release.yml` is a GitHub Actions workflow that runs the tests and builds both on GitHub's Windows and Ubuntu machines when a `v*` tag is pushed, then attaches the files to that release. It does nothing here: `dev/export-clean.js` puts it in place.

### A clean copy to publish

`node _Dashboard/dev/export-clean.js <empty folder> [--check word,word]` copies only the app (`_Dashboard` without build output), this README, `.gitignore` and the release workflow (into `.github/workflows`) into an empty folder outside this one. Entity folders, `entities.csv`, `_Images`, the Help Guide copy, change logs and Syncthing files are never copied. `--check` lists every copied file that mentions any of the words, such as your name or email, so they can be reviewed first.

### Options

You can set these environment variables before running:

| Variable   | Default     | Purpose                                                                                     |
| ---------- | ----------- | ------------------------------------------------------------------------------------------- |
| `PMS_PORT` | `4173`      | Port to listen on                                                                           |
| `PMS_HOST` | `127.0.0.1` | Interface to bind. Keep the default so only this computer can view the dashboard or edit your files through it. |

The syntax depends on your shell:

- macOS / Linux: `PMS_PORT=8080 node _Dashboard/server.js`
- Windows PowerShell: `$env:PMS_PORT=8080; node _Dashboard/server.js`
- Windows cmd: `set PMS_PORT=8080 && node _Dashboard/server.js`

## Task lists

A task list is a `##` section with `**Task List**: Yes` on the line straight under its heading (with any `**Date Reviewed**:` and `**Flagged for Review**:` lines, in any order). The heading itself stays as it is, so links to it keep working, and the dashboard hides the line as it does the review lines. On tentacle pages and Ongoing projects, each task list gets its own box on the Overview, in file order, and is taken off the Scratchpad. The box's **Move to Scratchpad** button takes the line away, making it an ordinary Scratchpad block again, and a Scratchpad block's **Make task list** button adds it (`POST /api/block-task-list`). `Notes` can't be one. Statuses count in a task list wherever it is, as they do in milestones, but Milestone projects and Contacts and Events don't show task list boxes. New tentacle and Ongoing project files start with `## Tasks` marked this way.

Until 0.8.6 the `TASKLISTS` row in `_Options/Options.csv` named the task list headings instead. It's no longer read or shown on the Options page, so until it's converted those headings are plain Scratchpad blocks. Compatibility's **Core files** page lists it, and Fix issues marks every heading it named in the entity's project and tentacle files, then removes the row.

## How projects are organised

The `PROJECTS` row in `_Options/Options.csv` says where projects live. It holds a comma-separated list of folder names directly inside `Octapu-System/`, such as `"Projects,Incubator,Merch"`.

A directory can hold both kinds of project. Each file's `**Project Type:**` line decides which kind it is: `Milestone` for a full project with milestones, timeframes and dependencies, or `Ongoing` for a simpler one with a flat Tasks list. See [Ongoing projects](#ongoing-projects). A project with a missing or unknown type shows as a Milestone project and is listed on the Compatibility page.

Every directory gets its own section in the left-hand menu. Changes apply on the next page load, with no restart. A name can't contain a path, and `_Dashboard`, `_Options`, `_Tentacles`, `_Networking`, `_Catalogs` and `_Inventory` can't be used. If there's no `PROJECTS` row at all, the dashboard uses `Projects`. The dashboard never makes a project directory on its own: each is made when a project is first created in it. Write a name exactly as the folder is spelt: Windows treats `Projects` and `PROJECTS` as the same folder, but Linux, macOS and Syncthing don't.

Each project is a folder inside one of these directories. Markdown files sitting loose in the directory aren't projects. The folder's prefix gives its status until it has a record in the directory's `_Projects.csv` (below):

| Folder name                       | Status   |
| --------------------------------- | -------- |
| `+TENTACLE_Project_Title`            | Active   |
| `-TENTACLE_Project_Title`            | Inactive |
| `YYYY-MM-DD_TENTACLE_Project_Title`  | Archived |

- The date separator for archived folders can be `-`, `.` or `_`, so `2026.11.07_...` works too.
- After the prefix, the first `_` segment is the **tentacle** and the rest is the **title**. Underscores show as spaces.
- To switch a project between active and inactive, use the tag beside its title on the project page, which only changes its record. To archive one, rename its folder.
- The tentacle in a folder name is set when the project is created. Changing the tentacle in the page title afterwards doesn't rename the folder, so file sync programs aren't disturbed.

**Project records:** Each directory has a `_Projects.csv` listing every project in it, with four columns: **Tentacle** (the owning tentacle's ID), **Name**, **Status** (`ACTIVE` or `INACTIVE`) and **Directory** (the project's folder name). The Status there comes before the folder's + or -, everywhere in the dashboard.

- Opening a projects list, or any project, adds a row for each project in that directory that hasn't got one, with the status its folder shows (`INACTIVE` for a folder with no prefix). It also keeps Tentacle, Name and Directory up to date, but never changes a recorded Status, except that an archived project's is always `INACTIVE`.
- A row is matched to its folder by name, ignoring the status prefix, so renaming a folder from `+` to `-` by hand keeps its record. The project page then shows a note under the status tag, offering to change the record to match the folder. Changing a tentacle's ID, or moving a project to another tentacle, renames the row with the folder.
- Rows for folders that aren't there are kept, as a project may only be on another computer. Columns of your own are kept too. A Status that's neither word is ignored, so the folder's prefix is used.

A folder with no markdown file directly inside it, such as one holding only images, isn't treated as a project. The dashboard opens the one whose name matches the title (for example `Project Title.md`), ignoring case and treating underscores as spaces. If none matches, it opens the first `.md` alphabetically, and Compatibility lists the project so you can choose the main file.

## Using the dashboard

### Menu

The sidebar on the left appears on every page:

- **Entity:** the dropdown at the top, described under Entities and tentacles.
- **Dashboard:** two tabs, described below. **Overview** shows what matters today, and **Report** charts the figures logged with each Review. The address `?tab=report` opens the Report tab.
- **Incubator:** ideas for projects, described below.
- **Tentacles:** every tentacle in `_Options/Tentacles.csv`, coloured by level as on the tentacle page's tabs. One with tentacles under it has a caret at the end of its row that shows or hides them. They start hidden, and are shown while one of them is the open page. Each browser remembers which are shown.
- **Time Management:** `Review` and `Plan` are described below. `Review` and `Plan` each turn green in the menu once the number of days set by `ROUNDUP` in `_Options/Options.csv` has passed since the last entry, or if there's never been one. On the day it's due it says "Due today", and after that it says how overdue it is, such as "Due 2 days ago". For the two days before that it turns yellow and counts down, such as "Due in 2 days".
- **One section per project directory** (`Projects`, for example), in the order `PROJECTS` lists them: `All projects` opens that directory's list, followed by a link to each of its projects with a `+` folder.
- **Archive Index:** after the last project directory, only with `ARCHIVEMODE` set to `HEADERS` while `SHOWARCHIVED` is on. It lists `_Archive.md`, described under Archiving a project.
- **Catalogs:** **All catalogs**, then each catalog by name, described below.
- **Finances & Inventory:** **Financial Overview**, then **Transactions**, **Products**, **Materials**, **Suppliers**, **Recipes**, **Director accounts** and **Revenue shares**, described below.
- **Contacts** and **Events:** described under Networking below.
- **Compatibility:** `Tentacles`, `Projects`, `Events`, `Core files` and `Inventory`, described below. Each shows an orange count of the boxes its page lists, and none when it has nothing to fix. Working these out checks every project on each page load, which is quick for a few hundred files.
- **Options:** tabs for general settings (`_Options/Options.csv`), task management (the statuses), leaders, colours, the review agenda and entities, described below, and the Task Archive to read.
- **Help Guide:** a step by step guide to the dashboard, from `_Help_Guide.md` in the main folder, with a numbered contents list under its title linking to each `##` heading. A link written as `[text](#heading-name)` goes to a heading on the same page, and stays in the same tab. Select a screenshot to see it full size in a popup, and select it again, or press Escape, to close it. Edit that file and refresh to change it. Until it's marked as read, the menu link has a green outline. The **Mark as read** checkbox below the guide is the `- [ ] Mark as read` line at the bottom of the file, which ticking it changes. If the line is missing, ticking the box adds it.

Both sidebars can be resized by dragging their inner edge (or focusing it and using the arrow keys), and double-clicking the edge resets it. The menu goes from 160 to 400 pixels and the Todos from 260 to 600, and both shrink with a small window. The round button on each edge collapses that sidebar to a thin rail. The menu's rail keeps the logo, shrunk, at the bottom. The Todos rail keeps a checklist icon (`img/list-check.svg`) and the count at the top, then each listed todo's status icon in the list's order (`todo-rail-item`, `status.iconOf`), ringed in its highlight or recurring colour and linking to the task, scrolling if there are more than fit. Widths and collapsed sidebars are remembered in the browser (`pms.layout`). Below 1100 pixels wide the sidebars stack above and below the page, and each button becomes a bar that hides or shows its sidebar. Names in the menu stay on one line, ending in an ellipsis if they don't fit, with the whole name as a tooltip, so a long name never widens a sidebar or scrolls it sideways.

The page between the sidebars is 920 pixels wide on a 1080p screen and grows with the space on larger ones (the space less 440 pixels, up to 2000), so a 1440p or 4K screen isn't left mostly empty. Text and controls stay the same size, and paragraphs and lists of notes stop at 120 characters wide so they stay easy to read.

**Back to top:** on every page, a round arrow button appears at the bottom right of the page column (left of the Todos sidebar) once the page is scrolled down 200px, and scrolls back to the top.

Pages with view tabs (Overview, Scratchpad, Raw and so on) keep them in a bar at the top of the window as the page scrolls, with the page's other buttons, such as a project's back link, Project type and Archive. The title sits below the bar, so a long one has the whole width.

### Overview tab

- **Tiles:** **Scheduled Projects**, the number of projects in a timeframe today, comes first. Then **Open projects** and **Inactive projects**, the number of active and inactive projects across every project directory, how many days until the next Review and Plan are due, and the number of overdue tasks. Review and Plan use the `ROUNDUP` number of days from `_Options/Options.csv`.
- **Timeline:** a Gantt chart that scrolls sideways, with one bar per timeframe in each project's `Active Timeframe`, accurate to the month. Each bar is graded through the project's milestones from left to right, using the same colours as the milestone progress bar. A project with no milestones is `N/A` in the key. Tick boxes above the chart show or hide **Active** and **Inactive** projects and the **Deadlines**, **Bookings** and **Releases** lines, and are remembered in the browser. The **Group by** dropdown (**None**, **Parent**, **Child** or **Grandchild**, remembered as `pms.timeline.groupBy`; an earlier tick box's `pms.timeline.grouped` is read as Parent) puts a heading above each tentacle's projects at that level, coloured like the tentacle's level in the menu. A project is grouped by its page title's tentacle's ancestor at that level (the tentacle itself at level 0, 1 or 2 counting from the top), or by its own tentacle if that sits higher. An `_Archive.md` entry uses the ID its title starts with. Groups follow the menu's tentacle order (`/api/timeline` sends `groups`, the tentacle tree), then **Other** for projects whose tentacle isn't in `_Options/Tentacles.csv`. Within a group the usual order holds, and a heading is hidden while none of its projects are. A tentacle page's Timeline has no grouping box. While `SHOWARCHIVED` is on, archived projects are charted too, in the complete colour, `green`, with an **Archive** box to hide them. An event's Application Deadline is a cyan line while it's Proposed. Its Event Date is a purple line once it's Booked, and grey while Proposed or Applied. A Declined event has no lines. An event of several days has a line at each end, with a paler band between. Each catalog record with a readable `Release date` is a line in the `complete` colour. Pointing at a bar, an event's line or a release shows a card styled like the Finances chart's tooltips, which stays while the pointer moves onto it: a bar's shows the project, its dates and progress and what it depends on, with a link to the project; an event's shows what kind of line it is and its dates, with **Open event** to its entry on the Events page; a release's shows the record's `Image` (an `[[IMAGE#...]]` value), `Title`, date and catalog, with **Open in the catalog**, which opens the catalog with that record outlined (`catalog.html?file=...&id=...`). Selecting a project's bar opens the same **Change this timeframe** form as the pencil beside it on the project page, and saving it redraws the Timeline; an archived project's bar still opens the project, and the project's name at the left always does. Timeframes that aren't written as `YYYY-MM-DD` are listed above the chart. **3 months**, **6 months** and **12 months** set how many months fit across the chart, and the choice is remembered in the browser. It opens at 6, with last month at the left. A row only shows while one of its timeframes is within two months of the months on screen, so scrolling sideways shows and hides rows and the chart only grows as tall as the stretch of time being looked at. If nothing is near, a line above the chart says so. Arrows are only drawn between rows on screen. A project with more than one timeframe always has an arrow from each of its bars to the next, in date order, whatever it depends on (a short straight one when they touch). A chart taller than 12 rows scrolls up and down, with the year and month headings staying in view. The bar under the chart (`gantt-resizer`) drags that height up or down (at least 150px; Up and Down move it a row when it has focus) and double-clicking it resets it to 12 rows. The height is remembered in the browser (`pms.timeline.height`, and `pms.timeline.height.tentacle` for tentacle pages), and generated reports leave the bar out.
- **Current plan** shows the newest entry in `_Time_Management/Plan.md`, with tentacle headings in `tentacle` and project names in `project`. Once it's `ROUNDUP` days old or more, a box outlined in `caution` at the top says when it was made and links to the Plan page, and the old plan stays below it. **Priorities this month** sits beside it, and **Due in the next 7 days** and **Overdue tasks** share the row below, as those pairs are usually of a similar length.
- **Due in the next 7 days** and **Overdue tasks** list open tasks with a `DEADLINE` or `SCHEDULED` date, from every non-archived project and every tentacle, soonest first. If a task has both, the deadline counts. Finished, archived and cancelled tasks are left out, and today counts as due, not overdue. Its status can be changed right there.
- **Priorities this month** lists Milestone projects with a timeframe that includes today, and their progress. When `Leaders.csv` has more than one leader, the list is grouped under a heading per leader (their name, with how many projects), A to Z, with each group's projects in the usual order. Only leaders with a project in the list get a heading. A Leader tag that isn't in `Leaders.csv` gets its own heading, named by the tag, and projects with no leader come last under **No leader**. With one leader, the list isn't grouped.

### Review

Every list on the page has the same rows as the Todos sidebar: the same spacing and dividing lines. A row that does something when clicked lights up under the pointer, and clicking anywhere on it (other than its own controls, such as a status, menu or tick box) opens its page in the **review overlay**. Ctrl or Shift-clicking its name opens the page in a new tab instead. The overlay shows the page, where it can still be edited, with **Close**, and **Mark as reviewed and close** when there's something to mark. Closing it redraws the boxes. The Done lists aren't clickable, so they have the dividers but no highlight.

**Waiting tasks**, a yellow box at the top, lists every task with a `WAITING` type status, from the same files as the Todos sidebar, with its status control and menu. Changing a status there redraws the boxes. A row opens the task's page at its line, with only **Close**, as a task is moved on by its status rather than reviewed.

**Flagged sections**, the next yellow box, lists every milestone, Scratchpad block, event, contact or idea flagged for review. A row opens its page at that section, and **Mark as reviewed and close** sets the section's own `Date Reviewed` and removes its flag (`POST /api/section-reviewed`).

**Projects to review** and **Tentacles to review** list every non-archived project and every tentacle with no `Date Reviewed`, or with `**Flagged for Review**: Yes`. The flag is cyan on a project and purple on a tentacle, matching these boxes. The flag button in the Reviewed box on a project or tentacle Overview adds that line under Date Reviewed, or takes it away. A row opens that page in the overlay. **Mark as reviewed and close** sets `Date Reviewed` to today and removes any Flagged for Review line, and **Close** leaves it on the list. This is the only way to set the date in the dashboard, and project and tentacle pages show it read-only. Beside Review in the menu, a green circle counts the items in **Done since the last review**, below, and the next numbers count these lists: cyan for projects, purple for tentacles and yellow for waiting tasks, shown only while there are any.

Lists every `DONE` type item in non-archived projects, Ongoing ones included, in tentacles, and under a Contacts contact or an Events entry, that was closed since the last review, with one box per status. Items in the latest Plan's focus are outlined as in the Todos sidebar: `tentacle` when the item or its milestone is named, `project` for the rest of a project or tentacle in it. Reviews are logged in `_Time_Management/Review.md`, newest first, under a `## YYYY-MM-DD` heading, and the latest heading sets the date of the last review.

- **Add to wins** adds that box's items to the wins text as bullet points, and removes the box.
- **Submit** first moves every task already in an `ARCHIVED` type status (in the same files, and only inside an entry on Contacts and Events) out of its file and into `_Task_Archive.md` in the entity's folder, each with everything indented under it, such as its dates and subtasks. The file has a `# Task Archive` title, then a section per review, newest first: `## Date archived: YYYY-MM-DD`, `### Tasks`, then `#### <tentacle>` (or Contacts or Events) with its own files' tasks, and `##### <project>` for each of its projects. Each file's tasks are listed under `**File:** <name>`, and `**Block:** <the heading they were under, as written>`. Nothing in the dashboard reads the file except the Options page's **Task Archive** tab, which shows it read-only. A milestone the tasks leave gets a comment where they were, `<!-- 3 tasks in the Task Archive -->` (one per milestone, added to by later reviews), which the milestone progress bar, the overall progress and the Timeline count as that many finished tasks, so the milestone stays complete. A line that's only an HTML comment is never shown on a page. Then it logs the wins under today's date and moves every `DONE` type item in all of those to the first `ARCHIVED` status, including any closed before the last review. The text can't be empty. It also adds a report to `_Tentacles/Reports.md`, described under **Report tab**. If any file can't be written, the ones already changed are put back.

#### Review agenda

Below the two boxes are cards from `_Time_Management/AgendaItems.csv`, edited on the Options page's **Agenda** tab. Its columns are `Type,Item,Checked`, and spaces around a value are ignored.

- **`text`** items are listed together, in file order, on an **Additional Agenda Items** card, rendered as markdown so links work.
- **`rule`** items each get a card, in file order:
  - `[[REVIEW|Dashboard]]` links to the Dashboard's Overview ("Review Dashboard"). It's checked before tentacle IDs, ignoring case, so a tentacle with the ID `DASHBOARD` can't be reviewed on its own.
  - `[[REVIEW|ID]]` lists one tentacle ("Review Tentacle: <name>").
  - `[[REVIEW|ID#Title]]` lists one non-archived project, matched as a Project Dependency is: the tentacle ID and title, ignoring case and spacing ("Review Project: <title>").
  - `[[REVIEW_ALL|Group]]` lists a group ("Review All …"). Groups are `TopTentacles` (top-level tentacles, also read from the old name `Entities`), `Tentacles` (every tentacle with a parent) or `Tentacles#ID` (every tentacle under that one, at any depth), `Active`, `Inactive`, `Scheduled` (planned projects with an Active Timeframe running today), `Deadlines` (Proposed events with an Application Deadline from today on), `Bookings` (booked events not yet over), `Incubator` (ideas with no Archived or Promoted date, linking to the Incubator), `Catalogs` (each catalog with its record count, linking to its table), or a `PROJECTS` directory name (every non-archived project in it). Group names ignore case, and win over a directory of the same name, so a `PROJECTS` directory can't be called one.
  - A rule that can't be read, or names something that doesn't exist, still gets its card, saying what's wrong.
- Projects and tentacles on a card open the same overlay as the boxes above. Each shows its `Date Reviewed`, and is dimmed when that's on or after the last review's date.
- **Deadlines** and **Bookings** rows open the event in the overlay, and **Mark as reviewed and close** sets the event's own `**Date Reviewed**` in `Events.md` (the same line its flag button uses). They show that date, and are dimmed in the same way.
- **Catalogs** rows open the catalog's table in the overlay with only **Close**, as a catalog has nowhere to keep a review date.
- **Incubator** and **Review Dashboard** rows go straight to that page.
- **Additional Agenda Items** tick or untick wherever the row is clicked.
- A card's number counts its reviewed projects, tentacles and events out of its total, or else how many links it has.
- **`Checked`** is `true` or `false`, and a new row starts `false`. The tick box on each card and each text item sets it, and submitting the review sets every row back to `false`. The Agenda tab doesn't show it, and its edits leave it as it is. Saving checks the row is still the one shown, by its place and item, so a file edited elsewhere isn't overwritten.

Both Review and Plan have a **History** tab, showing their log file as one card per date.

### Plan

Offers everything that hasn't been assigned yet, with one box for each source: anything in an `UNASSIGNED` type status, and any unticked checkbox with no status. The boxes cover milestone items in active projects, then every task and status-tagged line in each tentacle, then tasks under a Contacts contact or an Events entry. Each item shows its milestone, heading, contact or event beside it. Every box, in this list and in **Focus**, has an arrow to collapse it, remembered in your browser.

- Each box shows, in small text beside its title, the file its items are from, relative to the entity's folder (`path` from `editableFile`, e.g. `Projects/+TIDE_Deep_Water_LP/Lyrics.md`).
- A project with a timeframe that includes today is highlighted and tagged **Suggested**. The colour is `project` in Options > Colours.
- An item is highlighted if it's the only incomplete item left in its milestone, in the colour `caution`. Waiting items count as incomplete, as they do on the milestone progress bars. Cancelled items don't.
- **Subtasks** are indented under their parent, with a line down their left, in both lists. A subtask whose parent isn't in the same list (for example, because the parent is already assigned) says "Subtask of <parent>" beside its milestone. The server sends each row's `depth` and `parentLine` (`rowParents` in `document-edits.js`).
- Click an item to move it to the **Focus** list below, where its status and priority can be set as on a project page. Clicking a task also moves every subtask under it that's still to be assigned, and **Remove** on a task takes its subtasks out too. A subtask can still be added or removed on its own. Focus boxes list their items in file order, so subtasks stay under their parents. The items you pick are remembered in your browser until you submit them.
- Every item on this page with an `ASSIGNED` type status is in the **Focus** list automatically, after anything you've picked. It has no Remove button, and leaves the list when its status changes.
- **Submit focus** logs the list in `_Time_Management/Plan.md`, newest first, under today's date, as an outline of tentacle (by `Name` from `_Options/Tentacles.csv`), then project, then items, with no status tags. A subtask is indented one more step under its parent. Tentacles are listed under their top-level tentacle, and Contacts and Events under `Networking`.

### Report tab

Each Review adds a report to `_Tentacles/Reports.md`, newest first, under a `## YYYY-MM-DD` heading. A second review on the same day replaces that day's report. The figures are measured just before the review archives anything. The review period runs from the last review to today, or covers the last `ROUNDUP` days for a first review.

```
## 2026-11-10
- Tasks completed: 9
- Assigned tasks: 3
- Waiting tasks: 0
- Unassigned tasks: 0
- Overdue tasks: 1
- Active projects: 2
- Stalled projects: 1
- Scheduled projects: 1
- Plan focuses: 3
- Plan focuses done: 0
- Wins logged: 3
```

- **Tasks completed:** the `DONE` type items the Review page lists, closed since the last review.
- **Assigned, Waiting and Unassigned tasks:** rows with a status of that type, in non-archived projects, tentacles, that aren't cancelled or ticked. Checkboxes with no status aren't counted, so a to-do list in a note doesn't swell the numbers until its items are given a status.
- **Overdue tasks:** open tasks whose `DEADLINE`, or else `SCHEDULED` date, is before today, as on the Overview.
- **Active projects:** non-archived projects whose folder starts with `+`.
- **Stalled projects:** active projects with nothing finished in the period.
- **Scheduled projects:** Milestone projects of any status, as on the Timeline, with an Active Timeframe that overlaps the period.
- **Plan focuses** and **Plan focuses done:** the items in the latest Plan, and how many are done: a task with that text finished, or a milestone of that name with nothing left in it. Both are `-` when no Plan was made since the last review.
- **Wins logged:** the lines in the wins text submitted with the review.

The file can be edited by hand. Lines it doesn't recognise are skipped, and a figure written as `-` is left out of the charts. The file is never flagged on Compatibility.

The **Report** tab draws the file:

- **Tiles:** the latest figures and how each moved since the review before. The arrow shows the direction, and green or pink shows whether that's good.
  - **Tasks completed**, **Stalled projects** and **Overdue tasks** as logged.
  - **Reviews to clear open tasks:** the open tasks divided by the average completed over the last four reviews (rounded up), then divided by the latest Plan follow-through as a fraction (rounded up again), as only that share of a plan gets done: 1 review at 20% is 5. Without a plan that period it's the first figure alone; at 0% it shows a dash.
  - **Plan follow-through:** how many of the latest Plan's focuses are done, such as `3 of 4`.
  - **Review streak:** reviews in a row, each within `ROUNDUP` days of the one before.
- **Task flow:** across the full width, a column per review with the tasks completed in that period at the bottom, and the assigned, waiting and unassigned tasks still open at the review stacked above them. A line shows how many are overdue.
- **Plan follow-through:** the share of the Plan's focuses done, as a column per review.
- **Wins logged:** a column per review.
- **Every report:** a table of every figure, newest first, including Active and Scheduled projects, which have no chart of their own.

Point at or tab to a chart to show a line across it at that review, with every value it shows. The charts take their colours from the theme, matching what each colour means elsewhere: `complete` for done, `pending` for assigned, `caution` for waiting, grey for unassigned and `alert` for overdue.

**Generate report** saves a single HTML file, named with today's date, holding the Overview and Report tabs as they look at that moment. The table of every report stays on the tab and isn't included. The styles and icons are inside it, so it opens in any browser with the dashboard closed, and can be emailed or kept. Links, menus, hover readouts, the add, drag and collapse buttons, and the Timeline's tick boxes and zoom buttons are left out, as they only work inside the dashboard. The Timeline in the file shows every row, not only those near the months on screen. Printing it, including to PDF, uses dark text on white, from the `print-` colours in `_Options/Colours.csv`, and shows the whole Timeline.

### Archiving a project

The **Archive** button at the top of a project page asks first, then sets the project's `**Date Closed**:` to today. A project with any Date Closed counts as archived, whatever its folder is called. It's hidden from the Dashboard, the menu, the projects list, the Todos sidebar, Review and the Timeline's Active and Inactive rows, even when `SHOWARCHIVED` is on. What else happens depends on `ARCHIVEMODE` in `_Options/Options.csv`:

- **`HEADERS`** (the default) copies the project's header into the entity's `_Archive.md`, and leaves its folder alone. This is for a folder you'll move off this computer, to a NAS say, while Syncthing shares the record:

  ```
  ## INK Inkwell Rebrand
  **Date Created**: 2024-09-20
  **Date Closed**: 2025-03-07
  **Active Timeframe**: 2024-10-01 to 2025-02-28
  **Project Dependency**:
  **Leader** : #Quacken
  ```

  The Timeline's Archive rows come from this file, and folders whose names start with a date are ignored. The projects list has no Archived filter. Instead, while `SHOWARCHIVED` is on, **Archive Index** in the menu lists the file, newest first. Its plus button adds an entry by hand, asking for the tentacle and title, then optionally Date Created, Date Closed, a timeframe, its Project Dependencies (the same picker as a project's, with milestones) and a tentacle. The minus button on an entry removes it from the file after asking. Double-click an entry's name or one of its fields to change it, as written in the file (dates as `YYYY-MM-DD`, which the calendar button beside Date Created and Date Closed fills in). A field the entry hasn't got is added in **Raw**, which shows and edits the whole file, as on a project page. There's a **Changelog** tab too.

  An entry's title is written like a project's name, so a project, or another entry, can depend on it. Its Project Dependency list includes the archive's entries, marked (archived), and the Timeline draws arrows to and from them.
- **`FULL`** also renames the folder to start with today's date, such as `2026-11-17_TIDE_Deep_Water_LP`, and writes nothing to `_Archive.md`. The Timeline's Archive rows come from those folders and any project with a Date Closed, and while `SHOWARCHIVED` is on the projects list's **Archived** filter lists those folders.

### Incubator

Ideas for projects, kept in the entity's `_Incubator.md`, one card each. The plus button asks for a title, a tentacle, its Project Dependencies (the same picker as a project's, with milestones) and notes, and adds the idea at the end of the file, creating it if needed:

```
## SHOP Merch Line
**Project Dependency**:

T-shirts first, then hoodies.
```

- **Promote to Project** asks for an Active Timeframe and a leader from `_Options/Leaders.csv`, and for a directory if `PROJECTS` names more than one. It creates a Milestone project as **New project** does, with the timeframe, dependency and notes filled in, then opens it. The idea gains `**Promoted**: <date>`.
- **Archive Idea** asks first, then adds `**Archived**: <date>`.

Either date hides the idea, which stays in the file. Notes can't hold `#` headings, which would start a new idea.

Double-click an idea's name to edit its heading (tentacle ID and title), its Project Dependency to edit that value, or its notes to edit everything below the heading, as on a Scratchpad block. A dependency naming a project, or an archived entry in HEADERS mode, is a link. An idea with no `**Project Dependency**` line can only be given one in Raw. **Raw** shows and edits the whole file, including promoted and archived ideas, and **Changelog** has its earlier versions, as on the Archive Index.

### Compatibility

**Tentacles**, **Projects** and **Events** list everything whose markdown doesn't yet fit the dashboard, and why, including status tags outside a task list or milestone. **Fix all issues**, above the boxes on each page, runs every box's Fix issues one after another with its dropdowns as they are, fixing events and archive entries from the bottom of their file up, as each is found by its line, then says how many were fixed. **Core files** lists files and folders the dashboard relies on that have been renamed. It also lists an old `TASKLISTS` row in Options.csv (see Task lists). An entity's `_Entities` folder is now `_Tentacles`, and its `_Labels` folder, the settings behind the Options page, is now `_Options`. An entity's `_Networking/Leads.md` is now `Contacts.md`, as the Leads page is now **Contacts**, and `_Options/Owners.csv` is now `Tentacles.csv`. Old names aren't read, so until it's renamed that folder or file counts as missing (an old `_Labels` means no Options, an old `Leads.md` an empty Contacts page). Start-up and first-time setup don't make the new name beside an old one while it's waiting, so Fix issues can still rename it (refused, with a message, if another program has it open). A renamed file's change logs are renamed to match, and `Leads.md` has the word Leads in its `#` title changed to Contacts. If both names exist it's shown in pink, to sort out by hand. `[[Leads#Name]]` links no longer open Contacts. An `entities.csv` left in `_Dashboard` isn't read either: start-up prints a warning until it's moved to the main folder. Only a field's label is needed, not a value. Links open the page so it can be fixed. The lists are worked out fresh each time.

Each issue is coloured by what can be done about it:

- **Accent colour:** a missing field, heading or tentacle file. These can be fixed automatically, and the box has a **Fix issues** button.
- **Error colour:** anything else in the file that needs changing by hand, such as a value that isn't recognised.
- **Orange** (`pending` in Options > Colours): a file that isn't where it's expected to be.

**Fix issues** only adds what's missing to the file being checked, and leaves everything else in it alone. Fields are added with no value, after the last field at the top of the file, and headings go at the end. A missing tentacle file is created like a new one, with today's date. A missing `**Project Type:**` is written as the type of the project the file is in, which is `Milestone` for a project with none. A missing, empty or unknown `**Leader**` gets a **Leader** dropdown in the box. With one person in `_Options/Leaders.csv` they're filled in automatically. With more, choose someone or leave it for now, and a missing field is added blank.

A project with no file named after its title gets a **Main file** dropdown, set to the file it's using for now. Fix issues renames the chosen file to `Title.md` (with its change logs, so its history follows it) and then fixes that file. It won't rename a file over one that already exists.

A tentacle needs a `#` title, `**Date Created**:` and `**Date Reviewed**:`. It needn't have a task list. It's also listed if its parent isn't in `_Options/Tentacles.csv`, if it has no markdown file, or if its file isn't named after its `Name`.

**Projects** covers every directory in `PROJECTS`, and also lists a directory named there that doesn't exist or can't be used. Every project needs a `**Project Type:**` of `Milestone` or `Ongoing`. Ongoing projects aren't asked for `**Project Dependency**:`, `**Active Timeframe**:`, `## Milestones` or `## Notes`, and needn't have a task list.

A project needs a folder and page title starting with an `id` from `_Options/Tentacles.csv`, a `**Leader**` whose value is a `Tag` from `_Options/Leaders.csv`, the fields `**Date Created**:`, `**Date Reviewed**:`, `**Date Closed**:`, `**Project Dependency**:` and `**Active Timeframe**:`, and `## Milestones` and `## Notes` sections. The colon can sit inside or outside the bold, and `**Created:**` counts as Date Created.

A leader field still called `**Owner**`, from before tentacles, is listed as **Owner should be Leader**. Fix issues renames the label and keeps the value. Entries in `_Archive.md` with an `**Owner**` field are listed in their own boxes on this page, linking to the Archive Index, and are fixed the same way.

Every markdown file directly inside a project or tentacle folder is checked, each in its own box with its name shown. A file beyond the main one is held to the same rules if it uses any of the dashboard's fields, a `## Milestones` section or a task list. Otherwise a project's extra file is left alone, as notes and other documents belong in a project folder too, while a tentacle's is flagged in orange as **Unknown markdown**. So is any markdown loose in a directory named in `PROJECTS` or in `_Tentacles/`, apart from `_Tentacles/Reports.md`. Other folders inside project and tentacle folders aren't looked at or listed, as the dashboard sits on top of working folders: a project can keep things like code libraries and their documentation, and a tentacle's folder can hold folders that aren't tentacles.

### Catalogs

Each catalog is a CSV file in the `_Catalogs` folder, named after its tag and name with underscores for spaces, such as `_Catalogs/INK_Inkwell_Records.csv`. Other files in the folder are ignored.

- **All catalogs** lists every catalog with its tag and how many records it holds. The plus button asks for a name and a tag of 2 or 3 letters, suggested from the name's initials, then creates the file and opens it. A tag can only be used by one catalog, and a name can't contain `\ / : * ? " < > |` or `_`.
- **A catalog** is a table of its records. A new catalog has the columns **Catalog #**, **Image**, **Tentacle**, **Title**, **Medium** and **Release date**, and any column added to the file by hand appears too.
  - Double-click a value to change it. Enter saves and Escape cancels.
  - **Image** (a column named Image) is a picker, not a text box: a menu of the pictures in the entity's `_Images` (`listImages` in lib/store.js, sent as `images` by `/api/catalog`), with **No image** first, then its folders and pictures by name. Pointing at or selecting a folder opens its own panel beside it, and so on for folders inside it; folders with no pictures are left out. Choosing one saves `[[IMAGE#folder/name.png]]`. Escape closes the menu without closing the editor.
  - **Owner** or **Tentacle** is a dropdown of the entity's tentacles in menu order (`ID · Name`, indented by level), saved as the tentacle's ID and shown as its ID and name in the tentacle colour, linking to its page. A value that names a tentacle by its name, as older catalogs did, shows and is chosen the same way; any other value stays in the list so editing doesn't lose it.
  - The plus button opens a blank record at the bottom of the table, with the next catalog number filled in: the tag and one more than the highest number so far, such as `INK005`. Tab moves between the fields, which are the same pickers, dropdowns and calendars as editing a cell. Return saves it and opens another, until Escape stops. A record with nothing typed is removed without saving.
  - The minus button at the end of a row deletes the record after asking.
  - A catalog number can't be used twice in one catalog.
  - Values show as inline markdown, so `[[IMAGE#covers/shallows.svg]]` shows that picture from the entity's `_Images` and links work.
  - A column with "date" in its name, such as **Release date**, is shown and typed in your `DATEFORMAT`, and stored as `YYYY-MM-DD`. Its box has the calendar button.

**Date fields everywhere** share one control: a box typed in `DATEFORMAT` with a calendar button beside it, which opens the browser's calendar on the date already typed and fills the box in (`PMS.dateField` and `PMS.storedDateOf` in projects.js, the `date-field` template, handled by status.js). Forms use it through `status.dateInput`. The Archive Index's Date Created and Date Closed, edited as written in the file, have it too and are filled in as `YYYY-MM-DD` (`data-date`, `inline-input-stored-date`). Timeframes are months, so they keep their month and year lists.

### Inventory

Each entity's `_Inventory` folder holds seven CSV files, each shown as a table under **Finances & Inventory** in the menu, after its **Financial Overview** (the page titled Finances & Inventory):

| File | Columns |
|---|---|
| `Suppliers.csv` | Date Added, Supplier ID, Type (`Service`, `Material`, `Product` or blank), Name, Links (web addresses split by commas), Notes |
| `Materials.csv` | Date Added, Mat ID, Name, Supplier (a Supplier ID, offered from Material suppliers), Notes |
| `Products.csv` | Date Added, Cat ID, Supplier ID (optional, offered from Product suppliers), Tentacle, Name, Sale Price, Notes |
| `Recipes.csv` | Date Added, Recipe ID, Cat ID (the product it makes), Mat Type (`Material` or `Product`), Mat ID, Quantity |
| `Transactions.csv` | Date Added, Transaction ID, Supplier ID (optional, any supplier), Tentacle, Release (optional, a number from any catalog), Amount, Type (`Material`, `Product`, `Digital`, `Monthly`, `Annual`, `Director-<ID>`, `RevSplit-<ID>` or blank), Item, Quantity, Status (`Pending` or `Approved`), Notes |
| `Directors.csv` | Date Added, Director ID, Name, Notes |
| `RevenueShares.csv` | Date Added, Expiry Date (optional), Catalog ID (a number from any catalog), RevSplit ID, Physical Share, Digital Share (each a percentage from 0% to 100%, blank = 0%), Recipient, Notes |

- **Editing** works as on a catalog: double-click a value to change it, the plus button above the table opens a blank row with the next ID and today's date, Return saves it and opens another, Escape stops, and the minus button deletes a row after asking. A missing file is made, with its headings, when its first row is added.
- **Dates and notes:** Date Added has the calendar button every date field has. **Notes** show as inline markdown, so links work as on project pages (`[[TIDE Deep Water LP]]`, `[[Contacts#Coral Reyes]]`, `[text](url)`), on a transaction's or recipe's total row too.
- **Dropdowns:** Supplier, Supplier ID, Tentacle, Release, Cat ID, Mat Type, Type, Status and the item columns are chosen from lists. A supplier's **Type** decides where it's offered: Materials' Supplier lists only `Material` suppliers and Products' Supplier ID only `Product` ones (the column's `only` in inventory.js `TABLES`, filtered by `optionsFor`), while Transactions' Supplier ID lists them all. Any supplier is still accepted when saving, and one chosen before that isn't of that Type stays in the list, so nothing is lost. A transaction's total row shows its lines' supplier when they share one, or Mixed. Add a line copies the supplier with the date and tentacle. An item's list follows its type, so a `Material` line lists materials. A Type, its Item and a transaction's Quantity are edited together, in one cell, as each depends on the others.
- **IDs:** a Supplier ID, Mat ID or Cat ID is on one row only. A Transaction ID or Recipe ID names a transaction or recipe that can have several lines, such as a sale and its postage. A new row always gets an unused ID: the highest number with the prefix the file uses, plus one, in as many digits (`TRA0003` is followed by `TRA0004`). The plus at the end of a transaction or recipe line adds another line with the same ID, straight after that group's last line, copying its date, tentacle or product. A group's lines sit together under a dividing line, with the ID, date, tentacle and a recipe's Cat ID shown only on its first line, though every line in the file keeps its own. The plus that adds a line is on that first line only, and each line's minus deletes just that line. On **Transactions**, a transaction with more than one line (of those the search and buttons leave showing) is drawn as one **total row**: its ID, date and tentacle, the lines' total Amount (for a transaction that breaks even, its money in instead, in the pending colour, as it isn't income), a single typed line's Type, Item and Quantity (or the Type, or Mixed, when there are several), its Status (or **Part pending**), and the first note with "(+ N more)". Click the row (anywhere but its buttons) to open it: the total row stays on top, reading "Total of N lines", with each line under it; click it again to close it. Double-clicking its date or tentacle edits the first line's. Its plus opens it and adds a line; its minus deletes the whole transaction, every line, after asking. Each line's own minus still deletes just that line. **Recipes** collapse the same way: the total row shows the recipe's product with how many items it has, such as "(3 items)", and its total **Cost**. Recipes have a worked-out **Cost** column: each line's Quantity times its material's or product's cost per unit (blank without one), and on a total row the lines added up, marked `*` when any line has no cost yet.
- **Colours and links:** on every Inventory page, tentacles are written in the tentacle colour and link to their tentacle page, Supplier IDs in the pending colour, product Cat IDs in the project colour and material Mat IDs in the caution colour, each linking to its row (which opens on the right page, outlined), recipe IDs in the alert colour, transaction IDs in the accent colour, Director IDs in the complete colour and RevSplit IDs between the project and tentacle colours. A `Director-` or `RevSplit-` Type on Transactions links to that row. The menu's Suppliers, Products, Materials, Recipes and Transactions use the same colours, and project titles under Projects are in the project colour.
- **Finding rows:** every table lists the newest first: select **Date Added** to switch to oldest first and back. Materials can also be sorted by **Supplier** (by the supplier's name) and Suppliers by **Supplier ID**, A to Z and back. Name boxes on Products, Materials and Suppliers, and a Supplier box on Materials (matching the ID or the name), search the whole file as you type. Directors can be sorted by **Director ID** and searched by **Name**; Revenue shares sorted by **RevSplit ID** or **Catalog ID** and searched by **Recipient**. Transactions has buttons to show or hide **Credits**, **Debits**, **Materials**, **Products**, **Digital**, **Recurring** (Monthly and Annual lines), **Directors**, **Rev shares**, **Other** (lines with no Type), **Approved** and **Pending** lines: a hidden line leaves the rest of its transaction showing, with its ID and date. Tables show 50 IDs to a page (a transaction or recipe counts once, however many lines it has), and the count beside the title says how many match. The browser remembers each table's sort and Transactions buttons, for each entity; searches start empty. A new row opens where it will be saved: at the top of the first page when newest first.
- **Recipes:** a product has one recipe, a recipe is for one product (changing one line's Cat ID changes every line of that recipe), a material or product appears once in a recipe, and a product can't be made from a product that's made from it.
- **Signs:** an Amount is positive for money in (shown green on the Transactions page) and negative for money out (shown red), in pounds. An Amount of £0, such as a line that only moves stock, shows as blank until it's edited. A Quantity is positive for stock coming in (an order, or products made or bought in) and negative for stock going out (anything sold or used). A line with a Type needs an Item and a Quantity. Lines without one, such as postage, only count as money.
- **Releases and digital sales:** a transaction line's **Release** lists every numbered row of the entity's catalogs, and links to it. A `Digital` line is money from downloads or streams: it has no Item or Quantity, and needs a Release to count in the Overview's **Top releases**. A transaction's total row shows its lines' release when they share one, or Mixed; Add a line doesn't copy it. A number no longer in a catalog is listed on **Compatibility > Inventory**, and the rest of its line can still be edited.
- **Director accounts** (`Directors.csv`, menu **Director accounts**, IDs `D001`): money a director puts into the business or takes out. A transaction line whose Type is `Director-D001` (offered in the Type list for each director, matched in any case and saved as written there; no Item or Quantity) is that director's: a positive Amount is a deposit and a negative one a withdrawal. The page's worked-out columns, before Notes, are **Deposited**, **Withdrawn** and **Total owed** (deposited less withdrawn) from Approved lines (`directorAccounts` in inventory.js). The larger of Deposited and Withdrawn is in the caution colour, and a Total owed that isn't £0 in the pending colour. Owed above £0 is money the business still has to pay back, so it's added to the Overview's pending money out; below £0 the director owes the business, added to pending money in. Click a director's row (anywhere but its buttons; double-click still edits) to open it: every transaction with one of their lines is listed under it, newest first, with all of that transaction's lines (such as a bank fee), Pending ones included, their own lines at full strength and the rest fainter. Each Transaction ID links to it on Transactions (`directorTransactions` in inventory.js, sent as `ledgers` by `/api/inventory?table=directors`). Click it again to close it. The Overview lists every director whose Total owed isn't £0 in a **Directors** table after Tentacles. A director named by a transaction line can't be deleted or renumbered.
- **Revenue shares** (`RevenueShares.csv`, menu **Revenue shares**, IDs `RS001`): a share of one release's sales owed to someone, such as its artist. Worked-out columns, before Notes (`revenueShares` in inventory.js), from Approved lines only:
  - **Earned:** every sale of its Catalog ID dated from its Date Added to its Expiry Date (open-ended when blank), less that sale's part of its order's costs, times the share: **Physical Share** for a sale on a `Product` line (money in, stock going out, for its Release or a product Item that's the catalog number, as on Top releases), **Digital Share** for a `Digital` line. An order is the lines with one Transaction ID; its costs are the money-out lines with no Release and no Type, such as postage and card fees, shared between its sales in proportion to their amounts. So a £10 CD sold with £2 postage and £0.50 fees, at a 50% physical share, earns £3.75.
  - **Paid:** the money out on its `RevSplit-RS001` transaction lines (no Item or Quantity), as a positive figure. **Owed** is Earned less Paid, in the pending colour when it isn't £0, and added to the Overview's pending money out (or in, when overpaid).
  - Shares are written as percentages, such as `50%` (a bare `50` is saved as `50%`). An Expiry Date before the Date Added is refused. A new share's Date Added is today, but its Expiry Date stays blank. A share named by a transaction line can't be deleted or renumbered.
  - The Overview's **Top releases** has a **Revenue shares** column: what its shares have been paid, as money out, then any still owed as "(£x pending)" in the caution colour, or a dash for a release with none.
  - The Money card says under its totals how much of the pending figures is owed to or by directors and in revenue shares.
- **Repeating payments:** a `Monthly` or `Annual` line, such as rent or a subscription, has no Item or Quantity, and needs Notes to name it. A payment's lines are those with its Tentacle and Notes (ignoring case), and the latest of them (by Date Added, then place in the file) decides: the next is due a month after it for Monthly (clamped to the month's end) or a year after it for Annual. If that latest line has another Type, the payment has stopped; so has a Monthly one more than 6 weeks after its latest line, or an Annual one more than 6 weeks after it was due (`LAPSE_DAYS`). While the next is due within 7 days, or overdue but not stopped, Transactions shows it faded at the top of the first page, with the status **Estimated** in the pending colour and the expected date (`recurringEstimates` in inventory.js, sent as `estimates` by `/api/inventory?table=transactions`). Its plus adds it as an Approved line dated today with the next Transaction ID, so the estimate goes. Estimates follow the search and the buttons, including **Recurring**, but aren't counted in the total. Payments that haven't stopped also go into the Financial Overview's projection (below).
- **What can't be changed:** a supplier, material or product another table uses can't be deleted or have its ID changed, and the message says where it's used (a supplier by materials, products or transaction lines).
- **New columns:** a Suppliers.csv without Type, a Products.csv without Supplier ID, or a Transactions.csv without Supplier ID or Release, is listed on **Compatibility > Inventory**, and Fix issues adds the column in its place, blank on every row.
- **Worked-out columns**, greyed at the end of the Materials and Products tables, come from the transactions and recipes:
  - A material's **Last order** is its most recent line with a positive Quantity (by Date Added, either status), with that order's **quantity** and **Cost per unit** (the Amount without its sign, divided by the Quantity).
  - **Stock** adds up the Approved lines' quantities. **On order** adds up the Pending lines with a positive Quantity.
  - A product's **Cost per unit** adds up each recipe line's Quantity times that material's cost per unit, or that product's own cost for a product line. If something in the recipe has no cost yet it's left out and the cost is marked `*`. A product with no recipe has no cost.
  - A product's **Profit per sale** is its **Sale Price** (any amount in pounds from £0, such as `4.50` or `£1,250`) less its cost per unit, in red when it's a loss and marked `*` with an incomplete cost, with its share of the sale price in smaller, fainter brackets, such as `£8.28 (83%)`.
  - A product's **Potential** is its sale price times its stock (none below 0), and **Available to produce** is how many its recipe could make from what's in stock now: the fewest whole batches any one recipe line allows, using a product line's own stock, and blank without a recipe.
  - On Materials, Products and the Financial Overview's Products, **Stock**, **Available to produce** and **On order** share a warning colour: none while there's stock or more on order, the caution colour when there's none in stock but some could be made, and the alert colour when there's none in stock, none to make and none on order. It's blank without a sale price or a recipe. A `Products.csv` without a Sale Price column is listed on **Compatibility > Inventory**, and Fix issues adds it after Name.
  - Materials are never taken out of stock automatically when products are made. Add a negative material line to use them up.
The Inventory pages and a catalog's list use the whole width between the sidebars, and long names wrap, so their tables fit without scrolling sideways on smaller screens.

- **Overview** (`inventory-overview.html`): **Money in**, **Money out** and **Financial health** (in minus out) from Approved lines, with Pending lines' totals under each. While anything is pending, the health also shows in brackets what it would be once it's all settled (health plus pending in, less pending out, so it includes money owed to or by directors and in revenue shares). Under them, **Financial health over time** shows the last **3**, **6** (the default) or **12 months**, chosen with the buttons beside its title as on the Timeline and remembered by the browser for each entity, up to this month. Each line starts where it stood at the beginning of those months. A faint straight **Trend** line, in priority B's colour, is the best fit through the overall line over the months shown, drawn across the whole chart as a rough forecast (select Trend in the legend to hide it). While there are dated Approved lines or a repeating payment is running, a **Projection** carries the overall line on through the six months after this one, as a thick dashed line: each month's money in and out are the same month's of last year as they were (Approved lines only, £0 for a month with none), plus 10% (`PROFIT_SHARE`) of the average monthly profit (in less out) over the six whole months before this one (`PROFIT_MONTHS`, a month with no lines counting as £0; `averageProfit`, and `growth` on each month): added to money in when it's a profit, or to money out when it's a loss, the same in every projected month. Then every Monthly or Annual payment that hasn't stopped added on each date it falls due in those months (an overdue one counting on from its due date; `recurringIn`/`recurringOut` per month, and each tentacle's line from its own payments); in less out is added to the health (hover a month to see which month of last year it's based on, the repeating payments in it, and its money in and out). Last year's month already holds any repeating payments made then, so they count again on top. Each projected month's money in and out show as outline bars. Each shown tentacle's line carries on too, in a sparser version of its own style, from its own months of last year and its own repeating payments (a deeper tentacle's count towards its line). A dashed line in the trend's colour is the **projected trend**: the best fit through the history shown and the projected months together, drawn edge to edge like the Trend, so the gap between the two shows how the projected months would change it. Select Projection in the legend to show or hide it all. It's a rough guide only. The chart draws the health so far on each date with an Approved amount: overall as a thicker solid line, and each tentacle's own lines (as its Health column, without sub-tentacles) as a thinner line: solid for a top-level tentacle, dashed for the level below and dotted for the level below that. Tentacles any deeper have no line of their own: their money is added to their ancestor's on that third level. Each line has a theme colour kept by its place in `Tentacles.csv`. Behind the lines, each month's Approved money in rises from £0 as a faded green bar and its money out falls from it as a red one, with every month from the first to the last shown, empty ones included. Select a line's name in the legend to show or hide it. At first only Overall and Trend show; tentacles and the projection start hidden. While Overall shows, the bars are the overall money in and out whichever tentacles are on; with Overall hidden, they're the shown tentacles' added up. The browser remembers which lines are shown, for each entity. Hover over the chart for every figure on a date, with that month's in and out. Lines without a date are left out of the chart. **Tentacles** lists each tentacle in menu order with its own in, out, health and pending, and its health **With sub-tentacles** added. A tentacle in a transaction but not in `Tentacles.csv` gets its own row. **Top releases** lists the three catalog releases with the most income from sales (`topReleases` in inventory.js), each with its **Digital sales** and **Physical sales** (the money, with how many in brackets) and **Total income**, from Approved lines with money in. A physical sale is a `Product` line with a negative Quantity, counted for its Release or, if that's blank, for its Item when the product's Cat ID is also a catalog number. A digital sale is a `Digital` line with a Release. Nothing else counts, and the table is hidden while Catalogs is switched off in Options. **Products** lists each product's cost per unit, how many were **Produced** (Approved lines with a positive Quantity), **Sold** (Approved lines with a negative Quantity), its **Stock** and **On order**, its **Material spend** (produced times today's cost per unit), its **Income** (Approved positive Amounts on its lines) and its **Profit** (income less material spend: green above £0, red below it and plain at exactly £0 (as are Health figures), marked `*` when the cost per unit is incomplete, and blank without a recipe).
- **Report** (`inventory-overview.html?tab=report`, the page's second tab; `?month=YYYY-MM` picks the month): one month, from `GET /api/inventory-report?month=` (`monthlyReport` in inventory.js). The **Month** dropdown offers this month (marked "so far") and the six before it (`REPORT_MONTHS`), and starts on the last whole month. The Money card gives that month's Approved **Money in**, **Money out** and **Financial health** (in less out), with pending under each and, under that, how much more or less it is than the month before, in green when that's good news (more in, less out, better health) and red when not. While the month is still going, it's compared with all of the month before. **Financial health by day** shows the overall health only (no tentacle lines), starting at £0 on the 1st so it ends on the card's health, with its Trend, with each day's money in and out as green and red bars. For this month only, the days to its end are projected as on the Overview (last year's same month plus 10% of the average monthly profit, spread evenly over the month's days, with each repeating payment on its due date), drawn dashed with outline bars; earlier months have no projection. Hover a day for its figures. **Tentacles** gives each tentacle's own in, out and health for the month; **Products sold** each product with Approved lines taking stock out that month, how many and the income from them, most sold first; **Monthly expenses** the month's Approved money out added up for each supplier (**Supplier**, **Total Out**), largest first, with lines that have no Supplier ID as **Other** at the end and the month's total (the card's Money out) highlighted underneath. **Generate report** saves the tab (without the dropdown, button and hover readouts) as one standalone HTML file, `Financial report YYYY-MM.html`, titled with the month and entity, styled and printed like the Dashboard's report (`js/report-file.js`, shared with it).
- **Compatibility > Inventory** lists a file whose headings differ from the ones above. Fix issues renames an old `Entity` column to `Tentacle`, adds a missing column (Status as `Approved`), turns an old `Direction` column into signed amounts (each `Out` amount made negative) and puts the columns in order, keeping any of your own after them. It also lists, for you to change, rows that break the rules above, and transaction lines whose sign looks wrong: a material bought, or a product added to stock, as money in, or a product sold as money out.

### Networking

Each page has three tabs. The first lists entries as cards, **Scratchpad** shows everything else in the file, edited as on a project page, and **Raw** shows and edits the whole file.

**Contacts** lists each `###` entry under `## Contacts` in `_Networking/Contacts.md`, with the fields Contact Details, Links, Events & Associations and Notes. Its **Leads** tab, between Contacts (the default, the `list` view) and Scratchpad in the same view toggle, lists the entries under `## Leads` in the same file in exactly the same way, with **New lead** and **Search leads by name** (`?view=leads`; the page's `section` is `/^(contacts|leads)$/i`, so both are listed, kept off the Scratchpad, reserved as block names and scanned for tasks). A new lead goes under `## Leads`, which is added after `## Contacts` the first time (`ensureEntrySection` in document-edits.js). A link to an entry opens the tab of its own section. Search, sort and opened cards carry across the two tabs. `**Events**` also counts as Events & Associations, and any label ending in Notes, such as `**Label Notes**`, counts as Notes and keeps its own name.

Contacts, Leads and Events share these tools:

- **Folding:** each card has the Scratchpad blocks' arrow and starts folded to its heading row (name, review date, flag and minus button), unless it's flagged for review. A card opened or closed stays that way while the page is open, through edits and reloads, but a new visit starts folded again (an in-memory set of titles in `networking.js`).
- **Search:** a box above the list narrows it by name as you type, ignoring case. Only the list is redrawn, so the box keeps its focus. It isn't kept.
- **Sort:** an **A–Z** / **Z–A** button orders the cards by name within each heading. On Events it starts on **By date** (Upcoming soonest first, Past latest first) and goes round **By date**, **A–Z** and **Z–A**. Each browser keeps the choice per entity in localStorage (`pms.contacts.sort.<entity>` or `pms.events.sort.<entity>`).
- **Pages:** 50 cards to a page across the headings, with each heading's count still its total, and the Inventory pages' pager underneath (`entry-pager`). A search, sort, filter or tab starts on the first page.
- **Links:** a link to an entry (`networking.html?page=contacts#Name`) clears a search (or, on Events, a filter) that would hide it, goes to the page it's on, and opens and outlines its card.

**Events** lists each `####` entry in `_Networking/Events.md` in two lists, whatever the file's own `##` headings: **Upcoming Events**, soonest first with undated ones last, and **Past Events**, most recent first, once the Event Date's last day has gone by. Its fields are Artist/s, Application Deadline, Event Date, Booking Status, Venue, Main Contact, Details, Payment and Tasks.

- **Event Date** and **Application Deadline** are picked from a calendar with the pencil or plus button, and written on one line as `**Event Date**: 2026-07-25`. An Event Date can have an end date too, for an event of several days: `**Event Date**: 2026-09-11 to 2026-09-13`. Clearing both dates leaves the field empty. Dates show in the `DATEFORMAT`.
- **Booking Status** is a dropdown of **Proposed**, **Applied**, **Booked** and **Declined** (`BOOKING_STATUSES` in lib/store.js), saved as soon as it changes and written on one line as `**Booking Status**: Booked`. A new event starts Proposed, and an empty value counts as Proposed. A card's border turns `cyan` once Applied, `purple` once Booked and `alert` if Declined, matching the Timeline.
- Filters at the top, **All**, **Proposed**, **Applied**, **Booked** and **Declined**, show events by their Booking Status, with a count beside each. The filter is kept in the address as `?filter=` (an old `?filter=open` is Proposed).
- **Before Booking Status**, an event had the Yes/No fields **Application Submitted** and **Booking Confirmed**. They're still read, so such an event works until it's converted (`oldBookingStatus`), but aren't shown or written. **Compatibility > Events** lists each one with what it will become, and Fix issues writes its Booking Status and removes them: not applied is Proposed; applied but not booked is Applied while the event is still to come (or has no date), or Declined once its last day has gone; booked is Booked. One with a Booking Status and the old fields as well just has them removed.

A date the dashboard can't read is shown in `pink`. **Compatibility > Events** converts dates written by hand, and lists what it can't.

A field is a line holding just that bold label, and its value is the text up to the next field. Double-click a value or an entry's name to edit it. A field the entry doesn't have yet is added the first time you fill it in. Any text before the first field has its own area at the top of the card. Other bold text, such as `**Parking**` inside Details, stays part of the value.

The plus button adds an entry, at the end of the file's last heading on the Events page, and the minus button on a card deletes it after confirming. The `---` lines around an entry stay in the file. Statuses and checkboxes work as they do on project pages. Tasks under a contact or an event appear in the Todos sidebar and on the Plan and Review pages.

A reference in double square brackets becomes a link wherever it appears in the dashboard, and the entry it points to is scrolled to and outlined. `[[Contacts#Coral Reyes]]` links to that heading in `Contacts.md`, and `[[Events#Harbour Days|the gig]]` shows "the gig" as the link's text. On a Networking page, `[[#Barnacle Bill]]` with no file name looks on that page first, and then on the other one. A name also finds a heading that adds something in brackets, so `Pearl` finds `Pearl (Photos)`. 

A reference starting with an `id` from `_Options/Tentacles.csv` links to that tentacle's page. `[[TIDE]]` opens its Overview, `[[TIDE#Tasks]]` goes to that task list on the Overview if `## Tasks` is marked as a task list, and any other heading, such as `[[INK#Label budget]]`, opens its Scratchpad at that section. If the heading isn't found, the page opens and shows a short message. IDs are case-sensitive, so `TIDE` links and `Tide` doesn't. The list of IDs is re-read each time a page loads.

A reference that is a project's name, its tentacle ID and title as used for a Project Dependency, links to that project. It's checked before tentacle IDs, and capitals and extra spaces don't matter. `[[TIDE Deep Water LP]]` opens its Overview, a milestone heading such as `[[TIDE Deep Water LP#Record]]` (or a task list on an Ongoing project) opens the Overview with that card expanded, scrolled to and outlined, and any other heading opens its Scratchpad at that block. Archived projects aren't linked.

`[[IMAGE#covers/shallows.svg]]` shows that picture from the entity's own `_Images` folder (`Inkwell/_Images/covers/shallows.svg` for Inkwell Records), kept to a size that fits the page. The Help Guide is the exception: its `[[IMAGE#Screenshots/...]]` pictures come from the main folder's `_Images`, which it shares with the logo. It can be `.png`, `.jpg`, `.gif`, `.webp` or `.svg`.

Any other reference stays as plain text.

Until it's converted, a hand-written Event Date is read day-first, as `25.07.26`, `31.10.2026`, `11-13.09.26` or `14.05.2027 - 17.05.2027`, or as `2026-07-25` or `23rd-24th July 2027`, with the last date deciding when it's past. `In the past` counts as past. On **Compatibility > Events**, Fix issues renames `**Date**` to `**Event Date**`, converts any of those forms, turns `TBD` or `TBC` into an empty date, and adds missing fields, with the tick boxes set to `No`. A date followed by more text, such as a time, or words like `In the past`, are listed for you to change.

### Options

**General** edits the values in `_Options/Options.csv`, including the `PROJECTS` directory list. `SHOWARCHIVED`, `SYNCCONFLICTS`, `MULTIUSER` and the five parts switches below are tick boxes. The dropdowns are `ARCHIVEMODE`, `HEADERS` or `FULL` (see Archiving a project); `THEME`, `DARK` (the default), `LITE`, `MONO`, `CYAN` or `NEON` (the files in `_Dashboard/defaults/themes/`; CYAN is almost all cyan on black, with soft mint, sand, periwinkle, dusty pink and lavender for the status, priority and tentacle colours, just far enough from the cyan to tell apart; NEON is #ff00c7 neon pink on black, with mint, yellow, electric blue, red-orange and indigo for the status, priority and tentacle colours, checked for at least 4.5:1 contrast and clearly different hues), or `CUSTOM` (the Colours tab); and `CORNERS`, `ROUND` (the default) or `SQUARE`, which takes the rounding off every box, button and label but leaves circles round. They're always listed, even if the file doesn't have them yet.

#### Hiding parts of the dashboard

Five switches, all `TRUE` by default (`SWITCH_OPTIONS` in lib/store.js, read together by `readFeatures()` and sent to pages as `PMS_FEATURES`), hide whole parts of the dashboard for an entity that doesn't use them. They only change what's shown: no markdown or CSV is changed, and switching one back on brings everything back.

| Switch | Hides |
|---|---|
| `CONTACTS` | the Contacts page and menu link, and contacts' tasks in the Todos, Dashboard, Plan and Review |
| `EVENTS` | the Events page and menu link, events' tasks, the Timeline's Deadlines and Bookings lines and tick boxes, the agenda's Deadlines and Bookings cards, and Compatibility > Events |
| `CATALOGS` | the Catalogs pages and menu group, the Timeline's Releases, and the agenda's Catalogs card |
| `FINANCEINVENTORY` | the Finances & Inventory pages and menu group, and Compatibility > Inventory |
| `TIMEMANAGEMENT` | the Review and Plan pages and their menu group with its counts, the Dashboard's Next review, Next plan and Current plan, and the Options page's Agenda tab |

A hidden page redirects to the Dashboard (`serveStatic`: `networking.html?page=contacts` or `events`, `catalogs.html`, `catalog.html`, `inventory.html`, `inventory-overview.html`, `weekly-review.html`, `weekly-plan.html`). `networkingFiles()` leaves out a hidden Contacts.md or Events.md, so its tasks are neither listed nor archived by a review until it's shown again. `/api/timeline` sends no events or releases while theirs is off, and the agenda's rules for a hidden part stay in `AgendaItems.csv` but give no card.

#### Working as a team

Octapu doesn't copy files between computers. Keep the folder in sync with Syncthing, and run the dashboard on each computer.

- **`SYNCCONFLICTS`**: when Syncthing keeps two versions of a file, it names the other one like `Plan.sync-conflict-20261117-101500-ABCDEF7.md`. With this on, a **Sync conflict** box at the top of the project, tentacle, Contacts or Events page shows how the two differ. **Keep current** deletes the copy. **Use this version** saves the copy over the file, then deletes the copy. Both versions go into the history first, and if they can't, nothing is changed. Conflict copies are never listed as project, tentacle or catalog files.
- **Sync page** (`sync.html`, always in the menu): lists every markdown and CSV conflict copy in the main folder and every entity's own folders, with the same two buttons, whatever `SYNCCONFLICTS` says. The menu shows the number in orange. A project folder's own sub-folders aren't looked in.
- **History**: each version of those markdown and CSV files is kept for 90 days on this computer, in `history` beside the app's `config.json` (`%APPDATA%\Octapu` or `~/.config/octapu`), never in the data folder. Versions are kept before and after every save, and a look every 10 seconds while the server runs adds changes made by other apps or Syncthing (files up to 4 MB). The newest version of a file is always kept. Restore one from **Earlier versions** in a document's **Changelog** tab, or from **File history** on the Sync page, which also has deleted files. A restore is refused if the file has changed since the list was drawn. A renamed file or folder starts a new history, with the old versions under the old name, and moving the data folder starts again.
- **Syncthing connection** (optional, per computer): the address (this computer only) and API key are entered on the Sync page and saved in `config.json`, also when running `server.js` directly. After each save Octapu asks Syncthing to scan the changed files at once (`POST /rest/db/scan`), and the menu's light shows whether it's up to date.
- **Warnings**: submitting a Review or Plan, renaming or archiving a tentacle, archiving a project and moving one to another tentacle on Compatibility first check for waiting conflicts and, when connected, whether Syncthing is behind, disconnected or failing. You can continue anyway.
- **`_Projects.csv`** rows are added in a fixed order, so computers adding the same projects write the same file. Viewing a page doesn't write it while it has a conflict copy or Syncthing is behind.
- **`MULTIUSER`**: each page asks you to log in first, by choosing your name from `_Options/Leaders.csv`. Your choice is kept in a browser cookie, and **Log out** sits at the bottom of the left menu. There are no passwords, because this identifies who made a change rather than securing anything. Every markdown change made through the dashboard is added to a log next to the file, named `<file name>-change.<computer name>.log`. The computer name is the server's hostname. There's one log per computer, so Syncthing never sees two machines writing the same log. Each log entry has the time, user and computer, then one line per changed line: `+` added, `-` removed, `~-` changed from and `~+` changed to, each with its line number. Entries older than twice `ROUNDUP` days are removed whenever the log is written. The **Changelog** tab on project, tentacle, Contacts and Events pages then also merges every computer's log for that file, newest first. Changes made in other apps aren't logged.
  - **Mentions:** below the Todos, under a line, the sidebar lists each line where the logged-in leader's `#Tag` is written, in any case. It looks in unarchived projects, tentacles, Contacts, Events, waiting Incubator ideas, catalogs and the Inventory tables, leaving out any part that's switched off. It skips `**Leader**` lines, code, links and archived tasks, and doesn't look in plans, reviews, reports or the archives. Finished and cancelled tasks are faded. The sidebar's filters don't affect it. Each one links to its line or row.

##### Recommended Syncthing setup

The system works best combined with Syncthing, especially with `ARCHIVEMODE` set to `HEADERS`. Our recommended setup keeps the whole Octapu-System folder on a NAS drive or local server, shared as the primary **Send & Receive** folder, with these ignore patterns set on the NAS only (Syncthing's **Ignore Patterns** tab, saved as `.stignore`). Syncthing never sends an ignored file, so each computer only ever receives the files the patterns allow, without needing patterns of its own. Don't add the patterns to the computers as well, and connect each computer to the NAS rather than to each other, as computers sharing directly would sync everything between them.

Sync each directory's `_Projects.csv`, every file of projects whose folder starts with `+`, but only the markdown files of those starting with `-`, to save local disk space. Syncthing only sees the folder's name, so making a project inactive in the dashboard doesn't change what's synced: rename its folder to start with `-` as well. These three lines need repeating for each project directory if `PROJECTS` names more than one:

```
!/Projects/_Projects*.csv
!/Projects/+*
!/Projects/-**.md
```

Include all the system's own files and folders, which all start with an underscore:

```
!/_*
```

Finally, ignore everything else:

```
*
```

The order matters, because Syncthing uses the first pattern that matches, so keep `*` last. The whole file:

```
!/Projects/_Projects*.csv
!/Projects/+*
!/Projects/-**.md
!/_*
*
```

Three Syncthing settings make clashes rarer and losses easier to undo. Leave **Watch for Changes** on for the folder on every device. Make sure each computer reaches the NAS directly rather than through a relay, which is much slower. Turn on **File Versioning** on the NAS, as Octapu's history doesn't cover recordings and pictures.

Once a project's header has been archived (the **Archive** button in `HEADERS` mode), rename its folder **on the NAS** from `+TENTACLE_ProjectTitle` to `YYYY-MM-DD_TENTACLE_ProjectTitle`, using the archive date. The NAS then ignores it, so the computers delete their copies and the NAS keeps the folder. Don't rename it on a computer: the NAS would receive the old folder's deletion but ignore the new name, and lose the project.

**Task Management** and **Leaders** list `_Options/Status.csv` and `_Options/Leaders.csv`. Task Management shows the statuses as a list per type, in order: **Awaiting Assignment** (`UNASSIGNED`), **Assignees** (`ASSIGNED`), **Waiting for review** (`WAITING`), **Complete** (`DONE`) and **Archived** (`ARCHIVED`). Each list's plus button adds a status of its type, and a status keeps its type, so to change one, delete it and add it to the other list. An empty list says which built-in status it falls back on. Double-click a value to change it, use the plus button to add a row, and the minus button at the end of a row to delete it after confirming. If a file doesn't exist, adding the first row creates it. Any other rows or columns in the files are kept.

- **Status names** are always uppercase, and can use letters, numbers, hyphens and underscores.
- **Next status** offers every status, including defaults for any type with no row of its own. `Automatic` leaves it blank, which moves to the first status of the next type. Renaming a status updates any `Next` pointing to it, and deleting one clears them.
- **Leader tags** can't be edited. A tag is `#` followed by the name with any punctuation removed, and it changes with the name.

**Agenda** lists `_Time_Management/AgendaItems.csv`, edited in the same way, and creates it with its first row. **Type** is `text`, `REVIEW` or `REVIEW_ALL`: a rule `[[REVIEW|INK]]` is shown as the type `REVIEW` and the item `INK`, and saved back in that form. For a rule, **Item** is a dropdown of every target the type allows: `Dashboard`, each tentacle ID and each non-archived project (`ID#Title`) for `REVIEW`, and each group, `Tentacles#ID` for each tentacle with tentacles, and each `PROJECTS` directory for `REVIEW_ALL`. A target that no longer exists stays in its row's dropdown. Changing a rule's type picks the first target of the new type, and changing it to `text` keeps the target as the text. The Checked column isn't shown.

**Entities** lists `entities.csv` in the main folder, shared by every entity, edited in the same way: double-click a Name or Directory to change it, the plus button adds a row and the minus button removes one. A Directory has the same rules as in the file. Adding an entity whose folder doesn't exist makes the folder, chooses the new entity and opens first-time setup, which makes its folders and files; a folder that exists is just added. Removing one only takes its row out of the file, leaving the folder alone, and the last row can't be removed. A Directory that isn't there yet is marked "not made yet". Every change reloads the page, as the entity dropdown lists them.

**Colours** lists every colour on the dashboard, from `_Options/Colours.csv`, with what each is used for. It's only used while `THEME` is `CUSTOM`, and the tab says so when another theme is on. The colours are named by role: `accent`, `bg`, `surface`, `surface-raised`, `border`, `text`, `text-soft`, `shadow-colour`, `on-highlight` (text and ticks on a filled highlight colour), `complete`, `caution`, `pending`, `alert`, `tentacle`, `project` and the `print-` colours. Before 0.8 the highlight colours were named `green`, `yellow`, `orange`, `pink`, `purple` and `cyan`; rows with those names are ignored, and Compatibility's **Core files** page lists the file and renames them, adding `on-highlight` with the old `border` value. A light `bg` switches form controls and scrollbars to light and darkens the logo. The list is kept short, so one colour often has several uses, and changing it changes all of them. Double-click a colour to change it. It takes a 6 character hex value, with or without the `#`, and the new colour shows straight away. Paler tints of a colour, such as the current month on the Timeline, are worked out from it. Status and priority tags use the same colours everywhere, including on highlighted items in the Todos sidebar. The `print-` colours are only used when a generated report is printed.

You can also edit the file by hand and refresh the page. The `Name` of each row is how the stylesheet finds it, so it needs to stay as it is. A row that's missing, or whose value isn't a 6 character hex value, uses the built-in colour from `public/css/style.css`. Pale page backgrounds may leave parts the browser draws itself, such as scrollbars and dropdown lists, dark, because the dashboard declares a dark colour scheme.

Status names and leader tags are written into your markdown files. Renaming or deleting one here only changes the CSV, so rows and `Leader` lines still using the old value stop matching until you change them.

### Tentacle folders

Each tentacle has a folder named after its `id` inside `_Tentacles/`, nested inside its parent's folder when it has a `Parent`. For example, `_Tentacles/INK/TIDE/The Tidepools.md`. The markdown file is named after the tentacle's `Name`; if there's no file with that exact name, the first markdown file in the folder is used. A tentacle whose `Parent` isn't in the CSV is left out.

Each top-level tentacle has one page, with a tab for itself and a tab for each tentacle under it. Each level of tabs is a row: the top-level tentacle, then those under it, then those under the open tab's tentacle at each level down. Tabs above the open one are underlined faintly. The tabs are coloured by level in the theme's purples, kept apart from the status colours: the top-level tentacle in `surface-raised` lightened towards the text colour, the level below in `tentacle`, the third level in `accent`, and anything deeper grey. The Overview's facts show **Created**, **Reviewed**, **Incomplete tasks** and **Parent**, which links to the parent's tab, or says **None (top level)**.

- **Plus tabs:** each row starts with a slot for its plus (`org-tab-slot`, empty on rows without one), so the pluses line up in one column on the left, in front of the tabs; lower rows' tabs are indented after the slot. The one in front of the top row adds a top-level tentacle; the one in front of the open tab's own row (shown even when nothing is under it yet) adds one under the open tab. Each asks for a name, an ID and which tentacle it goes **Under** (**None (top level)** or one of this page's tentacles, starting on the one the plus belongs to), then creates the folder (straight in `_Tentacles` for a top-level one) and markdown file and adds the row to `_Options/Tentacles.csv`. The new file has `Date Created` set to today, `Date Reviewed`, `## Notes` and a `## Tasks` task list, so it passes the Compatibility check. The ID is suggested from the name. It can use letters, numbers and hyphens, and can't match an existing `id`.
- **ID** is shown on the Overview's summary.
- **Rename** (in the bar at the top) changes the tentacle's name, its ID, or both (`POST /api/tentacle-rename`, lib/retag.js `renameTentacle`, text rules in `retag.js`). Everything is worked out first, and any clash (an ID in use, or a folder or file already there) refuses the whole change. It's then done in order (file edits, then renames, then `Tentacles.csv` last) and undone in reverse if any step fails, so a file open in another program can't leave it half done.
  - **A new ID:** in every markdown file of the entity (project directories at any depth, `_Tentacles`, `_Networking`, `_Time_Management`, `_Archive.md`, `_Incubator.md` and `_Task_Archive.md`, leaving out Syncthing conflict copies and hidden folders), links `[[ID]]`, `[[ID#…]]`, `[[ID|…]]` and `[[ID Title…]]`, and Project Dependency entries starting with it. `## ID …` entries in `_Archive.md` and `_Incubator.md`, and the `# ID Title` of the tentacle's projects. The agenda's `[[REVIEW|ID…]]` and `[[REVIEW_ALL|Tentacles#ID]]` rules, the `Tentacle` column of Products and Transactions, catalogs' `Owner`/`Tentacle` column, and `Parent` in `Tentacles.csv`. Folders: the tentacle's own, and every project folder whose name starts with the ID after its status prefix (`+`, `-` or an archive date), such as `+TIDE_Deep_Water_LP` → `+SURF_Deep_Water_LP`. Text that only mentions the ID, outside a link, is left alone. IDs are case-sensitive.
  - **A new name:** the main file (`Name.md`, with its change logs) and its `# Name` title, the Plan's `- Name` and `- Name:` lines in `Plan.md` (so the latest focus still highlights its tasks), and catalog values that named it by its old name.
- **Archive** (`POST /api/tentacle-archive`, `archiveTentacle`) asks first, then takes its row out of `Tentacles.csv` and moves its folder to `_Tentacles/_Archive/ID` (`ID YYYY-MM-DD` if one is already there), adding `id,Name,Parent,Date Archived` to `_Tentacles/_Archive/Archived Tentacles.csv` so it can be put back by hand. A tentacle with tentacles under it is refused. Its projects are left where they are, and Compatibility's Projects page lists each one (from its main file, not when the project is archived) with a **Tentacle** choice: **Move to** a tentacle (`moveProject`: its folder, its title's tentacle, and links `[[OLD Title…]]`, dependencies on it and the agenda's `[[REVIEW|OLD#Title]]`) or **Archive the project** (as the project page's Archive button). Inventory rows naming an archived tentacle stay valid (`readArchivedTentacleIds`), as history, though new rows can only use a current one. After archiving, the page goes to Compatibility if any projects need moving, else to the parent tentacle or the Dashboard.
- **Timeline**, on the Overview below the summary: the Dashboard's Timeline for this tab's own projects (those whose name starts with its ID) and its archive entries, without the projects of tentacles under it, and without event and release lines. Its zoom and Active, Inactive and Archive tick boxes are shared with the Dashboard's.
- **Folder button:** the folder icon at the top right of a project's or tentacle's summary opens its folder in the file browser: `explorer.exe` on Windows, `open` on a Mac, and `xdg-open` on Linux, which needs to be installed (it comes with most desktops). It opens on the computer running the dashboard server, which is yours unless `PMS_HOST` makes it reachable from another. It's cyan on a project, like the project's fact boxes, and the raised purple (`surface-raised`) on a tentacle, like the tentacle's. `POST /api/open-folder` only opens a folder the dashboard lists, never a path sent to it.
- **Overview** works like a project's, without the milestone bar. A box for each task list takes the place of the milestones. Use a box's plus button to add a task to it, or double-click a task to edit it. **Move to Scratchpad** makes it an ordinary block again.
- **Scratchpad** lists the file's other sections, and **Raw** shows the whole file. See the project page's Raw tab below.
- A tentacle with more than one markdown file has a tab for each above all three views, so any of its files can be viewed and edited as an Overview, Scratchpad or Raw. The plus button at the start of that row, in line with the tab rows' pluses, adds a new file and opens it.
- Statuses, priorities, checkboxes, Cancel and Delete all work as they do on project pages. Tentacles have no Date Closed, and Date Reviewed is added to the file the first time it is set.

Status lines in these files also appear in the Todos sidebar, outlined in the same way as a project's when the latest focus includes them.

### Projects list
- Filter the list with **All / Active / Inactive / Archived**. Each button shows how many projects it covers.
- Search by title or tentacle. The list updates as you type.
- Each project shows its milestones as a bar of coloured segments, using the same colours as its Overview tab. Hover over a segment to see which milestone it is.
- **New project** asks for the tentacle, title, leader, project type and any notes, then creates `+TENTACLEID_Title/Title.md` in the directory you're viewing, with `Date Created` set to today and every field and heading its project type needs to pass the Compatibility check. The notes go under `## Notes`. A new project starts as active.

### Ongoing projects
Projects with `**Project Type:** Ongoing` use the same folder names, status prefixes and Scratchpad and Raw tabs as any other project, with these differences:

- The Overview shows only the status tag, Leader, Created, Reviewed and Closed, followed by a box for each task list. A box's plus button adds a task to it.
- A `## Milestones` section isn't shown on the Overview or Scratchpad, only in Raw. Rename it and mark it as a task list, with its items as a flat list, to use it.
- The list page shows no milestone bar for them. A new one starts with a `## Tasks` task list and no Active Timeframe or Project Dependency.
- Their tasks appear in the Todos sidebar. They're also included in Review, both to be marked as reviewed and when finished items are archived.
- They aren't included in the Timeline or on the Plan page, and can't be chosen as a Project Dependency.

### Project page
- **Status** is the tag beside the title on the Overview. On an active or inactive project, its caret offers the other one, which changes the project's Status in its directory's `_Projects.csv`. Its folder and files aren't renamed. While the folder's `+` or `-` says otherwise, a caution-coloured note under the tag says so, with a button to change the record to match the folder. Archived projects can't be changed this way.
- **Archive**, at the top of every tab until the project is archived, archives it after asking. See Archiving a project.
- **Folder button:** opens the project's folder in the file browser, as on a tentacle page.
- **Project type** is shown at the top of every tab, and the dropdown changes it. Changing it rewrites `**Project Type:**` in the project's main file and renames its heading to match: `## Milestones` becomes `## Tasks`, marked as a task list, and the first task list becomes `## Milestones` (its marker removed) going the other way. Nothing else in the file changes. A Milestone project that already has a `## Tasks` heading is left alone until one is renamed. Items under a `## Milestones` heading only appear on the Overview if they're under a `###` milestone heading.
- **Overview** is the default tab, and shows:
  - a summary card: the title with its status tag, then a three by three grid. Leader and Project Dependency share the first row, Created and Reviewed the second, and Milestones and Closed the third, with the list of active timeframes down the right of all three. Any other `**Key**:` fields in the file follow below, then overall task progress. On a narrow screen the grid drops to two columns, with the timeframes below.
  - a milestone progress bar with one segment per `###` heading under `## Milestones`:

    | Colour | Meaning                                    |
    | ------ | ------------------------------------------ |
    | Green  | every checkbox under it is ticked          |
    | Yellow | some checkboxes are ticked                 |
    | Orange | there are checkboxes but none are ticked   |
    | Pink   | Unplanned: there are no tasks yet          |

  - a card for each milestone.
  - plus buttons to add a milestone, or a checkbox to a milestone. See **Adding with a plus button** below.
  - a grey menu button on each milestone:
    - **Promote to new project** creates a Milestone project in the same directory, titled after the milestone, with the same tentacle and `**Leader**`, today's Date Created and a Project Dependency on this project. The milestone's lines go under `### Milestone 1`. The milestone is then removed from this file and the new project opens. It needs this project's main file and Tentacle, and a project with that tentacle and title mustn't exist.
    - **Mark all as done** moves every open, uncancelled row in the milestone to the first `DONE` status, adding `CLOSED` stamps as a status change does.
    - **Delete** removes it after asking. Its heading and everything under it go, up to the next milestone. Nothing else in the file changes.
  - a faint line between each task and the one before it, at every depth, like the line between rows in the Todos sidebar (`.doc li.task + li.task::before`, drawn in the gap so the tick boxes and menus inside the row don't move).
  - an arrow to collapse each milestone, remembered in your browser, and a dotted handle to reorder them. Green milestones start collapsed each time the page loads. Drag the handle, or focus it and press the up and down arrow keys. Reordering moves the milestone in the file.
- **Scratchpad** shows everything in the file except the header fields and the Milestones section, as one block per `#` or `##` heading. The plus button adds a block at the end of the file. A block can't be called `Notes` or `Milestones`.
  - **Contents:** a card at the top links to each titled block. A link opens its block and scrolls to it. A flagged block's link is in the caution colour.
  - **Folding:** titled blocks start folded to their title, apart from those flagged for review and one just added or renamed. The arrow beside a title opens or folds it, remembered for that file in the browser (`pms.blocks.<entity><folder>|<file>`, by title). A link to a heading opens its block.
  - **Removing:** each block's minus button removes it, heading and all, after asking (`POST /api/block-remove`). `Notes` and the text above the first heading have no minus.
  - **Make task list** (tentacles and Ongoing projects) marks it as a task list, which moves it to the Overview. See Task lists.
  These work the same on the Scratchpad of Contacts and Events.
- **Raw** shows the whole markdown file, nicely rendered, on project, tentacle, Contacts and Events pages. Double-click it to edit the file's markdown in one go, as described below. Ctrl+Enter saves and Escape cancels. If the file has changed since the page loaded, nothing is saved. A project or tentacle folder with more than one markdown file gets a tab for each file above the content, on every tab of the page, with the main file first. The plus button at the end of that row adds a new file, with the fields and headings a project file needs, and opens it.

**Adding with a plus button:** the plus buttons for milestones, a milestone's checkboxes and task list boxes don't open a popup. A blank row appears where the new one will go, already in edit mode, with **Press Esc to abort** under it. Type and press Return to save it, and another blank row opens below so you can keep adding. Press Escape to stop and remove the blank row. A blank row that is left empty, by pressing Return or clicking elsewhere, is removed without saving anything. A collapsed milestone opens while you add to it. The plus buttons for scratchpad blocks, files and entries still use a popup.

**Double-click to edit:** page titles, milestone titles, the text of a milestone's checkboxes, scratchpad block titles (except `Notes`) and scratchpad block text all turn into a text box. Save or press Enter (Ctrl + Enter in a block's text) to keep the change, or Cancel or press Escape to discard it. Editing a page title never renames its folder or file.

**Editing longer text** (scratchpad blocks, Contacts and Events fields, Incubator notes and the Raw view) keeps the page's own sizes and styles: headings, bold text, lists, quotes and code look as they did, with their markdown marks in grey. The cursor goes where you double-clicked and that line stays under the pointer, as far as the page can scroll. The page also keeps its place after Save or Cancel. Save and Cancel stay at the bottom of the window while the text is longer than it. Ctrl+Z and Ctrl+Y undo and redo.

Struck-through tasks (`- [ ] ~~like this~~`) count as cancelled and are left out of the progress maths.

The pretty view picks up these fields from the top of the file:

```markdown
# Project Name
**Date Created**: 21.06.26
**Leader** : #Name
```

Any other `**Key**: value` lines show up in the summary card too.

### Todos sidebar

The sidebar on the right lists every task with a status named in `_Options/Status.csv`, in the markdown files of all non-archived projects and every tentacle in `_Options/Tentacles.csv`, and on Contacts and Events. A status only counts on a checkbox row (`- [ ]`, at any depth) in one of these places: under a `###` milestone in `## Milestones`, in a `##` task list (marked `**Task List**: Yes`, in any project or tentacle file), or in a contact's or event's **Tasks** field. Everywhere else the dashboard treats the line as text (a checkbox there is a plain checkbox), leaves it out of the sidebar, the Review page, the Plan page and every count, and lists it on Compatibility (Projects, Tentacles, or Events for both Events.md and Contacts.md) as a pink problem to move or untag by hand. Each item's link opens its page at that task, outlined, with its milestone opened if it was closed (`&line=N` in the address). A Contacts or Events item belongs to no tentacle or project in the filter. The CSV needs `Type` and `Name` columns, and uses `Next` for status changes. Items in archived project folders never appear, whichever filter is selected.

Status names come only from the CSV, which is re-read on every page load, so you can add, rename or remove them at any time. Status types are fixed: `UNASSIGNED`, `ASSIGNED`, `WAITING`, `DONE` and `ARCHIVED`. CSV rows with any other type are ignored. If the CSV is missing, or has no status for a type, a status named after that type is used instead.

When a row enters a `DONE` type status through the dashboard, it gets a `CLOSED` date and time on the line below it. Moving between two `DONE` type statuses keeps the original date.

- Markdown line openers are skipped before looking for the status: indents, `>` quotes, `#` headings, `-` `*` `+` bullets, numbered lists, `[ ]` / `[x]` checkboxes, and bold or italic markers. So `- [ ] **QUACKEN** book the venue` counts as `QUACKEN`.
- Statuses are case-sensitive whole words: `QUACKEN` matches, `Quacken` doesn't.
- Ignored: `<!-- HTML comments -->`, `%% Obsidian comments %%`, `#+BEGIN_COMMENT` blocks, fenced code, and struck-through lines.
- **Filter**: five dropdowns, laid out in two columns with **Sort**. Each opens a list of tick boxes, and you can tick as many as you like. A row shows if it matches any ticked choice in a dropdown, and passes every dropdown.
  - **Type:** the status types. Every type is ticked except `ARCHIVED`, so archived items only show when you tick it. Unticking every type shows nothing.
  - **Status:** statuses from `_Options/Status.csv`.
  - **Priority:** `A`, `B`, `C`, `R` (recurring), or **None** for rows without one.
  - **Tentacle:** the top-level tentacle in `_Options/Tentacles.csv` a row belongs to. A project counts under the tentacle in its title or folder name, and a tentacle's rows count under its top-level tentacle. A project whose folder isn't named `TENTACLE_Title` and whose tentacle isn't known doesn't appear under any tentacle.
  - **Project:** projects. It lists only projects with items of a ticked type, and only the ticked tentacles' projects when any are ticked.

  Each choice shows how many rows it would leave, alongside the other filters. The button shows what's ticked. In Status, Priority, Tentacle and Project, ticking nothing means **All**. **Show all** at the top of a list ticks every type, or clears the other dropdowns back to All. A click outside, or Escape, closes the list.
- **Sort** by **Project** (the project, tentacle, contact or event name A to Z, the default), **Status (alphabetical)**, **Status (type)** (type order, then the CSV's status order), **Priority** (A, B, C, R, then none), **Scheduled date** or **Deadline date** (earliest first, undated last). Ties keep file order, and done items stay below the divider. A sort saved by an older version becomes the nearest of these.
- `DONE` type statuses always sit at the bottom, below a dividing line, however the list is sorted.

Your filter and sort choices are remembered in the browser.

Each row's outline shows how it relates to the newest dated entry in `_Time_Management/Plan.md`:

| Outline    | Meaning                                                                                                  |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| Purple     | its project is in the focus, and the focus names this row or the `###` milestone it sits under           |
| Cyan       | its project is in the focus, but this row isn't named                                                    |
| None       | its project is active, but not in the focus                                                              |
| Pink       | its project isn't active                                                                                 |

The focus is read as an outline of tentacle, then project, then items, so hand edits work as long as they keep that nesting. Names are compared without regard to capitals.

### Archived items

A row with an `ARCHIVED` type status, and anything nested under it, is hidden everywhere, unless `SHOWARCHIVED` is on (see below). On a milestone it still counts as a finished task, and a milestone with only archived checkboxes shows as complete and says **Milestone complete**. Task lists on tentacles and Ongoing projects leave archived rows out of their progress. It only appears in the Todos sidebar when `ARCHIVED` is ticked under Type in Filter, and in the text box when you double-click a file's **Raw** tab to edit it.

`SHOWARCHIVED` in `_Options/Options.csv` keeps archived rows visible on project, tentacle, Contacts and Events pages, with their archived icon. It's `TRUE` or `FALSE`, shown as a tick box on the Options page, and is off if the file doesn't have it. Ticking it and saving adds the row to an older file. Progress counts don't change, and the Todos sidebar still uses its own Filter.

### Changing a status

Every highlighted status, in the sidebar and on project pages, has a name and a small caret. Either one rewrites that keyword in the markdown file straight away:

- **Click the caret** to pick any status from the CSV.
- **Click the name** to move to the next status. That's the status in the CSV's `Next` column, or if that's blank, the first status of the next type: `UNASSIGNED` → `ASSIGNED` → `DONE` → `ARCHIVED`, with `WAITING` also moving to `DONE`. The last status of the sequence has nowhere to go, so its name can't be clicked.
- **Moving a task into a `DONE` type status** (from any other type, by its name, caret, checkbox or the Todos sidebar) moves every subtask nested under it, at any depth, to the same status, unless it's cancelled, already ticked, or already `DONE` or `ARCHIVED`. Each gets its own `CLOSED` date.

The dropdown lists the statuses without type headings. Each shows its type's icon and colour, with a thin line between types. At the bottom:

- **Schedule** and **Deadline** ask for a date and add a `SCHEDULED: <2026-08-13 Thu>` or `DEADLINE: <2026-08-20 Thu>` line below the row, shown under the todo. Choosing one again changes the date, and clearing the date removes it. Every date field has a calendar button, or you can type the date in your `DATEFORMAT`.

### The task menu

Every task row, on document pages and in the Todos sidebar, ends with a grey menu button:

- **Cancel** strikes the whole row through, status included, and unticks its checkbox: `- [ ] ~~QUACKEN Book the venue~~`. It then drops off the todo list and out of milestone progress.
- **Delete** asks you to confirm, then removes the row with everything nested under it: its `CLOSED`, `SCHEDULED` or `DEADLINE` lines and its subtasks at every depth.
- **Move to** (tasks in a Milestone project's milestone) lists the other milestones. The row, the rows nested under it and their planning lines move to the end of the chosen milestone, de-indented to the top level.
- **Promote to new milestone** (the same tasks) removes the row and its own planning lines, adds a `###` milestone named after its text at the end of `## Milestones`, and puts the rows nested under it there, de-indented.
- **Add child task** (on a project, tentacle, Contacts or Events page) opens a blank row nested just under the task. Saving it (`POST /api/row-insert`, `place: 'child'`, `insertRow` in document-edits.js) puts `- [ ] <text>` straight after the task's own line and any date lines or notes under it, before its other subtasks, at their indent (or one step in). The reply carries the new row's line, and the page opens another blank row straight after it (`place: 'after'`, after the row and anything under it, at its level), until the row is left empty or Esc is pressed. A subtask added with a plus button and Tab keeps its depth for the next row too.
- **Create linked Scratchpad block** (project and tentacle pages) adds a `## <task text>` block at the end of the file and rewrites the task's text as `[[<project name or tentacle ID>#<text>|<text>]]`. When a block with the task's text as its title (in any case) already exists, it's offered as **Link to Scratchpad block** instead, which only rewrites the text, linking to the block's title as written. It's hidden when the text holds a `[[` link, and refused if the text contains `#`, `|`, `[` or `]`.

If the line has changed in the file since the page loaded, nothing is written. You'll see a message and the page will refresh.

### Project header

The top of each project file follows this pattern:

```markdown
# TENTACLEID Project Name
**Project Type:** Milestone
**Date Created**: 2026-06-21
**Date Reviewed**: 2026-07-01
**Date Closed**:
**Active Timeframe**: 2026-02-01 to 2026-03-15, 2026-06-01 to 2026-06-30
**Project Dependency**: TIDE Deep Water LP
**Leader** : #Name
```

- **Title:** the first `#` heading is the page title, and it's never listed as a todo. If it starts with an `id` from `_Options/Tentacles.csv`, the dashboard shows that tentacle's `Name` with a dropdown for choosing another. The file keeps the `id`.
- **Date Reviewed:** a single date, shown read-only and set from the Review page. The flag button beside it adds `**Flagged for Review**: Yes` on the next line, which puts the project on the Review page until it's next reviewed. Selecting it again removes the line. The header is only the lines before the first `##` heading, so a section's own review lines (below) are never read as the file's.
- **A section's review:** a milestone, a Scratchpad block (`##`), an event or contact entry, or an Incubator idea can have its own `**Date Reviewed**:` and `**Flagged for Review**: Yes` lines, straight under its heading (before an entry's `---`). The flag button beside its title adds them, and the date shows in small text under the title. A flagged section has a yellow border and is listed in the Review page's yellow **Flagged sections** box, and counted in the yellow number beside Review. **Mark as reviewed** removes the flag line and sets the section's date to today, and for a project or tentacle file also its Date Reviewed (`POST /api/section-flag`, `POST /api/section-reviewed`). These lines are never shown as content or treated as fields.
- **Date Closed:** a single date, in the `DATEFORMAT` set in `_Options/Options.csv`. Click the plus to add one or the pencil to change it. Saving an empty box clears the date.
- **Active Timeframe:** empty by default. Click the plus button next to it and choose a start and end month and year. A timeframe always runs from the first day of its start month to the last day of its end month, and is stored as full dates. Each new timeframe is added to the end of the line, separated by a comma. If a file doesn't have the line yet, the first timeframe adds it below `Date Created`. The Overview tab lists the timeframes one per row, each with a pencil to change its dates and a cross to delete it. The file keeps them on the single comma-separated line. A timeframe can be limited to some milestones, named in brackets after its dates and separated by semicolons: `2026-11-01 to 2027-02-28 (Write songs; Record)`. The Add and Change forms have a tick box per milestone; leaving them all ticked writes no brackets. The names show under the dates on the Overview, the Timeline colours that bar by those milestones only, and a name that isn't a milestone is listed on Compatibility.
- **Project Dependency:** empty by default. It lists the projects this one waits for, separated by commas, each optionally followed by the milestones it waits for in brackets, separated by semicolons, as a timeframe's are: `TIDE Deep Water LP (Mix and master; Release), SHOP Merch Restock`. A name is the other project's folder name without the status prefix and with spaces for underscores. A single name, as earlier versions wrote, is one dependency on the whole project. On the Overview tab, the plus button (a pencil once set) opens a dialog with a row per dependency: a project, chosen from every project that isn't archived apart from this one and any that already depend on it by any route (with `ARCHIVEMODE` set to `HEADERS`, the entries in `_Archive.md` follow, marked (archived)), and tick boxes of its milestones. None ticked, or all of them, is the whole project. **Add a dependency** adds a row and the minus button removes one. Saving (`POST /api/dependency` with `dependencies: [{ name, milestones }]`) writes the whole list, and an empty one clears the field. The Overview shows each as a link with its milestones. On the Timeline:
  - A dependent project sits directly below the first of its dependencies that's on the chart.
  - Each dependency has its own arrow. On the whole project, it leaves the end of the project's last bar. On some milestones, it leaves the bar ending last of those whose timeframe names one of them, or, if none does, of those for the whole project (no brackets); with neither, there's no arrow.
  - The arrow arrives at the dependent project's first bar that starts on or after the day the bar it leaves ends, or, if it has none, the latest bar starting before that. Days are compared, not months (`barDays`, `departureBar` and `arrivalBar` in timeline.js, from each bar's `data-start`, `data-end` and `data-milestones`).
  - An arrow still waiting is in the `caution` colour ("Depends on" in the key), apart from the vertical date lines.
  - Pointing at (or focusing) a timeframe's bar hides every arrow except those joined to it and those joined to the bars at their other ends (`showArrowsOf` in timeline.js: each arrow path carries `data-from`/`data-to`, its bars' `data-card` numbers, and the others get `is-hidden`); they all come back when the pointer leaves.
  - The arrow is in the `complete` colour (`is-met`, with its own arrowhead; "Dependency met" in the key) once every named milestone is complete, or every milestone of the project when none are named (it must have at least one), and always for an archived project. Any arrow leaving a bar drawn wholly in the complete colour (every milestone it covers done, or an archived project's bar) is met too, including the arrows joining a project's own timeframes (`data-complete` on the bar).
- **Leader:** shown as a `Name` from `_Options/Leaders.csv`, with a dropdown for choosing another. The file keeps the `Tag`.

**Dates are always stored in the markdown as `YYYY-MM-DD`.** `DATEFORMAT` only controls how the browser shows dates and how you type them into the dashboard, so changing it never touches your files. If you edit a file by hand, write dates as `YYYY-MM-DD` so the dashboard can read them. Dates in links, URLs and code are shown exactly as written.

`DATEFORMAT` can use `YYYY`, `YY`, `MM` and `DD` with any separators.

### Subtasks

In the row that opens when you add a checkbox to a milestone, a task to a task list, or a task to a contact's or event's **Tasks** field (its plus button, `POST /api/entry-task`, which adds the field if the entry hasn't one), Tab nests the new task one level deeper (no deeper than one below the list's last task) and Shift+Tab brings it back; it's indented two spaces per level, or a tab if the file nests with tabs. While a task's text is being edited, Tab moves it, with everything under it, under the task above it at the same level, and Shift+Tab moves it out to its parent's level (`POST /api/row-indent`); a move that isn't possible is refused with a message. A task with subtasks shows a count of those done, such as `1/3`, counting every depth, leaving out cancelled ones and counting archived ones as done. Tasks in milestones, task lists and contacts' and events' Tasks fields have a drag handle, shown when the row is pointed at: dropping a task above or below another in the same milestone or list moves it there with its subtasks, at that task's level (`POST /api/row-reorder`).

### Info icons
`[!info]` in a markdown file shows as an info icon wherever the file is displayed, such as at the start of a `>` quote. The text in the file stays as it is.

### Priorities

Every status has a priority selector next to it. Click it to choose `-` (no priority), `A`, `B`, `C` or `R`.

In the markdown, a priority is a token straight after the status, such as `- [/] QUACKEN [#A] Book the venue`. `-` means there's no token, so nothing extra is written to your files.

**R** marks a recurring task, in cyan. Choosing it asks how often, from 1 to 10 days, weeks, months or years, written in the token as `[#R|5D]`, `[#R|2W]`, `[#R|3M]` or `[#R|1Y]` (`D`, `W`, `M`, `Y`). A token with a count outside 1 to 10, or another unit, isn't read as a priority.

- Making a task recurring when it wasn't schedules it one period from today (`SCHEDULED:` on the line below, replacing any it had). Changing the period, or changing R to another priority, leaves the date as it is.
- Selecting a recurring task's status name or tick box moves its `SCHEDULED` date on by one period (from today if it has none), and leaves its status and tick box alone (`POST /api/recur`). Its other statuses can still be chosen from the caret. Months and years keep the day of the month, or use the month's last day if it's shorter, so 31 January plus a month is 28 or 29 February.
- In the Todos sidebar (`recurState` in sidebar.js), an open recurring task is highlighted from a few days before its `SCHEDULED` date, by its period (`leadDays`, counting a month as 30 days and a year as 365): under 7 days only on the day, 7 to 27 days from the day before, and 28 days (4W, 1M) or more from 7 days before. Its border is `caution` while due, `pending` once the date has passed, and `alert` when more than 3 days past (`RECUR_LATE_DAYS`). They go above every other open item, the most overdue first, each group in the chosen Sort. The Priority filter and sort list `R` after `C`.

### Dates

The sidebar shows any `CLOSED`, `SCHEDULED` or `DEADLINE` dates set on the lines directly below an item:

```markdown
- [/] QUACKEN Book the venue
  SCHEDULED: <2026-08-13 Thu> DEADLINE: <2026-08-20 Thu>
```

### Checkboxes

Each status type has its own checkbox in the markdown, and its own icon in the dashboard, from `_Dashboard/public/img`. Changing a status updates the checkbox to match.

| Type         | Markdown | Dashboard icon                     |
| ------------ | -------- | ---------------------------------- |
| `UNASSIGNED` | `[ ]`    | `circle-regular-full.svg`          |
| `ASSIGNED`   | `[/]`    | `circle-user-solid-full.svg`       |
| `WAITING`    | `[-]`    | `circle-half-stroke-solid-full.svg`|
| `DONE`       | `[x]`    | `circle-check-solid-full.svg`      |
| `ARCHIVED`   | `[x]`    | `circle-solid-full.svg`            |

- **Click a checkbox that isn't ticked** to move it on. A checkbox with a status moves to its next status, and one without a status in a task list or milestone goes straight to `DONE` (or the first `DONE` type status, if the CSV has no status with that name).
- **Ticked checkboxes with a status** can't be clicked. Use the status name or caret instead. A ticked checkbox with no status can be unticked.
- **Checkboxes with no status** in a task list or milestone show a caret next to them, so you can give them any status from the CSV.
- **Checkboxes anywhere else**, such as a list in your notes, are ordinary tick boxes: clicking ticks or unticks them, and never adds a status. A stray status on one is shown as plain text (and listed on Compatibility), and the box still ticks.

Changes you make to the markdown files or the CSV appear when you refresh the browser. You don't need to restart the server.

## File layout

```
_Help_Guide.md         the step by step guide shown in the dashboard
HelpGuide.pdf          the same guide as a PDF, to read or print without the dashboard
_Images/               the Help Guide's screenshots and the logo, shared by every entity (each entity has its own _Images for its pictures)
entities.csv           the entities (Name,Directory), each a folder beside it
Inkwell/               one entity's folder, as named in entities.csv (a made-up example)
  Projects/            its projects (each directory in PROJECTS, relative to this folder)
  _Incubator.md        ideas for projects
  _Task_Archive.md     tasks each review has taken out of their files once archived
  _Archive.md          the headers of archived projects (ARCHIVEMODE HEADERS)
  _Time_Management/    Plan.md, Review.md and AgendaItems.csv (the review agenda)
  _Tentacles/          a folder for each top-level tentacle, with its tentacles inside, and Reports.md
    _Archive/          archived tentacles' folders, and Archived Tentacles.csv
  _Networking/         Contacts.md and Events.md
  _Catalogs/           a TAG_Name.csv per catalog
  _Inventory/          Suppliers, Materials, Products, Recipes, Transactions, Directors and RevenueShares CSVs
  _Options/           the CSV files behind the Options page, Tentacles.csv among them
EightArms/             another made-up example, laid out the same way
_Dashboard/
  CHANGELOG.md         release notes, a section per version, shown on the About page
  server.js            tiny HTTP server (Node built-ins only): routes, request checks, static files, start-up
  launcher.js          the installed app's starting point: data folder, first run, port, window
  appconfig.js         the app's settings file, the --data folder, and what a folder already holds
  sea-main.js          the script built into the program, which loads launcher.js from app/
  packaging/           the Windows installer script, the Linux menu entry and package details, and the release workflow
  lib/                 the server's work, one file per area (see How the code is organised)
  todos.js             finds status-prefixed items in markdown
  document-edits.js    blocks, milestones and single-line text edits
  catalogs.js          catalog files: names, rows and catalog numbers
  project-records.js   _Projects.csv: finding, adding and renaming a project's row
  inventory.js         inventory files: columns, checks, IDs, edits and the figures worked out from them
  changes.js           line diffs, change logs and Syncthing conflict copies
  retag.js             the text rules for renaming a tentacle or its ID, and moving a project to another
  test/                unit tests (node --test)
  dev/                 checks to run against a copy of the data (API snapshot, page sweep), build.js and export-clean.js
  defaults/demo/       the made-up Demo organisation a new data folder starts with
  defaults/Colours.csv the colours a new install starts with
  defaults/themes/     the DARK, LITE, MONO, CYAN and NEON themes
  public/
    setup.html         first-time setup form
    first-run.html     the installed app's first page, choosing a data folder
    about.html         version and data folder
    sync.html          Sync page
    login.html         multi-user login
    home.html          the Dashboard: Overview, with the Timeline, and Report
    weekly-review.html Review page
    weekly-plan.html   Plan page
    incubator.html     Incubator page
    archive.html       Archive Index page
    networking.html    Contacts and Events pages
    compatibility.html Compatibility pages
    help.html          Help Guide
    projects.html      projects list
    catalogs.html      All catalogs
    catalog.html       one catalog's table
    project.html       project page
    tentacle.html      tentacle page
    options.html       options form
    components/        every piece of HTML the scripts render, as named templates
    css/style.css      theme
    font/              the Bytesized font for the name beside the logo
    img/               icons
    js/rules.js        markdown rules shared with the server: priorities, timeframes, review lines, milestone progress
    js/projects.js     helpers shared by every page, including the component renderer and the entity dropdown
    js/markdown.js     markdown renderer + milestone/meta parsers
    js/nav.js          left-hand menu
    js/layout.js       sidebar widths, resize handles and collapse buttons
    js/setup.js        first-time setup form
    js/login.js        multi-user login form
    js/changes.js      Sync conflict warnings, the Changelog tab and earlier versions
    js/sync.js         Sync page
    js/home.js         Overview tab
    js/dashboard.js    Dashboard tabs and Generate report
    js/report-file.js  what both Generate report buttons share: the styles packed in, a static copy, the download
    js/health-chart.js what the Financial Overview's charts share: sizes, colours, axis, bars and trend
    js/inventory-overview.js Financial Overview's Overview tab
    js/inventory-report.js   Financial Overview's Report tab and its Generate report
    js/incubator.js    Incubator page
    js/archive.js      Archive Index page
    js/help.js         Help Guide page
    js/list.js         projects list logic
    js/catalog-list.js All catalogs, and New catalog
    js/catalog.js      a catalog's table: editing, adding and deleting records
    js/new-project.js  New project form
    js/project.js      project page logic
    js/weekly-review.js Review page and its agenda cards
    js/reports.js      Report tab and its charts
    js/weekly-plan.js  Plan page
    js/history.js      History tab on the Review and Plan pages
    js/edit.js         double-click editing and plus buttons
    js/text-editor.js  the box longer text is edited in, styled like the page
    js/milestones.js   collapsing and reordering milestones
    js/timeline.js     Gantt chart on the Overview tab
    js/tentacle.js     tentacle page logic
    js/document-view.js parts shared by project and tentacle pages
    js/networking.js   Contacts and Events pages
    js/compatibility.js Compatibility pages
    js/options.js      options page tabs and form
    js/label-tables.js Task Management, Leaders, Colours, Agenda and Entities tables
    js/sidebar.js      todos sidebar
    js/status.js       status name + caret control
```

### How the code is organised

- **HTML** lives in `public/components/*.html`, as `<template name="...">` blocks. A script asks for one by name with `PMS.component('name', { slot: value })`, or `PMS.element` for a live element such as a dialog. Pages load them all through `api/components.js`, so a new or changed template only needs a browser refresh.
- **Slots:** `{{slot}}` is escaped, `{{{slot}}}` is HTML that's already safe, and `{{#if slot}}...{{else}}...{{/if}}` is optional markup. Line breaks and the indentation after them are removed, so a space that matters has to be on the same line as its neighbours.
- **CSS** lives in `public/css/style.css`. The colours come from `api/colours.css`, made from the theme or `_Options/Colours.csv`, which every page loads after `style.css`. Corner sizes are only ever the `--radius` variables, never a fixed size, so `CORNERS` can square them all. Values only known while the page runs, such as where a Timeline bar starts, are passed in as named custom properties like `--from`, and the stylesheet says what to do with them.
- **JavaScript** lives in `public/js`. Anything used by more than one page goes in `js/projects.js`.
- **Rules both sides need**, such as how a priority token, a timeframe or a section's review line is written, and how a milestone's progress is counted, live once in `public/js/rules.js`. Pages load it as `PMS.rules`, and the server `require`s the same file.
- **The server** is `server.js`, which only routes requests, checks them and serves files, and the modules in `lib/`. Each module only uses the ones above it in this list, so none of them depend on each other in a loop:
  - `context.js`: which entity a request works on, its data paths, and what the request has already read (a page load reads each file once, and any write clears what was kept)
  - `app.js`: the installed app's Quit and change of data folder (only when launcher.js started the server)
  - `renames.js`: files and folders that have been renamed, listed and renamed by Compatibility's Core files page (old names are never read)
  - `history.js`: the earlier versions of files kept on this computer
  - `syncthing.js`: the optional connection to this computer's Syncthing
  - `store.js`: settings, project and tentacle folders, catalogs, and safe writes with change logs
  - `inventory.js`: reading and writing the Inventory CSVs, and the Overview's figures
  - `tasks.js`: where statuses count, the Todos list and status changes
  - `networking.js`: Contacts and Events
  - `documents.js`: project, tentacle, Archive Index and Incubator pages and their edits
  - `mentions.js`: where the logged-in leader's tag is written
  - `compatibility.js`: the Compatibility pages and their fixes
  - `retag.js`: renaming a tentacle or changing its ID everywhere it is named, archiving a tentacle, and moving a project to another tentacle
  - `timeline.js`: the Timeline
  - `review.js`: the Review page, its agenda, reports and the Task Archive
  - `settings.js`: first-time setup, the Options page and preparing an entity's folders
  - `sync.js`: the regular look through the files, conflict copies and restoring versions
  - `nav.js`: the menu, the Dashboard, the Plan page and the Help Guide's read tick

### Checking changes

Run these from `_Dashboard`. The page sweep and API snapshot need a server running on a **copy** of the data, never your own files, as they make requests that can change it.

- `node --test` runs the unit tests in `test/`.
- `node dev/api-snapshot.js <port> record before.json` saves every page's data from the server on that port. After a change, `node dev/api-snapshot.js <port> compare before.json` lists any answer that differs.
- `node dev/sweep.js <port>` opens every page of every entity in headless Chrome and reports script errors. Add a folder name to also save a screenshot of each page. Set `CHROME_PATH` if Chrome isn't in its usual place.
