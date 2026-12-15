# How to use this dashboard

This guide walks through the dashboard from installing it to everyday use. It follows one example from start to finish: a small record label called Inkwell Records, run from a lighthouse by an octopus called Quacken. Use your own names as you go. Inkwell Records comes with the dashboard as an example, along with Eight Arms Studio, Quacken's freelance design work, and the installed app's Demo is a copy of Inkwell Records, so you can look around before adding your own.

Everything you see in the dashboard is stored in plain markdown and CSV files in this folder, so you can also open and edit them in any text editor.

## Install Node and run the server

If you have the installed app, start **Octapu System** from the Start menu (Windows) or your applications menu (Ubuntu or Mint) instead: there's nothing else to install. The first time, it asks which folder to keep your data in. Choose a new folder to start fresh, with your own organisation and a Demo one to look around, or a folder you already use with Octapu to carry on with it just as it is. It opens in its own window, which you can pin to the taskbar like any other app. **Quit Octapu**, at the bottom of the menu, stops it, and **About** shows the version, where your data is, and can switch to another folder. Under that, **What's new** lists the main changes in each version, with this version's open: select an older one to read it.

To run it with Node instead:

1. Install **Node.js** version 18 or newer from https://nodejs.org. The LTS version is fine.
2. Open a terminal and go to the folder that holds this dashboard.
3. Check Node is installed by running `node --version`.
4. Start the dashboard by running `node _Dashboard/server.js`.

The terminal prints the address of your dashboard, normally `http://127.0.0.1:4173`. Leave the terminal open while you use the dashboard. To stop it, press `Ctrl + C` in the terminal.

