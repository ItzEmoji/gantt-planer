# User guide

This page takes you from an empty project to a finished Excel file. You need about
ten minutes. To look around first, choose **Load the demo project** on the start
screen. Its people are invented.

![The schedule of the demo project](images/schedule.png)

The application starts in German. Choose **English** or **Deutsch** on the start screen,
or at the bottom right of every page, to change the language. This guide uses the English
names. The exported Excel file uses the same language. Text that you typed yourself and a
demo project that is already open do not change.

## 1. Create a project

1. Open the application and choose **Create an empty project**. The **Settings** open.
2. Enter a **Title**.
3. Check **Hours per lesson**. A lesson of 45 minutes is 0.75 hours.

A field applies its new value when you press Enter or go to the next field.

## 2. Add your team

Enter a name under **New person** and choose **Add person**. Repeat this for
everyone. A name can only be used once and cannot contain a comma, because the Excel
file separates names with commas.

## 3. Add the working days

For one day, choose the **First day** and then **Add day**.

For the same weekday over several weeks:

1. Choose the **First day**, for example 5 November.
2. Choose the last date under **Repeat every week until**, for example 21 January.
3. Clear the days without lessons, such as holidays.
4. Choose **Add … days**.

New days start with lessons at 13:55, 14:45 and 15:35. Change the times before you
add the days, or later for each day in the list.

## 4. Add milestones

A milestone is an important result, for example “Solution chosen”. Enter its name,
choose the day it follows, and choose **Add milestone**.

## 5. Plan the activities

Open **Schedule**. The activities are grouped by the six IPERKA phases and
administration.

1. Choose **+ Activity** next to a phase.
2. Enter a name. The next free ID, such as `P2`, is suggested.
3. Choose who is **Responsible** and tick the **Contributors**.
4. Choose **Add activity**.

To change an activity, click its name. The small buttons below the name move,
duplicate or delete it.

## 6. Mark the lessons

Every activity has two lanes. **Planned** is what you intend to do. **Actual** is
what you really did.

- **Mouse:** click a lesson to mark or clear it. Drag to change several at once.
- **Keyboard:** move with the arrow keys and press the space bar. Hold Shift with the
  left or right arrow key to mark several lessons.

The totals above the chart change immediately.

## 7. Read the numbers

The column **Hours per person** shows the time each person spends on an activity.
All totals are **team hours**: a lesson with three people counts three times.

| Word       | Meaning                                               |
| ---------- | ----------------------------------------------------- |
| Available  | All lessons of all team members                       |
| Reserve    | Available time minus team hours                       |
| Unassigned | Hours of activities that nobody has been assigned to  |
| Difference | Actual minus planned; a plus sign means “took longer” |

Open **Summary** for the hours per phase, person and day. It also lists warnings, for
example when somebody is planned for two activities at the same time. An activity with
a warning has the sign ⚠ in the chart. Warnings never stop you.

## 8. Export the Excel file

Choose **Export Excel**. The file is saved in your download folder. Its labels are in the
language that you use at that moment. It contains formulas, so the hours change when
somebody edits an `x` in Excel.

## Save a backup

The application saves every change automatically, but **only in this browser on this
computer**. The copy is lost if you delete the browser data.

Choose **Save project file** regularly and keep the file in a safe place. Its name
ends in `.iperka.json`. To continue on another computer, choose **Open** there and
select this file.

## Import an Excel file

1. Choose **Open** and select an `.xlsx` file. It can come from this application or
   from the original German template.
2. Check the preview. It shows what was found and lists everything that was skipped or
   unclear.
3. Choose **Import**, or **Cancel** to keep your current project.

## Undo

**Undo** (Ctrl + Z) takes back any change, even an import or a new project. **Redo**
(Ctrl + Y) repeats it. Both work until you close or reload the page.

## Common problems

**The date fields show month and day in the wrong order.** Your browser decides this. Change
the language in the settings of the browser, not in the application.

**I cannot mark any lessons.** The project has no working days yet. Add them in the
settings.

**My project is gone.** Check that you use the same browser, the same computer and
the same address as before. A private window forgets everything when it is closed. If
the copy is really gone, open your last project file.

**“This file is not a readable Excel file.”** Old `.xls` files and files with a
password cannot be read. Open the file in Excel and save it as `.xlsx` without a
password.

**“This file has no column called …”** The file is not a schedule from this
application or the IPERKA template. Check that you selected the right one.

**The reserve is negative.** More hours are planned than your team has. This can be
correct. Look at the hours per day in the summary to find the full days.

**Excel opens the file in Protected View.** Excel does this with many downloaded
files. Choose **Enable Editing** to change it.

**I have the application open in two tabs.** Both use the same copy in the browser,
and the last change wins. Work in one tab only.
