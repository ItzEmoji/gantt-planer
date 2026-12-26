# File formats

The application uses two kinds of files. The **project file** is the backup and
contains everything. The **Excel file** is the schedule that you hand in.

## Project file (`.iperka.json`)

The file contains text in the JSON format, a common way to write down structured
data. You can look at it in any text editor.

```json
{
  "formatVersion": 1,
  "title": "Our project",
  "hoursPerLesson": 0.75,
  "people": [{ "id": "p1", "name": "Noah Example" }],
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
