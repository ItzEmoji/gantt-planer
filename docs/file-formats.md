# File formats

The application uses two kinds of files. The **project file** is the backup and
contains everything. The **Excel file** is the schedule that you hand in.

The content decides how a file is opened, not its name. Files above 10 MB are refused.

## Project file (`.iperka.json`)

The file contains text in the JSON format, a common way to write down structured
data. You can look at it in any text editor.

```json
{
  "formatVersion": 1,
  "title": "Our project",
  "hoursPerLesson": 0.75,
  "people": [{ "id": "p1", "name": "Sam Example" }],
  "days": [
    {
      "id": "d1",
      "date": "2026-11-05",
      "lessons": [{ "id": "l1", "start": "13:55" }]
    }
  ],
  "milestones": [{ "id": "m1", "name": "Plan approved", "afterDayId": "d1" }],
  "activities": [
    {
      "id": "a1",
      "phase": "inform",
      "label": "I1",
      "name": "Read the assignment",
      "responsible": "p1",
      "contributorIds": [],
      "planned": ["l1"],
      "actual": []
    }
  ]
}
```

| Field            | Meaning                                                                        |
| ---------------- | ------------------------------------------------------------------------------ |
| `formatVersion`  | Version of this format. It changes only when old files need a conversion.      |
| `hoursPerLesson` | Length of a lesson in hours. 0.75 hours are 45 minutes.                        |
| `date`           | Calendar date as year, month and day                                           |
| `start`          | Start time of a lesson                                                         |
| `afterDayId`     | The working day that the milestone follows                                     |
| `phase`          | `inform`, `plan`, `decide`, `realise`, `check`, `evaluate` or `administration` |
| `label`          | The visible ID, which may be empty                                             |
| `responsible`    | ID of a person, `"everyone"`, or `null` for nobody                             |
| `planned`        | IDs of the planned lessons                                                     |
| `actual`         | IDs of the lessons in which the work was done                                  |

The values in `id` are internal identifiers. They connect the parts of a project and
stay the same when a person is renamed or a date is moved.

When a file is opened, the application checks every value. It refuses a file with a
missing part, an unknown reference, a date that does not exist or a name that is used
twice. The current project stays unchanged in that case.

## Excel file (`.xlsx`)

The exported file has one sheet called **Schedule**, or **Zeitplan** in German. All labels are
in the language of the interface. The places are the same in both languages.

| Place           | Content                                                                       |
| --------------- | ----------------------------------------------------------------------------- |
| `A1`            | Title of the project                                                          |
| `H2`            | Hours per lesson. You can change this value.                                  |
| `J2`            | Number of people, counted from the list of names below the chart              |
| Rows 3 to 5     | Column headings, and for each working day the calendar week, date and lessons |
| Columns A to J  | Phase, ID, activity, people, headcount and hours                              |
| From column K   | One column per lesson. Milestones have their own green column.                |
| From row 6      | One heading per phase, then two rows per activity: planned above actual       |
| Below the chart | Totals per day, phase and person, the milestones and a legend                 |

An `x` marks a lesson. Add or delete an `x` in Excel, and the colour, the hours and all
totals change by themselves. Excel does this in two ways:

- **Formulas** calculate the hours. Each formula cell also stores its last result, so
  programs that cannot calculate still show the right number.
- **Conditional formatting** colours a cell depending on its content.

Change the details of an activity, such as its name, only in the planned row. The actual
row repeats them with formulas.

Text that begins with `=`, `+`, `-` or `@` is written as text. It can never run as a
formula.

## Importing an Excel file

The import accepts files from this application and the original German IPERKA template.
It searches for the headings, so moved rows and columns are no problem.

| In the file            | What the import looks for                                   |
| ---------------------- | ----------------------------------------------------------- |
| Name of the activity   | A column that begins with "Activity" or "Aktivität"         |
| Planned and actual row | "Planned" or "Soll", followed by "Actual" or "Ist"          |
| Working days           | The row with the most dates and the row with the most times |
| Marked lesson          | An `x` in a lesson column                                   |
| Milestone              | A green column without a time, or a code such as "M1"       |
| Team                   | The list below "Totals per person" or "Total pro Person"    |

All labels are in the file `src/files/excelLabels.ts`.

Good to know:

- Pairs of rows without a name and without a marked lesson are skipped.
- An ID, a responsible person and marked lessons may be missing.
- Colours, comments and other sheets are not imported.
- "Alle" and "Everyone" stand for the whole team.