[[IMAGE#Screenshots/01-RunServer.png]]

## Launch the dashboard and create your tentacle

Open the address from [Install Node and run the server](#install-node-and-run-the-server) in your web browser. The first time, you'll see a short setup form.

[[IMAGE#Screenshots/02-Setup.png]]

Fill in:

- **Tentacle name:** the name of your tentacle.
- **Tentacle ID:** a short code using letters, numbers and hyphens. It's suggested from the name, and you can change it. This ID appears at the start of folder names and page titles.
- **Your name:** this becomes a leader, and a status you can assign tasks to.
- **Date format:** how dates are shown and typed.

[[IMAGE#Screenshots/03-SetupFill.png]]

Select **Get started**. The dashboard creates the settings files it needs in the `_Options` folder and your tentacle's folder. You can change all of this later in Options.

## View your homepage

**Dashboard**, at the top of the left menu, opens on its **Overview** tab, which shows what matters today. The **Report** tab is described in [Read your report and save it](#read-your-report-and-save-it).

[[IMAGE#Screenshots/04-Homepage.png]]

- **The tiles** along the top show your **Scheduled Projects** (those in a timeframe today), your open and inactive projects, how soon the next Review and Plan are due, and how many tasks are overdue.
- **Timeline** charts your projects by month, with your events, application deadlines and releases as lines.
- **Current plan and Priorities this month**, then **Due in the next 7 days and Overdue tasks**, sit below it. The plan names each tentacle and project in their own colours. When it's time for a new plan, an outlined note at the top links to the Plan page, with your last plan still shown below it. With more than one leader, Priorities this month lists each leader's projects under their name, in alphabetical order.
- **The left menu** takes you everywhere else. Review and Plan get a coloured outline when they're due.
- **The Todos list** on the right stays on every page.
- **Both sidebars** can be made wider or narrower by dragging their inner edge, and double-clicking the edge puts it back. The round arrow button on each edge folds that sidebar away to a thin strip, and selecting it again brings it back. A folded menu keeps the logo at the bottom. A folded Todos list keeps its count and a small icon for each todo, in the same order and highlight colours; select one to go to it. Each browser remembers how you left them. A name too long for the menu ends in **…**; point at it to see it in full.

Most of this is empty until you've added some work. The Review and Plan tiles and the Current plan box only show while Time Management is switched on, as described in [Hide parts of the dashboard you don't use](#hide-parts-of-the-dashboard-you-dont-use).

## View your tentacle page

Select your tentacle under **Tentacles** in the left menu. Tentacles are coloured by level, as their tabs are (see [Read your tentacle's tabs](#read-your-tentacles-tabs)). One with others under it has a caret at the end of its row: select the caret to show or hide them. They start hidden.

[[IMAGE#Screenshots/05-OrganisationPage.png]]

Every tentacle and project page has three tabs at the top right, in a bar that stays at the top of the window as you scroll. The title sits below the bar, so a long one has room:

- **Overview:** the summary and task lists.
- **Scratchpad:** your notes, in separate blocks.
- **Raw:** the whole markdown file.

## Create a new task for your tentacle

On the Overview, select the plus button beside **Tasks**. A blank task opens at the bottom of the list, ready to type into. Press Return to save it, and another blank task opens so you can keep going. Press Escape when you're done. A blank task that's left empty is removed without saving.

[[IMAGE#Screenshots/06-New Task.png]]

## View your tentacle task list

Each task you add appears in the Tasks box. The summary above it shows how many are incomplete and how much is done.

You can have more than one task list. Any Scratchpad block can become one: select **Make task list** beside its title, and it moves to the Overview with a plus button of its own. **Move to Scratchpad** beside a task list's title turns it back into an ordinary block. In the file, a task list is just a `##` heading with `**Task List**: Yes` on the line under it.

[[IMAGE#Screenshots/07-TaskList.png]]

## Assign a task to yourself and select a priority

A new task has no status yet. Select the small caret beside its circle and choose a status. Your name is one of the statuses. Each one shows its type's symbol and colour: an empty circle for unassigned, a person for assigned, a half circle for waiting, a tick for done and a filled circle for archived.

[[IMAGE#Screenshots/08-AssignTask.png]]

Once a task has a status, a second small dropdown appears beside it. Use that to set a priority of **A**, **B** or **C**.

[[IMAGE#Screenshots/09-AssignPriority.png]]

For something you do again and again, such as paying a bill, choose **R** (recurring), shown in cyan. A small form asks how often: a number from 1 to 10, and **Days**, **Weeks**, **Months** or **Years**. The first time you make a task recurring, it's scheduled that far ahead. After that, selecting its status name or its tick box doesn't change its status or tick it. It moves the scheduled date on by that much instead, so it's ready for next time. To change how often, choose **R** again. To stop it recurring, choose another priority.

In the Todos list on the right, a recurring task gets a border when it's due. One that comes round more often than weekly is highlighted only on its day, one that comes round weekly up to monthly from the day before, and one that comes round every 4 weeks, every month or less often from a week before. The border is the **caution** colour when it's due, **pending** once its date has passed, and **alert** when it's more than three days overdue. They go to the top of the list, the most overdue first, whatever **Sort** is set to.

The grey menu at the end of the task's row has **Schedule** and **Deadline** options, above Cancel and Delete. Each asks for a date, which you can type or choose with the calendar button, and shows it under the task. A task with a date appears in **Due in the next 7 days** and **Overdue tasks** on the Dashboard's Overview. To remove a date, choose the option again and clear the box.

## View your tentacle-wide todo list

The **Todos** list on the right shows every task with a status, in every tentacle and non-archived project. So do the tasks of your contacts on **Contacts** and your events on **Events**, while those pages are switched on. A task with no status stays in its own list and doesn't appear here. Selecting a task's name opens its page at that task, outlined, opening its milestone if it was closed.

A status only counts on a checkbox in a milestone, in a task list such as **Tasks**, or in a contact's or event's **Tasks** field. A status written anywhere else, such as in your notes, is just text, and it's listed on Compatibility so you can move it into a list. A tick box anywhere else is an ordinary tick box: selecting it ticks or unticks it, and never gives it a status.

Use **Filter** to narrow the list, and **Sort** to change the order: **Project** (A to Z, the default), **Status (alphabetical)**, **Status (type)**, **Priority** (A first, none last), **Scheduled date** or **Deadline date** (soonest first, undated last). Finished tasks always stay below the line. Each of **Type**, **Status**, **Priority**, **Tentacle** and **Project** opens a list where you can tick as many choices as you like. **Type** chooses which status types show, and the others narrow the list further. Leave them on **All** to show everything, or select **Show all** at the top of a list to go back to it. Archived items only appear here when you tick **ARCHIVED** under **Type**, and on other pages only when `SHOWARCHIVED` is ticked in Options.

[[IMAGE#Screenshots/10-TodoList.png]]

## Add notes to your tentacle document

Open the **Scratchpad** tab and double-click the text in the **Notes** block. The text stays the same size and style, with its markdown showing in grey, and the cursor goes where you clicked. Type your notes and select **Save**, which stays in view however long the text is. Pressing `Ctrl + Enter` also saves, and `Escape` cancels.

Notes are markdown, so `###` at the start of a line makes a heading, for example.

[[IMAGE#Screenshots/11-AddingNotes.png]]

[[IMAGE#Screenshots/12-NotesAdded.png]]

## Add new scratchpad blocks to documents

The Scratchpad can hold as many blocks as you like.

[[IMAGE#Screenshots/13-Scratchpad.png]]

Select the plus button beside **Scratchpad** and give the block a title.

[[IMAGE#Screenshots/14-NewBlock.png]]

Then double-click the new block to fill it in.

[[IMAGE#Screenshots/15-BlockFill.png]]

A **Contents** card at the top of the Scratchpad links to every block. Blocks start folded to their titles, unless they're flagged for review, so a long Scratchpad stays easy to scan. Select the arrow beside a title, or its link in the contents, to open it, and the page remembers which ones you opened. To delete a block, select the minus button beside its title and confirm. **Notes** can't be deleted.

On any long page, a round arrow button appears at the bottom right once you scroll down. Select it to go back to the top.

## View the raw markdown for any tentacle or project page

Select the **Raw** tab at the top right.

[[IMAGE#Screenshots/16-RawButton.png]]

This shows the whole file at once, nicely laid out. Archived items are left out of this view unless `SHOWARCHIVED` is ticked in Options, as described in [View the options page](#view-the-options-page).

[[IMAGE#Screenshots/17-RawView.png]]

## Edit the raw markdown

Double-click anywhere on the Raw view to edit the file's markdown, starting from where you clicked. Select **Save**, or press `Ctrl + Enter`. `Escape` cancels. If the file has been changed elsewhere since the page loaded, nothing is saved, so you can't overwrite newer work by accident.

[[IMAGE#Screenshots/18-RawEdit.png]]

## Mark a task as done

Select a task's status name to move it to its next status, or use the caret beside it to choose **DONE**. You can do this in the Todos list or on the page itself.

A finished task moves below the divider in the Todos list and is stamped with the date and time it was closed.

[[IMAGE#Screenshots/19-TaskDone.png]]

## Navigate to projects

Under **Projects** in the left menu, select **All projects**. Your active projects are also listed underneath it for quick access. The list can be filtered by status or searched.

[[IMAGE#Screenshots/20-Projects.png]]

## Create a new project

Select **New project** at the top right.

[[IMAGE#Screenshots/21-NewProject.png]]

Choose the tentacle it belongs to, give it a title, and choose its leader. There are two project types:

- **Milestone:** a project with an end, divided into milestones. It can appear on the Timeline and the Plan.
- **Ongoing:** continuous work, kept as simple task lists.

[[IMAGE#Screenshots/22-ProjectFill.png]]

Select **Create project** and the new project opens. The tag beside the title shows whether it's active or inactive, and you can change that with its caret, without renaming its folder. The project type at the top of the page can also be changed there. The folder button at the top right of the summary opens the project's folder in your computer's file browser, File Explorer on Windows or your usual one on Linux.

The summary on a Milestone project is a grid. Leader and Project Dependency share the first row, Created and Reviewed the second, and Milestones and Closed the third, with Active Timeframe down the right-hand side.

[[IMAGE#Screenshots/23-MyNewProject.png]]

## Add milestones and milestone tasks to a project

Select the plus button beside **Milestones**. A blank milestone opens, ready to type into. Press Return to save it and start another, or Escape to stop.

[[IMAGE#Screenshots/24-NewMilestone.png]]

Each milestone appears as a coloured block in the progress bar and as its own card below. Use the plus button on a card to add tasks to it, the same way. The grey button beside it opens the milestone menu, described in [Use the task and milestone menus](#use-the-task-and-milestone-menus). The drag handle reorders cards, and the small arrow collapses them.

The colours show progress: green is complete, yellow is in progress, orange is not started and pink is unplanned, meaning it has no tasks yet.

[[IMAGE#Screenshots/25-Milestones.png]]

## Edit the raw project markdown to add subtasks

When you add a task with a plus button, press **Tab** before Return to make it a subtask of the task above, and Tab again to go another level down. **Shift+Tab** goes back up. While you're editing a task's text by double-clicking it, Tab and Shift+Tab move the task, with everything under it, in under the task above or back out.

A task with subtasks shows how many of them are done, such as **1/3**, beside its text. When you mark a task as done, its subtasks that aren't finished or cancelled are marked done with it. To change the order of tasks, drag a task by the dots that appear before it when you point at it, and drop it above or below another task in the same milestone or list. Its subtasks come with it.

You can also add subtasks by hand. Open the **Raw** tab, double-click to edit, and indent a task underneath the one it belongs to.

[[IMAGE#Screenshots/26-AddingSubTasksInRaw.png]]

Save, and the indented tasks appear nested under their parent on the Overview.

[[IMAGE#Screenshots/27-ShowingSubtasks.png]]

## Set a timeframe for an active project

On the Overview, select the plus button beside **Active Timeframe**, choose a start and end month and year, and select **Add**. Under **Milestones**, untick any milestones this timeframe isn't for. A timeframe for only some milestones lists them under its dates, and on the Timeline its bar is coloured by those milestones alone. In the file the names go in brackets, separated by semicolons: `2026-11-01 to 2027-02-28 (Write songs; Record), 2027-03-01 to 2027-04-30 (Mix; Release)`. A timeframe always runs from the first day of its start month to the last day of its end month. A project can have more than one timeframe.

The timeframe puts the project on the Timeline. It also adds the project to **Priorities this month** while today falls inside it.

[[IMAGE#Screenshots/28-SettingTimeTrame.png]]

## Review your time so far, including new tentacles and projects

Before reviewing, finish a task or two so there's something to report.

[[IMAGE#Screenshots/29-SecondTaskComplete.png]]

Under **Time Management** in the left menu, Review and Plan are outlined when they're due. Beside Review, the green circle counts the tasks finished since the last review, and the next two numbers are how many projects and how many tentacles are waiting to be reviewed. A yellow number counts the tasks with a WAITING type status, such as **REVIEW**.

[[IMAGE#Screenshots/30-TimeManagement.png]]

Open **Review**. The yellow box at the top lists every task with a WAITING type status, such as **REVIEW**, with its status button so you can move it on. Select anywhere else on its row to open the task's page in an overlay, then **Close** when you're done. Below it, the cyan and purple boxes list every project and tentacle that hasn't been reviewed yet, or that has been flagged for review.

To flag one, select the flag in the **Reviewed** box at the top of its page. It turns the colour of the box it puts the page in, cyan on a project and purple on a tentacle, and says **Flagged for review**, and the page is listed on Review whatever its review date. Reviewing it again updates the date and takes the flag away. Select the flag again to take it away yourself.

Milestones, Scratchpad blocks, events, contacts and Incubator ideas have flags of their own, beside their titles, and each shows when it was last reviewed in small text under its title. A flagged one has a yellow border, and is listed in the **Flagged sections** box on the Review page. Select one to open it in an overlay at that section, and **Mark as reviewed and close** takes its flag away and sets its date to today. For a milestone or block it also sets the Date Reviewed of the project or tentacle it's in. In the file, the date and flag are written straight under the section's heading:

```
### Record
**Date Reviewed**: 2026-11-24
**Flagged for Review**: Yes
```

[[IMAGE#Screenshots/81-FlagForReview.png]]

[[IMAGE#Screenshots/31-Review.png]]

Select anywhere on a row to open it in an overlay, where you can read and edit it as normal. Select **Mark as reviewed and close** when you're done, or **Close** to leave it on the list. Rows you can select light up as you point at them.

[[IMAGE#Screenshots/32-ReviewAndClose.png]]

Below those boxes are the cards from your review agenda, if you've set one up. See [Set up a review agenda](#set-up-a-review-agenda).

## Document your wins for this period

Further down the Review page, finished tasks since your last review are grouped by status. These come from your projects, including Ongoing ones, your tentacles, and any tasks under a contact or event in Networking. Tasks from your latest Plan are outlined in the same colours as the Todos sidebar, so you can see how much of the plan got done.

1. Select **Add to wins** on a box to copy its tasks into the **Wins** text box.
2. Edit the text or add anything else you're proud of.
3. Select **Submit wins and archive**.

Your wins are saved in `_Time_Management/Review.md`. Every finished task, not only those listed, moves to the archived status and disappears from view. Past reviews are on the **History** tab.

Tasks that were already archived at the last review leave their files altogether. Each review moves them, with anything under them, into `_Task_Archive.md` in your entity's folder, under the review's date and grouped by tentacle and project, with the file and heading each came from. Nothing else in the dashboard reads that file. To look back at them, open the **Task Archive** tab on the Options page.

So that a milestone still shows as complete once its tasks have gone, the review leaves a hidden note where they were, such as `<!-- 3 tasks in the Task Archive -->`. Neither Obsidian nor the dashboard shows it, but the milestone's progress counts those tasks as done. Leave the note in place if you edit the file by hand.

Each review also logs figures to `_Tentacles/Reports.md`: the tasks you completed and those still open, overdue tasks, active projects with nothing finished, how much of your Plan got done, and the wins you logged. [Read your report and save it](#read-your-report-and-save-it) shows how to read them.

There's no screenshot of this step. The Wins box is at the bottom of the Review page.

## Plan the next work period and submit your focuses

Open **Plan**. The top boxes list everything that hasn't been assigned yet: tasks in your active Milestone projects, tasks and status-tagged lines in your tentacles, and tasks under a contact or event in Networking. The small arrow on any box on this page collapses it.

- Beside each box's title, in small text, is the file its tasks come from, such as `Projects/+TIDE_Deep_Water_LP/Deep Water LP.md`.
- A project with a timeframe that includes today is outlined and tagged **Suggested**.
- A task that's the last one unfinished in its milestone is outlined too.

[[IMAGE#Screenshots/33-PlanScreen.png]]

Subtasks are indented under the task they belong to. Selecting a task brings its subtasks along with it, and removing it from the Focus takes them out too, though you can still add or remove a subtask on its own. If a subtask's parent isn't in the same list, it says **Subtask of** that task.

Select tasks to move them into **Focus** below, then set a status and priority for each. Anything already assigned is in the Focus automatically. When you're happy, select **Submit focus**.

[[IMAGE#Screenshots/34-FocusChosen.png]]

## Observe new highlighted todos relevant to your focus

Your plan is saved in `_Time_Management/Plan.md`, and can be read back on the **History** tab of the Plan page. The Todos list now outlines items according to your latest plan:

- **Purple:** the plan names this task or its milestone.
- **Cyan:** the plan includes this project or tentacle.
- **Pink:** the task's project isn't active.

[[IMAGE#Screenshots/35-CurrentFocusHighlights.png]]

## Keep ideas in the Incubator

The **Incubator**, near the top of the left menu, holds ideas that aren't projects yet. Select the plus button beside **New idea** and enter a title, the tentacle it's for, any projects it depends on (and which of their milestones), and some notes. Ideas are kept in `_Incubator.md` in your entity's folder.

[[IMAGE#Screenshots/63-Incubator.png]]

Each idea has two buttons:

- **Promote to Project** asks when it will run and who owns it, and which projects folder to use if you have more than one. It then creates the project with your notes in it, and opens it.
- **Archive Idea** puts the idea aside after asking.

[[IMAGE#Screenshots/64-PromoteIdea.png]]

Either way the idea leaves the page, but stays in the file.

Double-click an idea's name, its project dependency or its notes to change them. The name and notes are edited as they're written in the file, so the name includes the tentacle's ID and the notes include the dependency line. The **Raw** tab shows and edits the whole of `_Incubator.md`, including ideas already promoted or archived.

## View the timeline

The Timeline is on the Dashboard's Overview tab. Projects are graded through the colours of their milestones, and a project with no milestones is shown as `N/A` in the key. The tick boxes above it show or hide **Active** and **Inactive** projects, **Archive** ones while `SHOWARCHIVED` is ticked, and the **Deadlines**, **Bookings** and **Releases** lines. **Group by** puts the projects under a heading for each tentacle at the level you choose: **Parent** for your top-level tentacles, **Child** for the ones under them, or **Grandchild** for the ones under those. A project belongs to the group of its tentacle's parent, child or grandchild at that level, or to its own tentacle if that's higher up. Groups follow the order of your tentacles in the menu, with any project whose tentacle isn't known under **Other**. **None** shows the projects without groups. Archived projects are green, the complete colour. **3 months**, **6 months** and **12 months** zoom the chart in and out. Drag the small bar under the chart to make it taller or shorter, and double-click the bar to put it back. As you scroll sideways, rows with nothing within two months of the dates on screen are hidden, so the chart stays a sensible height however many years it covers. An event's application deadline is a cyan line while it's Proposed. Its date is purple once it's Booked, and grey while Proposed or Applied. Declined events don't show. An event of several days has a line at each end, with a paler band between. Every record in a catalog with a **Release date** is a green line, the complete colour, on that day. Point at any bar or line to see a card about it: a project's dates and progress, an event with a link to open it, or a release's cover, title and date with a link to it in its catalog. The Deadlines and Bookings lines go while Events is switched off, and Releases while Catalogs is. Where one item depends on another, it sits underneath with an arrow joining them. The arrow runs from the end of the first item to the first timeframe of the dependent one that starts on or after that end date, or, if it has none, to the latest one that starts before it. A dependency on certain milestones starts from the timeframe for those milestones, and an arrow is gold, the caution colour, while it's still waiting and green, the complete colour, once what it waits for is complete. See [Make one project depend on another](#make-one-project-depend-on-another). A project with more than one timeframe has an arrow from each of its bars to the next. Point at a timeframe to hide every arrow except those joined to it, and those joined to the timeframes at their other ends, so you can follow its own dependencies. Select a bar to change that timeframe, just as with the pencil beside it on the project's page, or select the project's name to open it.

[[IMAGE#Screenshots/38-TimelineView.png]]

Pointing at a release shows its card:

[[IMAGE#Screenshots/89-TimelineCard.png]]

At **12 months** you can see a whole year at once:

[[IMAGE#Screenshots/73-TimelineZoom.png]]

## Create a new tentacle

A tentacle can have tentacles of its own, for parts of it such as an artist or a department. On your tentacle's page, select the plus button in front of the last row of names, and enter a name and an ID. **Under** says which tentacle it belongs to, and starts on the one that's open. The plus button in front of the top row adds a new top-level tentacle instead, with **Under** set to **None (top level)**. The plus buttons all line up on the left, in front of the names.

[[IMAGE#Screenshots/39-NewSubEntity.png]]

It gets its own tab with its own tasks, notes and files.

[[IMAGE#Screenshots/40-NewEntityView.png]]

Each tentacle's ID is shown on its Overview. To change its name or its ID, select **Rename** at the top of its page. You can change either or both. Everything that names it changes to match, so no task or link is lost:

- **A new ID** renames its folder and every project folder that starts with it (so `+TIDE_Deep_Water_LP` becomes `+SURF_Deep_Water_LP`), and the ID at the start of those projects' titles. It also updates links such as `[[TIDE]]` or `[[TIDE Deep Water LP]]`, Project Dependencies, archive and incubator entries, your Review agenda, catalogs and the Inventory, and the tentacles under it.
- **A new name** renames its main file and its title, and updates your Plan, so your current focus still highlights its tasks.

To stop using a tentacle, select **Archive** at the top of its page. It's taken out of the dashboard, and its folder is moved into `_Tentacles/_Archive`, with a note of its row in `Archived Tentacles.csv` there so you can put it back by hand. Its own tasks no longer appear. A tentacle with tentacles under it can't be archived until they are. Any projects that belonged to it are listed on **Compatibility**: choose **Move to** another tentacle (which renames the project's folder and title, and updates links to it) or **Archive the project**, then select **Fix issues**. Inventory lines from before keep its ID, as a record.

## Turn a list in your notes into tasks

A status only counts in a task list or a milestone. Written anywhere else, such as `QUACKEN Fix the lamp` in your notes, it's just text, and Compatibility lists it so you can move it. To turn a list of tick boxes in your notes into tasks, give them a Scratchpad block of their own, such as **Lighthouse repairs**, then select **Make task list** beside its title.

[[IMAGE#Screenshots/41-MakeTaskList.png]]

The block moves to the Overview as a task list, with a plus button of its own. Its tasks can now be given a status and a priority, and appear in your Todos list. **Move to Scratchpad** turns it back into an ordinary block.

[[IMAGE#Screenshots/42-NewTaskList.png]]

## Add a new contact

Open **Contacts** in the left menu. Select the plus button beside **New contact** and enter a name. Then open its card and double-click any field to fill it in.

The page has two tabs at the top, beside Scratchpad and Raw: **Contacts**, where it opens, and **Leads**, for people and places you haven't worked with yet. Both work the same way, and both are kept in `Contacts.md`, under the headings `## Contacts` and `## Leads`. On the Leads tab, the plus button adds a lead instead, and the heading is added to the file the first time. A link to a lead, such as `[[Contacts#Shelly Conch]]`, opens the Leads tab, and a lead's tasks show in your Todos like a contact's.

Contacts are listed by name, and each card starts folded to its name, unless it's flagged for review. Select the arrow beside a name to open or close it. A card stays as you left it until you leave the page. Type in **Search contacts by name** to narrow the list as you type, and select **A–Z** to switch to **Z–A** and back. Each browser remembers the order. Long lists show 50 to a page, with page buttons underneath. A link to a contact, from an event or the Todos list, opens its card, on whichever page it's on, even if it's folded or the search would hide it.

A contact's or event's **Tasks** work like a task list on a tentacle: select the plus button beside **Tasks** to add a task, press **Tab** to make it a subtask, drag a task by its dots to move it, and double-click a task to change its text.

[[IMAGE#Screenshots/43-Contacts.png]]

[[IMAGE#Screenshots/90-ContactSearch.png]]

## Add a new event

Open **Events** in the left menu and select the plus button beside **New event**, then enter a name. Double-click the fields on the card to fill in the artist, venue, contact, details, payment and tasks.

- **Application Deadline** and **Event Date** have a plus button, or a pencil once they're set, that opens a calendar. Give an Event Date an end date too if the event runs over several days.
- **Booking Status** says how far the event has got: **Proposed** (where a new event starts), **Applied**, **Booked** or **Declined**. Choose it from the dropdown on the card. The card gets a light blue border once you've applied, a purple one once it's booked, and a red one if it's declined, the same colours as on the Timeline.

[[IMAGE#Screenshots/65-EventDates.png]]

Use the filters at the top, **All**, **Proposed**, **Applied**, **Booked** and **Declined**, to see events at each stage. Events fold, search and page like contacts. Their sort button starts on **By date**, and switches to **A–Z** and **Z–A**.

[[IMAGE#Screenshots/66-EventFilters.png]]

Events are listed under **Upcoming Events**, soonest first, and move to **Past Events** once their date has gone by. Headings in the file don't change this. If your events have dates you typed yourself, open **Compatibility > Events** and use **Fix issues** to turn them into dates the calendar understands. Events from before Booking Status, with **Application Submitted** and **Booking Confirmed** instead, are listed there too, and Fix issues gives each its Booking Status: not applied is Proposed; applied but not booked is Applied while the event is still to come, or Declined once it's over; and booked is Booked.

## Link a contact in an event and vice versa

Double-click a field and type the name of the other entry in double square brackets. In an event, you might link to the contact like this:

[[IMAGE#Screenshots/44-LinkingContacts.png]]

After saving, it becomes a link that opens that entry and outlines it. To link the other way, type `[[Events#The Name Of The Event]]` in a field on the contact's card.

## All the ways to link

These work anywhere you can write notes:

- `[[Contacts#Name]]` links to a contact.
- `[[Events#Name]]` links to an event.
- `[[Contacts#Name|the text to show]]` links with your own wording. This works for every kind of `[[ ]]` link.
- `[[#Name]]` looks for that name on the Networking page you're on, then the other one.
- `[[ID]]` opens that tentacle's page, for example `[[INK]]`.
- `[[ID#Tasks]]` opens that tentacle's task list. Use the heading of any of its task lists.
- `[[ID#Any other heading]]` opens that tentacle's Scratchpad at that section.
- `[[ID Project Title]]` opens that project, for example `[[TIDE Deep Water LP]]`. It's the project's name, as used for a Project Dependency.
- `[[ID Project Title#Milestone]]` opens the project's Overview at that milestone, and `[[ID Project Title#Any other heading]]` opens its Scratchpad at that section.
- `[[IMAGE#covers/shallows.svg]]` shows an image from the entity's own `_Images` folder.
- `[the text to show](https://example.com)` links to a website, and a web address written out in full becomes a link by itself.

A few details:

- Capitals don't matter in a name, but a tentacle's ID has to be exact.
- A name also finds a heading that adds something in brackets, so `Pearl` finds `Pearl (Photos)`.
- A link that doesn't match anything is left as plain text.

**Project Dependency** is written a little differently. It's the name of a project without its status sign or underscores, such as `TIDE Deep Water LP`. Several are separated by commas, and any milestones a dependency is limited to go after its name in brackets, separated by semicolons, like a timeframe's: `TIDE Deep Water LP (Mix and master; Release), SHOP Merch Restock`.

## View the options page

Open **Options** at the bottom of the left menu. The **General** tab holds:

- `DATEFORMAT`: how dates are shown and typed. They're always stored as `YYYY-MM-DD`.
- `ROUNDUP`: how many days between each Review and Plan.
- `PROJECTS`: the folders that hold projects, separated by commas.
- `SHOWARCHIVED`: tick it to keep archived tasks visible on project and tentacle pages.
- `SYNCCONFLICTS`: tick it to be warned about Syncthing conflicts, as described in [Work together as a team](#work-together-as-a-team).
- `MULTIUSER`: tick it to log in and keep a Changelog of who changed what, as described in [Work together as a team](#work-together-as-a-team).
- `ARCHIVEMODE`: what the **Archive** button on a project does, as described in [Archive a finished project](#archive-a-finished-project).
- `THEME`: the colours of every page. **DARK**, the default, is the usual purple theme on a dark page. **LITE** is the same on a pale page, **MONO** is black on white with a few colours kept for what needs attention, **CYAN** is cyan on black, and **NEON** is neon pink on black, like a retro computer terminal, with its own bright colour for each status and priority. A thin line divides each task from the next in every task list, whatever the theme. **CUSTOM** uses your own colours from the **Colours** tab, described in [Customise your dashboard colours](#customise-your-dashboard-colours).
- `CORNERS`: **ROUND** gives boxes, buttons and labels rounded corners, and **SQUARE** makes them square. Round icons stay round.
- `CONTACTS`, `EVENTS`, `CATALOGS`, `FINANCEINVENTORY` and `TIMEMANAGEMENT`: untick any part of the dashboard you don't use to hide it, as described in [Hide parts of the dashboard you don't use](#hide-parts-of-the-dashboard-you-dont-use).

Each entity has its own options, so one can use a different theme, date format or set of pages from another.

[[IMAGE#Screenshots/45-Options.png]]

## Hide parts of the dashboard you don't use

Five tick boxes on the **General** tab of **Options** show or hide whole parts of the dashboard. They're all ticked to begin with. Unticking one only hides things: none of your files are changed, and ticking it again brings everything back as it was.

[[IMAGE#Screenshots/91-FeatureSwitches.png]]

- **CONTACTS**: the Contacts page and its menu link, and the tasks of your contacts in the Todos list, the Plan and the Review.
- **EVENTS**: the same for the Events page, plus the Deadlines and Bookings lines on the Timeline, their cards on the review agenda, and the Events page of Compatibility.
- **CATALOGS**: the Catalogs pages and menu group, the Releases on the Timeline, and the Catalogs card on the review agenda.
- **FINANCEINVENTORY**: the Finances & Inventory pages and menu group, and the Inventory page of Compatibility.
- **TIMEMANAGEMENT**: the Review and Plan pages and their menu group with its counts, the Next review, Next plan and Current plan on the Dashboard, and the **Agenda** tab on this page.

A hidden page can't be opened from an old link or bookmark either: it goes to the Dashboard instead. Done tasks in a hidden Contacts or Events file aren't archived by a review until it's shown again.

In the examples, Eight Arms Studio has **CATALOGS** unticked, as a design studio doesn't put out releases.

## Add a new projects directory

To keep a separate set of projects, such as merchandise, add a name to `PROJECTS`, separated by a comma, and select **Save**. It gets its own section in the left menu.

Then create a folder with exactly that name, next to your `Projects` folder. Until you do, Compatibility reports it as missing, as shown in [Review project compatibility](#review-project-compatibility).

[[IMAGE#Screenshots/46-NewProjectsDirectory.png]]

The **Task Management** tab sets the status names you can give tasks, in a list for each kind: **Awaiting Assignment**, **Assignees**, **Waiting for review**, **Complete** and **Archived**. Use a list's plus button to add a status of that kind, double-click a value to change it, and the minus button to remove one. To move a status to another list, remove it and add it again there. A list with nothing in it uses a built-in status named after its kind. **Next status** decides what a status moves to when you select it.

[[IMAGE#Screenshots/47-CustomStatuses.png]]

## Add new project leaders

On the **Leaders** tab, select the plus button and enter a name. Leaders can then be chosen as the leader of a project.

Tasks are assigned using statuses, so if you'd like to assign tasks to the new person too, add a status with their name to the **Assignees** list on the Task Management tab.

[[IMAGE#Screenshots/48-NewProjectLeaders.png]]

## Customise your dashboard colours

The **Colours** tab lists every colour the dashboard uses and what it's for. They're named after what they mark rather than how they look, such as **complete**, **caution** and **alert**, so a name still makes sense whatever colour you give it. Your colours are used while `THEME` on the **General** tab is **CUSTOM**; pick one of the other themes to use a ready-made set instead. Double-click a colour and enter a 6 character hex value, such as `#00ff6a`. The change shows straight away. One colour often has several uses, and changing it changes them all.

The colours starting `print-` are only used when you print a generated report, described in [Read your report and save it](#read-your-report-and-save-it), so it comes out as dark text on white paper.

[[IMAGE#Screenshots/49-CustomColours.png]]

## Set up a review agenda

The **Agenda** tab on the Options page lists the things you want to go through at every review. Use the plus button to add one, double-click a value to change it, and the minus button to delete one.

Choose a **Type** for each item. A **text** item is a reminder, such as `Check the shop orders and stock`, typed into **Item**. Text items are all listed together on one card called **Additional Agenda Items**, and links like `[[INK]]` work in them.

**REVIEW** and **REVIEW_ALL** are rules, and each gets a card of its own. For these, **Item** is a dropdown of what to review. With **REVIEW** it lists:

- **Dashboard**, a link to the Dashboard's Overview.
- Each tentacle, by its ID.
- Each project, by its tentacle's ID and its title.

With **REVIEW_ALL** it lists:

- **Top-level tentacles**: every top-level tentacle.
- **Tentacles**: every tentacle below the top level, or **Tentacles of INK** for only those under INK.
- Each projects directory from your options, such as **Projects**: every project in it.
- **Active** and **Inactive**: every active or inactive project.
- **Scheduled**: the projects with a timeframe running today.
- **Deadlines**: the events still waiting for an application, with their deadlines.
- **Bookings**: the upcoming events that are booked.
- **Incubator**: the ideas waiting in the Incubator.
- **Catalogs**: each catalog, with how many records it holds.

The Deadlines and Bookings cards are left off the Review page while Events is switched off, and the Catalogs card while Catalogs is, though they stay on this list.

Changing the Type of a rule picks the first item in its new list, which you can then change.

[[IMAGE#Screenshots/84-AgendaOptions.png]]

On the Review page, each project or tentacle on a card opens in the same overlay, with **Mark as reviewed and close**. So do the events on **Deadlines** and **Bookings** cards, which sets the event's own review date. Ones reviewed since your last logged review are dimmed and show the date, so you can see how far you've got. A catalog opens in the overlay too, with just **Close**. Ideas go to the Incubator, and Dashboard to the Overview. Selecting an additional agenda item's row ticks it.

Each card, and each text item, has a tick box to mark it done. The ticks are saved in the file's **Checked** column, which isn't shown on the Agenda tab, and they're all cleared when you submit the review.

[[IMAGE#Screenshots/85-AgendaReview.png]]

## Review project compatibility

Under **Compatibility** in the left menu, the pages check your tentacle, project, event and inventory files, and the dashboard's own core files, are in the format the dashboard expects. An orange number beside each page says how many boxes it lists, and it goes away once there are none. Each problem is coloured by what can be done about it:

- **Accent colour:** a missing field, heading or tentacle file. Select **Fix issues** to add it automatically.
- **Pink:** something you need to change by hand. This example is a directory listed in Options that doesn't exist yet.
- **Orange:** a file or folder that isn't where it's expected to be, or markdown with no clear purpose.

**Fix all issues**, at the top of each page, runs Fix issues on every box in turn, using whatever each box's dropdowns say. Boxes that still need you are left listed.

Fix issues only ever adds what's missing and leaves everything else alone. Where it needs a choice, the box has a dropdown:

- **Main file:** a project with no markdown file named after its title. Choose the file that should be the main one, and Fix issues renames it after the project.
- **Leader:** a project whose Leader is missing, empty or not in your leaders. Choose who leads it, or leave it for now.

Projects and archive entries made before tentacles call their leader **Owner**. The dashboard no longer reads **Owner** as the leader, so they're listed as **Owner should be Leader**, and Fix issues renames the field, keeping who it names.

On the **Events** page, Fix issues changes dates you typed yourself, such as `25.07.26` or `11-13.09.26`, into calendar dates. It also adds any missing Application Deadline, Event Date and tick box fields. A date with something else after it, such as a time, is listed for you to change on the Events page.

[[IMAGE#Screenshots/50-ProjectCompatibility.png]]

[[IMAGE#Screenshots/67-CompatibilityEvents.png]]

The **Core files** page lists files and folders the dashboard relies on that have been given a new name. The folder of tentacles in each entity was called `_Entities`, and is now `_Tentacles`, and the folder behind the Options page was called `_Labels`, and is now `_Options`. The list of tentacles was called `Owners.csv`, and is now `Tentacles.csv`. The Leads page is now called **Contacts**, so contacts still in `_Networking/Leads.md` are listed too. The dashboard doesn't read the old names, so until they're renamed your settings, tentacles or contacts won't show. Fix issues renames them. Close anything that has the folder open first. `Leads.md` keeps its change logs, and Leads becomes Contacts in its `#` title. If both names exist, move anything you still need into the new one and delete the old one yourself. Old `[[Leads#Name]]` links no longer open Contacts. Core files also lists an old `TASKLISTS` setting, which used to name the task list headings. Fix issues marks those headings as task lists in all your project and tentacle files and removes the setting.

[[IMAGE#Screenshots/87-CoreFiles.png]]

## The directory structure and naming conventions

Your files are organised like this:

[[IMAGE#Screenshots/51-DirectoryStructure.png]]

- `entities.csv`: the list of your entities.
- `_Dashboard`: the dashboard's own code.
- `_Images`: this guide's pictures and the logo, shared by all your entities. Each entity also has its own `_Images` folder for the pictures in its notes and catalogs.
- `Inkwell`, `EightArms` and so on: a folder for each entity, holding everything below.
- `_Tentacles`: a folder per tentacle, named after its ID, with tentacles inside their parent, and `Reports.md`.
- `_Options`: the settings files behind the Options page, including `Tentacles.csv`.
- `_Networking`: `Contacts.md` and `Events.md`.
- `_Catalogs`: a CSV file per catalog, named with its tag and name, such as `INK_Inkwell_Records.csv`. [Keep a catalog of your releases](#keep-a-catalog-of-your-releases) shows how to use them.
- `_Inventory`: your suppliers, materials, products, recipes and transactions, from [Keep track of your inventory and money](#keep-track-of-your-inventory-and-money).
- `Projects`, and any other directory in `PROJECTS`: a folder per project, and `_Projects.csv`, which lists them all and whether each is active.
- `_Images`: the pictures in this entity's notes and catalogs, such as its release covers.
- `_Time_Management`: `Review.md`, `Plan.md` and the review agenda, `AgendaItems.csv`.
- `_Incubator.md`: your ideas, from [Keep ideas in the Incubator](#keep-ideas-in-the-incubator).
- `_Archive.md`: the details of archived projects, from [Archive a finished project](#archive-a-finished-project).
- `_Task_Archive.md`: the tasks each review takes out of your files, from [Document your wins for this period](#document-your-wins-for-this-period).

A project's folder name holds its status, its tentacle and its title:

[[IMAGE#Screenshots/52-ProjectFolder.png]]

- It starts with `+` for an active project or `-` for an inactive one. This is only used until the project is listed in `_Projects.csv`, which happens the first time you open it or its projects list. After that, the tag beside its title changes the list, and the folder keeps its name. If the two disagree, a yellow note under the tag says so, with a button to change the list to match the folder.
- To archive a project, rename its folder to start with the date, such as `2026-11-30_TIDE_Deep_Water_LP`.
- Next comes the tentacle's ID, then an underscore, then the title with underscores for spaces.
- The main markdown file inside is named after the title, such as `Deep Water LP.md`. If there isn't one, the dashboard uses the first file alphabetically and Compatibility asks which file it should be.

A tentacle's file is `_Tentacles/ID/Name.md` in its entity's folder, using the ID and name from setup.

## Create a new markdown file within a tentacle or project

A project or tentacle can hold more than one markdown file. To add one, select the plus button on the row of file tabs, which is above the content. The new file opens straight away with the fields and headings it needs.

You can also put a markdown file in the folder yourself, using any text editor.

[[IMAGE#Screenshots/53-NewMarkdownFile.png]]

Each file then gets its own tab, on every tab of the page, with the main file first.

[[IMAGE#Screenshots/54-NewMarkdownView.png]]

A file you add to a project doesn't need any of the dashboard's fields or headings, and Compatibility leaves it alone. In a tentacle's folder it's listed as **Unknown markdown**, but that's only a reminder that it doesn't use them. It still works. Other folders inside project and tentacle folders are never listed, so you can keep your working files there.

## Read your report and save it

Each time you submit a Review, a few figures are added to `_Tentacles/Reports.md`. Open **Dashboard** in the left menu and choose the **Report** tab to see them over time.

[[IMAGE#Screenshots/55-DashboardReport.png]]

The tiles along the top show the latest figures, with an arrow for how each moved since the review before. Green means the change is good, and pink means it isn't.

- **Tasks completed:** finished since the review before.
- **Reviews to clear open tasks:** how many reviews it would take to finish every open task at your recent pace, allowing for how much of your plan you actually get through. If your pace alone says 1 review but your plan follow-through is 20%, it says 5.
- **Plan follow-through:** how many of your Plan's focuses got done, such as `3 of 4`.
- **Stalled projects:** active projects where nothing was finished.
- **Overdue tasks:** open tasks past their deadline or scheduled date.
- **Review streak:** how many reviews in a row you've done on time.

**Task flow** shows each review as a column. The tasks you finished are green at the bottom, and the tasks still open sit above them, split into assigned, waiting and unassigned. The pink line is how many were overdue. Point at a column to see its numbers.

Below it, **Plan follow-through** shows how much of each Plan got done, and **Wins logged** how many wins you wrote down. The **Every report** box at the bottom opens a table of every figure.

[[IMAGE#Screenshots/56-ReportCharts.png]]

Select **Generate report** to save the Overview and Report as a single file, named with today's date. Your browser saves it like any download.

[[IMAGE#Screenshots/57-GenerateReport.png]]

The file opens in any web browser, even with the dashboard closed, so you can keep it or send it to someone. Printing it, including to PDF, gives dark text on white paper.

[[IMAGE#Screenshots/58-ReportDocument.png]]

## Keep a catalog of your releases

A catalog is a table of things you put out, such as releases or products. Under **Catalogs** in the left menu, select **All catalogs**. Each catalog is listed with its tag and how many records it holds, and also appears in the left menu.

[[IMAGE#Screenshots/59-Catalogs.png]]

Select the plus button beside **All catalogs**, type a name and check the tag. The tag is 2 or 3 letters, suggested from the name, and starts every catalog number. Select **Create catalog** and the new catalog opens.

[[IMAGE#Screenshots/60-NewCatalog.png]]

A catalog starts with the columns **Catalog #**, **Image**, **Tentacle**, **Title**, **Medium** and **Release date**. Double-click any value to change it, and use the minus button at the end of a row to delete a record. The tentacle (or **Owner**, as in the example) is chosen from a list of your tentacles, and links to its page. Dates have a calendar button beside them, as everywhere else.

[[IMAGE#Screenshots/61-CatalogTable.png]]

To add records, select the plus button beside the table. A blank record opens with the next catalog number filled in, such as `INK005`.

1. Type into the first box, and press Tab to move to the next. Choose the image and the tentacle from their lists, and the date from the calendar or by typing it.
2. Press Return to save the record. Another blank record opens, so you can keep adding.
3. Press Escape when you're done.

[[IMAGE#Screenshots/62-CatalogAdd.png]]

To show a picture, put it in the entity's own `_Images` folder, then select the **Image** box: it lists the pictures there, and pointing at a folder, such as `covers`, opens its pictures beside it. Choose **No image** to clear it. The picture is saved as its name in double square brackets, such as `[[IMAGE#covers/shallows.svg]]` for `_Images/covers/shallows.svg`, which you can also write by hand. Each **Release date** is shown on the Timeline, with the record's picture and a link back to it when you point at it.

Each catalog is saved as a spreadsheet file in the `_Catalogs` folder, so you can also open it in any spreadsheet program. Columns you add there appear in the dashboard too.

## Keep track of your inventory and money

Under **Finances & Inventory** in the left menu, after the **Financial Overview**, are seven tables, each a spreadsheet file in your entity's `_Inventory` folder:

- **Transactions:** money and stock coming in and going out.
- **Products:** what you make or sell, and which tentacle each belongs to.
- **Materials:** what you buy to make things, and who supplies each.
- **Suppliers:** who you buy from, with links to their shops. Each has a **Type**: **Material** for those you buy materials from, **Product** for those you buy finished products from, or **Service**, such as your web host. Only Material suppliers are offered on Materials, and only Product suppliers on Products. A transaction can name any supplier, in its **Supplier ID** column, and a transaction of several lines from different suppliers shows **Mixed** until you open it.
- **Recipes:** what goes into each product, and how many of each.
- **Director accounts:** money each director has lent the business or taken out of it.
- **Revenue shares:** the share of a release's sales you owe someone, such as its artist.

They only show while Finances & Inventory is switched on in Options.

They work like a catalog. Select the plus button beside a table's title to add a row: the ID and today's date are filled in, and the boxes with a list, such as a material's supplier, offer what's already in the other tables. Press Return to save it and start another, and Escape when you're done. Double-click any value to change it, and use the minus button at the end of a row to delete it. Something another table uses, such as a supplier with materials, can't be deleted until nothing uses it.

On **Transactions**, money in is a positive Amount and money out a negative one, such as `-34.32` for a delivery of materials. A positive Quantity is stock coming in, and a negative one stock going out, so selling one product is `-1`. Choose **Material** or **Product** as the Type to say what the line is for, or leave it blank for money only, such as postage. For money from downloads or streams, choose **Digital**, leaving Item and Quantity empty. **Release** lists the numbers in your catalogs: choose the one a sale is for, so it counts towards that release. For a payment that repeats, such as rent or a subscription, choose **Monthly** or **Annual** and name it in **Notes**, such as `Studio rent`, leaving Item and Quantity empty. Mark a line **Pending** until the money or the stock has actually arrived. A transaction can have several lines, such as a sale and its postage. A transaction like that is shown as one row with the total of its lines, the first note and "(+ 1 more)". If its lines cancel out, such as a fee you collect and pass straight on, the row shows the money that went through it in orange instead of £0, as it isn't income. Click the row to open it and see each line under the total; click it again to close it. The plus button on a transaction's row adds another line to it, and its minus button deletes the whole transaction, after asking. Once it's open, the minus button on a line deletes just that line. Recipes work the same way, with one line for each material or product a recipe uses: a recipe is shown as one row with its product, how many items it has and what it costs in all, and clicking it shows each item with its own cost.

[[IMAGE#Screenshots/93-Transactions.png]]

When a monthly or annual payment is due within the next seven days, a faded copy of it waits at the top of Transactions, with the status **Estimated** and the date it's expected (point at it to see which transaction it comes from). Once it has gone through, select its plus button: it's added as an approved transaction dated today, and the estimate goes until the next one is due. Each payment is matched by its tentacle and its Notes, and the next is due a month (or a year) after the latest line with them. To stop one, change the Type of its latest line to blank. A monthly payment that still isn't added 6 weeks after its last one is taken as stopped, and an annual one 6 weeks after it was due, so its estimate goes. In the example, the studio rent and the distribution fee are due in the first week of December.

Each kind of ID has its own colour, matching its name in the menu: suppliers in orange, products in the project colour, materials in yellow, recipes in pink and transactions in the accent colour, with tentacles in the tentacle colour. Select a tentacle, supplier, product or material to go to it.

Every table shows the newest rows first, 50 to a page, with page buttons underneath. Select the **Date Added** heading to show the oldest first instead. On Materials you can also sort by **Supplier**, and on Suppliers by **Supplier ID**. Type in the box under **Name** (or **Supplier** on Materials) to search the whole table, not just the page you're on. Dates have a calendar button beside them, and a **Notes** value can hold links written as on project pages, such as `[[TIDE Deep Water LP]]` or `[[Contacts#Coral Reyes]]`. On Transactions, the buttons above the table show or hide credits, debits, materials, products, digital, recurring (monthly and annual) lines, other lines (with no Type), approved and pending lines, and are remembered until you change them.

Each material shows what it cost per item at its last order, how many you have, and how many are on order. Each product shows what it costs to make, from its recipe and those latest prices, and how many you have. Give a product a **Sale Price** and it also shows the **Profit per sale**: the sale price less what it costs to make, with how much of the sale price that is in brackets, in red if you'd lose money on each one. **Potential** is what the product's stock would sell for, and **Available to produce** is how many more you could make from the materials you have. When there's none in stock and none on order, the stock, available to produce and on order figures turn yellow if more could be made, or red if not. In the example, the Deep Water LP has none in stock but 30 could be pressed, and the Lantern cassettes have sold out with no shells left to make more.

[[IMAGE#Screenshots/94-Products.png]]

The Overview's chart can also show a projection: select **Projection** above it and the overall line carries on as a dashed line for the next six months. Each month takes the money in and out from the same month last year, then adds 10% of your average monthly profit over the last six whole months (as money in), or 10% of your average loss (as money out), then every monthly and annual payment falling due that month. Point at a projected month to see which month of last year it's based on and what was added. Outline bars show each projected month's money in and out, and each tentacle you show carries on too, more faintly. Making products doesn't use up materials by itself: add a material line with a negative Quantity when you use them.

Select **Financial Overview** to see the money in and out, your financial health (money in minus money out) with a chart of how it has changed over the last 3, 6 or 12 months (choose with the buttons beside its title; a faint straight line across the whole chart shows the overall trend over those months, as a rough forecast; the thick line is the total, and each thinner line is one tentacle: solid for top-level tentacles, dashed for the level below and dotted for the level below that, with any deeper tentacles counted in their parent's line, and behind them green bars rise for the money in each month and red bars fall for the money out; point at the chart to see the figures for a date and its month, and select a name above the chart to show or hide its line; at first only the overall line and its trend show, and the bars are the overall money in and out while the overall line shows), the same for each tentacle with and without the tentacles under it, and for each product what it costs to make, how many were made and sold, the money spent on its materials, the money it has brought in, and its profit (the money brought in less the money spent on materials, in green or, when it has lost money, red). Only approved lines count. Pending ones are shown underneath, and the figure in brackets under your financial health is what it would be once everything pending is settled.

[[IMAGE#Screenshots/95-FinancialReport.png]]

**Top releases**, under the tentacles, shows the three releases from your catalogs that have made the most from sales, with their digital sales, physical sales and total income. A physical sale is an approved **Product** line with money coming in and stock going out, so a free promo copy doesn't count. If its Release is blank, it counts for the product's own number when that's in a catalog. A digital sale is an approved **Digital** line with money coming in and a Release.

### Director accounts

When a director puts their own money into the business, or takes some out, add them on **Director accounts**, then record the money on **Transactions** with the Type **Director-** followed by their ID, such as **Director-D001** (it's in the Type list), leaving Item and Quantity empty. Money they put in is a positive Amount, and money they take out a negative one.

Each director shows what they've **Deposited** and **Withdrawn**, with the larger of the two in yellow, and their **Total owed**: what they've put in less what they've taken out, in orange until it's back to £0. While the business owes a director money, it's counted as pending money out on the Financial Overview; while a director owes the business, as pending money in. The Overview lists every director whose account isn't settled under **Directors**. Click a director to see every transaction that paid money in or out for them, newest first, with all the lines of each, such as a bank fee on a repayment; click again to close it. Select a transaction's ID to go to it on Transactions. In the example, Quacken lent the label £1,200 for the Deep Water pressing and has had £400 back, so £800 is still owed.

[[IMAGE#Screenshots/98-DirectorAccounts.png]]

### Revenue shares

To share a release's sales with someone, add a row on **Revenue shares**: the release's **Catalog ID**, who it goes to (**Recipient**), and their **Physical Share** and **Digital Share** as percentages, such as `50%`. Its **Date Added** is when the deal starts, and an **Expiry Date**, if it has one, when it ends: only sales between the two count.

Its **Earned** column is the recipient's share of each approved sale of that release, after taking off the sale's part of the costs in the same transaction, such as postage and card fees (lines with no Type or Release). So a £10 CD sold with £2 postage and £0.50 in fees earns a 50% share £3.75. A transaction with several releases shares its costs between them by how much each brought in. When you pay the recipient, add a transaction with the Type **RevSplit-** and the share's ID, such as **RevSplit-RS001**, and a negative Amount: it shows under **Paid**, and **Owed** (earned less paid, in orange until it's £0) counts as pending money out on the Financial Overview.

[[IMAGE#Screenshots/99-RevenueShares.png]]

On the Financial Overview, **Top releases** shows each release's revenue shares: what's been paid out, and what's still owed in yellow. In the example, The Tidepools have been paid in full for the first year of Shallows, and Coral Static are still owed part of their Static Bloom share.

A director or revenue share with transactions can't be deleted. On Transactions, the **Directors** and **Rev shares** buttons show or hide their lines.

If your Transactions file is from before the Release column, **Compatibility > Inventory** lists it, and **Fix issues** adds the column.

Select **Report** at the top of the Financial Overview to look at one month on its own. It opens on the last whole month; choose another from the **Month** dropdown, back to six months ago, or this month so far. The Money card shows that month's money in, money out and financial health, each with how much more or less it is than the month before (green when that's good news, red when it isn't). Its chart goes day by day, with one line for the month's financial health, starting at £0 on the 1st, its trend, and a green or red bar for each day's money in or out. For this month, a dashed projection carries the line on to the month's end, worked out as on the Overview. Under it are each tentacle's money in, out and health for the month, every product sold that month with how many and what they brought in, and **Monthly expenses**: the month's money out added up for each supplier, with anything that has no supplier under **Other**, and the month's total highlighted. **Generate report** saves all of it as a single HTML file to keep, send or print, as the Dashboard's report does.

[[IMAGE#Screenshots/92-FinancialOverview.png]]

If a file was made by hand with different column names, or a line looks wrong, such as a purchase written as money in, the **Inventory** page under **Compatibility** lists it. Fix issues sorts out the column names.

## Work together as a team

Octapu doesn't share files between computers itself. To work as a team, keep the Octapu-System folder in sync with [Syncthing](https://syncthing.net), and run the dashboard on each computer. The **Sync** page in the left menu, and two options on the **General** tab of **Options**, help with this.

### Avoid clashes

A clash happens when two people change the same file before Syncthing has passed either change on. It can always happen while you work on separate copies, so these habits help:

- Before you start, let Syncthing finish, especially if your computer has been off or away from the network.
- Agree who submits the Review and the Plan, as they change files everyone shares.
- Connect Octapu to Syncthing on each computer, as below.

### Connect to Syncthing

This is optional, and each computer is set up separately.

1. In Syncthing, open **Actions**, then **Settings**, and copy the **API Key** on the **General** tab.
2. In Octapu, open **Sync** in the left menu, paste the key and select **Connect**. The address is already filled in for a normal Syncthing.

Octapu then asks Syncthing to send each change as soon as you save it. A light beside **Sync** in the menu shows how things stand: filled green is up to date, filled yellow means other devices are still getting your changes, hollow yellow means someone else's changes are still arriving, and hollow orange means Syncthing is disconnected or has a problem. The key stays on your computer, and is never put in the shared folder.

Before you submit a Review or Plan, rename or archive a tentacle, or archive a project or move it to another tentacle, Octapu checks whether changes are still arriving, no other device is connected or a conflict is waiting. If so it tells you, and you can **Cancel** or **Continue anyway**. Without the connection it can only check for conflicts.

### Settle a conflict

If two people do change the same file, Syncthing keeps both versions and names one of them like `Deep Water LP.sync-conflict-20261117-101500-ABCDEF7.md`. The **Sync** page lists every one, in all your entities and for every markdown and CSV file Octapu uses, and the menu shows how many there are in orange.

[[IMAGE#Screenshots/96-Sync.png]]

With **SYNCCONFLICTS** ticked, a yellow **Sync conflict** box also appears at the top of that project, tentacle, Contacts or Events page. Each box shows how the two versions differ: lines marked − are only in the current file, and lines marked + are only in the conflict copy.

- **Keep current** keeps the file as it is, and deletes the conflict copy.
- **Use this version** replaces the file with the conflict copy, then deletes the copy.

[[IMAGE#Screenshots/70-SyncConflict.png]]

Whichever you choose, both versions are kept in your computer's history, so you can still copy something from the other one. Conflict copies are never listed as files of their own.

### Get back an earlier version

Octapu keeps every version it sees of your markdown and CSV files for 90 days, including changes made in Obsidian or arriving from another computer while it's running. They're kept on your own computer, outside the shared folder, so each computer has its own history.

- **For a document**, open the **Changelog** tab on its page. Open a version under **Earlier versions** to see how it differs from the file now, then select **Restore this version** to put it back.
- **For any other file**, such as a catalog or the transactions, or one that's been deleted, find it under **File history** on the **Sync** page.

The version you replace is kept too, so a restore can be undone the same way. Recordings, pictures and other files aren't kept, so turn on file versioning in Syncthing for those.

### See who changed what

**MULTIUSER** keeps track of who changed what. With this ticked, everyone is asked to log in the first time they open the dashboard, by choosing their name from **Leaders**. There are no passwords, because Octapu is meant for a team who trust each other. Your name and **Log out** then appear at the bottom of the left menu.

[[IMAGE#Screenshots/68-Login.png]]

The **Changelog** tab on each project, tentacle, Contacts and Events page then also lists every change made to that file through the dashboard, newest first, with who made it, which computer they used, and when. Added text is green and removed text is pink. For a changed line, the old text is shown crossed out in pink, with the new text in green below it.

[[IMAGE#Screenshots/69-Changelog.png]]

### See where you've been tagged

While you're logged in, **Mentions** at the bottom of the Todos list shows everywhere your tag has been written, such as `Ask #Quacken about the van`. Select the name above a mention to go to it. To tag someone, type their tag from **Leaders**, with its `#`, in any task, notes, contact, event, idea, catalog or inventory table.

[[IMAGE#Screenshots/97-Mentions.png]]

Being a project's **Leader** doesn't count as a mention. Finished tasks are faded, and archived projects and tasks, plans and reviews are left out. The Todos filters don't change this list. To clear a mention, take the tag out of the text.

Changes are saved next to each file, such as `Deep Water LP-change.LAPTOP.log`, with one log for each computer so that Syncthing never has two people writing to the same log. Changes are kept for twice the number of days set by `ROUNDUP`. Edits made in other apps, such as a text editor, aren't logged, though they are in **Earlier versions**.

[Archive a finished project](#archive-a-finished-project) describes the Syncthing setup we recommend, which also keeps archived projects off your computers.

## Archive a finished project

When a project is finished, select **Archive** at the top of its page and confirm. Its **Date Closed** is set to today, and it disappears from the Dashboard, the menu, the projects list and the Todos list. A project with a Date Closed always counts as archived. While `SHOWARCHIVED` is ticked, archived projects still appear on the Timeline, in green.

[[IMAGE#Screenshots/71-ArchiveButton.png]]

What else happens depends on `ARCHIVEMODE` on the **General** tab of **Options**:

- **HEADERS**, the default, copies the project's dates, timeframe, dependency and leader into `_Archive.md` in your entity's folder, and leaves the folder alone. You can then move the folder off your computer, to a NAS say, and the record stays. Tick `SHOWARCHIVED` to see **Archive Index** in the left menu, which lists them. Its plus button adds an entry by hand, and the minus button removes one. Double-click an entry's name or any of its details to change it, or use the **Raw** tab to edit the whole file. Other projects can depend on an archived one, which shows in their Project Dependency list.
- **FULL** renames the folder to start with today's date instead. Tick `SHOWARCHIVED` to list them under the **Archived** filter of the projects list.

[[IMAGE#Screenshots/72-ArchiveIndex.png]]

### Our recommended setup with Syncthing

Octapu works best combined with Syncthing, especially in **HEADERS** mode. We recommend keeping the whole Octapu-System folder on a NAS drive or a local server, shared as the primary **Send & Receive** folder. On the NAS only, open the folder's **Ignore Patterns** in Syncthing and add the patterns below. Syncthing never sends a file it's told to ignore, so your computers only ever receive what the patterns allow, and don't need patterns of their own. Don't add them on the computers too. Connect each computer to the NAS rather than to each other, so everything goes through it.

Sync the list of projects, every file of projects whose folder starts with `+`, but only the markdown files of those starting with `-`, to save disk space. Syncthing only sees the folder's name, so after making a project inactive in the dashboard, rename its folder to start with `-` too if you want to save the space. If you have more than one projects directory, repeat these three lines for each, changing `Projects` to its name:

```
!/Projects/_Projects*.csv
!/Projects/+*
!/Projects/-**.md
```

Include all of the system's own files and folders, which start with an underscore:

```
!/_*
```

Finally, ignore everything else:

```
*
```

Keep them in this order, with `*` last, as Syncthing uses the first pattern that matches.

Three Syncthing settings make clashes rarer and losses easier to undo:

- On every device, leave **Watch for Changes** ticked in the folder's **Advanced** settings, so changes are noticed within seconds.
- Check that each computer reaches the NAS directly. A connection Syncthing shows as a relay is much slower, and usually means the NAS's address needs adding or its port opening.
- On the NAS, turn on **File Versioning** for the folder, which keeps old copies of recordings and pictures too.

Once a project has been archived, rename its folder **on the NAS** from `+TENTACLE_ProjectTitle` to the archive date followed by the rest of the name, such as `2026-11-30_TIDE_Deep_Water_LP`. The NAS then ignores it, so it's removed from your computers while the NAS keeps it, along with its record in `_Archive.md`. Don't rename it on your own computer: the NAS would take that as the project being deleted, and wouldn't receive it under its new name.

## Run an Ongoing project

An Ongoing project is for work that doesn't end, such as social media or admin. Choose **Ongoing** as the Project Type when you create it, or switch an existing project with the **Project Type** dropdown at the top of its page.

Its Overview shows the leader and dates, then a box for each of its task lists, starting with **Tasks**. Use a box's plus button to add a task, just as on a tentacle.

[[IMAGE#Screenshots/74-OngoingProject.png]]

Ongoing projects have no milestones, timeframe or dependency, so they don't appear on the Timeline or the Plan page. Their tasks still appear in the Todos list and on the Review page.

## Make one project depend on another

When one project can't start until another is finished, select the plus button beside **Project Dependency** on its Overview and choose the project it waits for. To wait for just part of it, tick the milestones it waits for; leave them all unticked to wait for the whole project. **Add a dependency** adds another project, and the minus button beside one removes it. The list leaves out the project itself and any project that already depends on it. With `ARCHIVEMODE` set to **HEADERS**, archived projects are listed too, marked (archived).

[[IMAGE#Screenshots/75-ChooseDependency.png]]

Each dependency then shows as a link on the Overview, with its milestones after it. On the Timeline the project sits under the first one it depends on, with an arrow from each. A dependency on certain milestones has its arrow start from a timeframe that's for one of those milestones, or, if there isn't one, from a timeframe for the whole project. With neither, it has no arrow. Once everything a dependency waits for is complete, its arrow turns the complete colour (green), as it does for an archived project. So does any arrow leaving a timeframe that's entirely green, including the arrows between one project's own timeframes. Use the pencil to change the list, or remove every dependency to clear it.

## Use the task and milestone menus

Every task has a grey button at the end of its row, in documents and in the Todos sidebar. It opens the task's menu:

- **Schedule** and **Deadline** give the task a date, as in [Assign a task to yourself and select a priority](#assign-a-task-to-yourself-and-select-a-priority).
- **Cancel** strikes the task through and unticks it. It stays in the file but drops off the Todos list and out of your progress counts.
- **Delete** removes the task from the file, after asking, along with its dates and every subtask under it.

[[IMAGE#Screenshots/76-CancelDelete.png]]

A task in a Milestone project's milestone has more choices:

- **Move to** lists the project's other milestones. The task moves to the end of the one you choose, with any subtasks under it.
- **Promote to new milestone** turns the task into a milestone of its own, at the end of the list. Its subtasks become the new milestone's tasks.

**Add child task**, in the grey menu at the end of a task on its own page, opens a blank row nested just under the task, ready to type into. Press Return to save it, and another blank row opens straight below it for the next one, at the same level. Leave the row empty or press Esc to stop. The same goes for a subtask added with the plus button and Tab: Return opens the next row at that depth.

On project and tentacle pages, **Create linked Scratchpad block** adds a Scratchpad block named after the task, and turns the task's text into a link to it. When a block with exactly the task's name is already there, the menu offers **Link to Scratchpad block** instead, which only turns the task's text into a link to it.

[[IMAGE#Screenshots/82-TaskMenu.png]]

The grey button at the top of each milestone card opens the milestone's menu:

- **Promote to new project** makes a new Milestone project named after the milestone, with the same tentacle and leader, and today as its Date Created. Its tasks go under a milestone called **Milestone 1**, and the new project depends on this one. The milestone is then taken out of this project, and the new project opens.
- **Mark all as done** gives every open task in the milestone the first done status.
- **Delete** removes the milestone and everything in it, after asking.

[[IMAGE#Screenshots/83-MilestoneMenu.png]]

## Add an info note

To make a note stand out, start a quote line with `[!info]`, like this:

```
> [!info] Bandcamp takes its fee monthly, so budget for it every month.
```

It shows with an info icon wherever the file is displayed. The text in the file stays as you wrote it.

[[IMAGE#Screenshots/77-InfoNote.png]]

## Find a project quickly

On a projects list, the buttons along the top show **All**, **Active** or **Inactive** projects, each with a count. Type in the search box to narrow the list by title or tentacle as you type.

[[IMAGE#Screenshots/78-FindProject.png]]

## Read your tentacle's tabs

The tabs along the top of a tentacle's page are coloured by how deep each one is, in shades of the theme's purple so they're never mistaken for a status: your tentacle in the raised purple, its tentacles in the tentacle purple, theirs in the accent colour, and grey for anything deeper. The open tab is underlined in its colour.

Each level has its own row. Your tentacle is on the first, the tentacles under it on the second, and the tentacles under the open one on the row below that. The tabs above the open one are underlined faintly, so you can see the way back up.

The fourth box in the summary, **Parent**, links to the tentacle a tentacle belongs to, or says it's at the top level. The folder button at the summary's top right opens the tentacle's folder in your file browser.

Below the summary, a **Timeline** charts this tentacle's own projects, the same way as the Dashboard's. Projects of the tentacles under it are on their own tabs, and there are no event or release lines. Its zoom and **Active**, **Inactive** and **Archive** tick boxes are shared with the Dashboard's.

[[IMAGE#Screenshots/79-EntityTabs.png]]

## Run the dashboard on another port

If something else on your computer already uses port 4173, start the dashboard on another one by setting `PMS_PORT` first:

- macOS and Linux: `PMS_PORT=8080 node _Dashboard/server.js`
- Windows PowerShell: `$env:PMS_PORT=8080; node _Dashboard/server.js`
- Windows Command Prompt: `set PMS_PORT=8080 && node _Dashboard/server.js`

Then open the address it prints, such as `http://127.0.0.1:8080`.

[[IMAGE#Screenshots/80-OtherPort.png]]

`PMS_HOST` sets which network the dashboard listens on. Leave it as it is, so only your own computer can open the dashboard and change your files.

## Add a new entity

An entity is a separate set of everything: its own projects, tentacles, leaders, statuses, colours, options, catalogs, Contacts, Events, Incubator and Archive. Use one for each organisation you run, such as a record label and your freelance work.

Your entities are listed on the **Entities** tab of the Options page, which is `entities.csv` in the main `Octapu-System` folder. Select the plus button and enter a name and a folder name, such as **Eight Arms Studio** and `EightArms`. The folder goes in the main `Octapu-System` folder. If it isn't there yet, the dashboard makes it, switches to the new entity and opens the setup form, as in [Launch the dashboard and create your tentacle](#launch-the-dashboard-and-create-your-tentacle). When you finish the form, it makes all the entity's folders and files.

[[IMAGE#Screenshots/88-EntitiesTab.png]]

Double-click a name or folder in the list to change it. The minus button takes an entity off the list, but leaves its folder and everything in it where it is, so adding it back later picks up where you left off. The last entity can't be removed.

An entity whose folder already exists is added straight away. Choose it from the dropdown at the top of the left menu to work on it.

[[IMAGE#Screenshots/86-EntitySwitch.png]]

Each browser remembers its own choice, so two people can work on different entities at once. Pages only ever show and change the entity that's chosen. This guide, its pictures and the logo, in the main folder's `_Images`, are shared by them all. Each entity's other pictures are in its own `_Images`.

When you've finished the guide, tick **Mark as read** below it. The green outline around **Help Guide** in the left menu then goes away.

- [ ] Mark as read
