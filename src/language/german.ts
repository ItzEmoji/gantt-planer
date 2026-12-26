/**
 * Every text of the application with its German translation. Words in braces, such
 * as {name}, are replaced by a value.
 *
 * "Planned" and "Actual" are "Soll" and "Ist", like in the German IPERKA template.
 */
export const GERMAN = {
  // Application
  'IPERKA Schedule Planner': 'IPERKA-Zeitplaner',
  'Project without a title': 'Projekt ohne Titel',
  Views: 'Ansichten',
  Schedule: 'Zeitplan',
  Summary: 'Übersicht',
  Settings: 'Einstellungen',
  New: 'Neu',
  Open: 'Öffnen',
  'Save project file': 'Projekt speichern',
  'Export Excel': 'Excel exportieren',
  Undo: 'Rückgängig',
  Redo: 'Wiederholen',
  Cancel: 'Abbrechen',
  Close: 'Schliessen',
  Delete: 'Löschen',
  'Problem: ': 'Problem: ',
  'Done: ': 'Erledigt: ',
  'Saved automatically, but': 'Automatisch gespeichert, aber',
  'only in this browser': 'nur in diesem Browser',
  'Your project file is the real backup.': 'Die Projektdatei ist deine richtige Sicherung.',
  'Start a new project?': 'Neues Projekt beginnen?',
  'An empty project replaces your current one. Save a project file first if you still need it.':
    'Ein leeres Projekt ersetzt dein aktuelles. Speichere zuerst eine Projektdatei, wenn du es noch brauchst.',
  'Start new project': 'Neues Projekt beginnen',
  'You can bring everything back with Undo.': 'Mit «Rückgängig» kannst du alles zurückholen.',
  '“{name}” is in your download folder.': '«{name}» ist in deinem Download-Ordner.',
  'The file could not be read. Check that it still exists and try again.':
    'Die Datei konnte nicht gelesen werden. Prüfe, ob sie noch vorhanden ist, und versuche es erneut.',
  'The file could not be created. Your project is unchanged. Please try again.':
    'Die Datei konnte nicht erstellt werden. Dein Projekt ist unverändert. Bitte versuche es erneut.',

  // Start screen
  'Plan your project as a Gantt chart, compare planned with actual time, and export the schedule as an Excel file.':
    'Plane dein Projekt als Gantt-Diagramm, vergleiche Soll- und Ist-Zeit und exportiere den Zeitplan als Excel-Datei.',
  'Create an empty project': 'Leeres Projekt erstellen',
  'Start with your own team and working days.': 'Beginne mit deinem Team und deinen Arbeitstagen.',
  'Open a file': 'Datei öffnen',
  'Continue with a project file or import an Excel schedule.':
    'Arbeite mit einer Projektdatei weiter oder importiere einen Excel-Zeitplan.',
  'File to open': 'Datei zum Öffnen',
  'Load the demo project': 'Demoprojekt laden',
  'Look around and try everything with invented data.':
    'Sieh dich um und probiere alles mit erfundenen Daten aus.',
  'Your data stays in this browser. Nothing is sent to a server.':
    'Deine Daten bleiben in diesem Browser. Nichts wird an einen Server gesendet.',

  // About
  About: 'Info',
  'About the IPERKA Schedule Planner': 'Über den IPERKA-Zeitplaner',
  'Version {version}': 'Version {version}',
  'Your project stays on this computer. The application works without an internet connection once it has loaded, and it never sends your data anywhere.':
    'Dein Projekt bleibt auf diesem Computer. Nach dem Laden funktioniert die Anwendung ohne Internetverbindung, und sie sendet deine Daten nirgendwohin.',
  'This is free software under the': 'Das ist freie Software unter der',
  'GNU General Public License, version 3': 'GNU General Public License, Version 3',
  'You may use, study, share and change it. It comes without any warranty.':
    'Du darfst sie verwenden, untersuchen, weitergeben und ändern. Es gibt keine Garantie.',
  'Source code on GitHub': 'Quellcode auf GitHub',
  'Licences of the included packages': 'Lizenzen der enthaltenen Pakete',

  // Phases
  Inform: 'Informieren',
  Plan: 'Planen',
  Decide: 'Entscheiden',
  Realise: 'Realisieren',
  Check: 'Kontrollieren',
  Evaluate: 'Auswerten',
  Administration: 'Administratives',

  // Chart
  'Gantt chart': 'Gantt-Diagramm',
  Activity: 'Aktivität',
  '+ Activity': '+ Aktivität',
  'Add an activity to {phase}': 'Aktivität hinzufügen: {phase}',
  'Hours per person': 'Stunden pro Person',
  'Team hours: planned / actual': 'Teamstunden: Soll / Ist',
  Planned: 'Soll',
  Actual: 'Ist',
  'Week {number}': 'KW {number}',
  'Milestone: {name}': 'Meilenstein: {name}',
  'Warning: {text}': 'Warnung: {text}',
  'Move up': 'Nach oben',
  'Move down': 'Nach unten',
  Duplicate: 'Duplizieren',
  'Edit {name}': '{name} bearbeiten',
  '{name} (copy)': '{name} (Kopie)',
  'Activity without a name': 'Aktivität ohne Namen',
  'Nobody responsible': 'Niemand verantwortlich',
  'There are no working days yet, so no lessons can be marked.':
    'Es gibt noch keine Arbeitstage. Darum können keine Lektionen markiert werden.',
  'Add working days': 'Arbeitstage hinzufügen',

  // Activity form
  'Add activity': 'Aktivität hinzufügen',
  'Edit activity': 'Aktivität bearbeiten',
  'Save changes': 'Änderungen speichern',
  'Enter a name for the activity.': 'Gib einen Namen für die Aktivität ein.',
  Name: 'Name',
  Phase: 'Phase',
  ID: 'ID',
  Responsible: 'Verantwortlich',
  Contributors: 'Mitwirkende',
  Nobody: 'Niemand',
  Everyone: 'Alle',
  'Nobody is in the team yet. Add people in the settings.':
    'Das Team ist noch leer. Füge in den Einstellungen Personen hinzu.',
  'Everyone already takes part, so contributors are optional.':
    'Es machen schon alle mit. Mitwirkende sind darum optional.',

  // Totals and summary
  'Planned team hours': 'Teamstunden Soll',
  'Actual team hours': 'Teamstunden Ist',
  Available: 'Verfügbar',
  Reserve: 'Reserve',
  'Reserve (too much planned)': 'Reserve (zu viel geplant)',
  '{count} warning': '{count} Warnung',
  '{count} warnings': '{count} Warnungen',
  Overview: 'Überblick',
  'Hours of the whole team': 'Stunden des ganzen Teams',
  'Available time': 'Verfügbare Zeit',
  'Team hours': 'Teamstunden',
  'Reserve (available − team hours)': 'Reserve (verfügbar − Teamstunden)',
  'Hours per phase': 'Stunden pro Phase',
  'Team hours per day': 'Teamstunden pro Tag',
  Total: 'Total',
  Unassigned: 'Nicht zugewiesen',
  Difference: 'Differenz',
  Day: 'Tag',
  'Reserve (planned)': 'Reserve (Soll)',
  'There are no working days yet.': 'Es gibt noch keine Arbeitstage.',
  'Warnings ({count})': 'Warnungen ({count})',
  'Everything fits together.': 'Alles passt zusammen.',
  'Warnings only inform you. You can still export the schedule.':
    'Warnungen sind nur Hinweise. Du kannst den Zeitplan trotzdem exportieren.',
  'Days with more work than time': 'Tage mit mehr Arbeit als Zeit',
  'People with several activities at the same time':
    'Personen mit mehreren Aktivitäten zur gleichen Zeit',
  'Activities without a responsible person': 'Aktivitäten ohne verantwortliche Person',
  'Activities that took longer than planned': 'Aktivitäten, die länger dauerten als geplant',
  '{date}: {planned} h are planned, but the team has only {available} h.':
    '{date}: {planned} h sind geplant, aber das Team hat nur {available} h.',
  '{person} is planned for {count} activities at the same time on {date}, {time}: {activities}.':
    '{person} ist am {date}, {time}, für {count} Aktivitäten gleichzeitig eingeplant: {activities}.',
  '{activity}: nobody is responsible.': '{activity}: Niemand ist verantwortlich.',
  '{activity}: took {hours} h per person longer than planned.':
    '{activity}: dauerte pro Person {hours} h länger als geplant.',

  // Settings: project and team
  Project: 'Projekt',
  Title: 'Titel',
  'New IPERKA project': 'Neues IPERKA-Projekt',
  'Hours per lesson ({minutes} minutes)': 'Stunden pro Lektion ({minutes} Minuten)',
  'Enter the hours as a number above 0, for example 0.75 for 45 minutes.':
    'Gib die Stunden als Zahl über 0 ein, zum Beispiel 0.75 für 45 Minuten.',
  Team: 'Team',
  'Add everyone who works on the project.': 'Füge alle hinzu, die am Projekt arbeiten.',
  'New person': 'Neue Person',
  'Add person': 'Person hinzufügen',
  'Delete person': 'Person löschen',
  'Name of {name}': 'Name von {name}',
  'Delete {name}': '{name} löschen',
  'Delete {name}?': '{name} löschen?',
  '{name} is assigned to {count} activity: {activities}. The activities stay, but without this person.':
    '{name} ist {count} Aktivität zugewiesen: {activities}. Die Aktivität bleibt, aber ohne diese Person.',
  '{name} is assigned to {count} activities: {activities}. The activities stay, but without this person.':
    '{name} ist {count} Aktivitäten zugewiesen: {activities}. Die Aktivitäten bleiben, aber ohne diese Person.',
  'Enter a name.': 'Gib einen Namen ein.',
  'A name cannot contain a comma, because commas separate the contributors in Excel.':
    'Ein Name darf kein Komma enthalten, weil Kommas in Excel die Mitwirkenden trennen.',
  '"{name}" means the whole team. Choose a different name.':
    '«{name}» bedeutet das ganze Team. Wähle einen anderen Namen.',
  '"{name}" is already in the team. Add something that tells them apart.':
    '«{name}» ist schon im Team. Ergänze etwas, das die beiden unterscheidet.',

  // Settings: working days
  'Working days': 'Arbeitstage',
  'First day': 'Erster Tag',
  'Repeat every week until (optional)': 'Jede Woche bis (optional)',
  'Lesson start times': 'Startzeiten der Lektionen',
  'Every {weekday}: {selected} of {count} selected':
    'Jeden {weekday}: {selected} von {count} ausgewählt',
  Sunday: 'Sonntag',
  Monday: 'Montag',
  Tuesday: 'Dienstag',
  Wednesday: 'Mittwoch',
  Thursday: 'Donnerstag',
  Friday: 'Freitag',
  Saturday: 'Samstag',
  'Clear the days without lessons, for example holidays.':
    'Entferne die Häkchen bei Tagen ohne Unterricht, zum Beispiel in den Ferien.',
  'Add day': 'Tag hinzufügen',
  'Add {count} days': '{count} Tage hinzufügen',
  'Choose the date of the first day.': 'Wähle das Datum des ersten Tages.',
  'The last day is before the first day. Choose a later date.':
    'Der letzte Tag liegt vor dem ersten. Wähle ein späteres Datum.',
  'Enter different start times separated by commas, for example 13:55, 14:45.':
    'Gib verschiedene Startzeiten ein, getrennt durch Kommas, zum Beispiel 13:55, 14:45.',
  'These days are already in the project or not selected.':
    'Diese Tage sind schon im Projekt oder nicht ausgewählt.',
  'Date of {date}': 'Datum von {date}',
  'Lesson at {time} on {date}': 'Lektion um {time} am {date}',
  'Add a lesson': 'Lektion hinzufügen',
  'Add a lesson on {date}': 'Lektion hinzufügen am {date}',
  'Delete lesson': 'Lektion löschen',
  'Delete the lesson at {time}?': 'Lektion um {time} löschen?',
  'Delete the lesson at {time} on {date}': 'Löschen: Lektion um {time} am {date}',
  'Enter a complete date.': 'Gib ein vollständiges Datum ein.',
  '{date} is already a working day. Choose another date.':
    '{date} ist schon ein Arbeitstag. Wähle ein anderes Datum.',
  'Enter a time such as 13:55.': 'Gib eine Zeit wie 13:55 ein.',
  'There is already a lesson at {time}.': 'Um {time} gibt es schon eine Lektion.',
  '{planned} planned and {actual} actual lesson marks will be deleted.':
    'Gelöscht werden Markierungen von Lektionen: {planned} Soll und {actual} Ist.',
  'These milestones will move to a neighbouring day: {milestones}.':
    'Diese Meilensteine werden auf einen Tag daneben verschoben: {milestones}.',
  'These milestones will be deleted: {milestones}.':
    'Diese Meilensteine werden gelöscht: {milestones}.',

  // Settings: milestones
  Milestones: 'Meilensteine',
  'A milestone marks an important result, such as “Solution chosen”.':
    'Ein Meilenstein markiert ein wichtiges Ergebnis, zum Beispiel «Lösung gewählt».',
  'New milestone': 'Neuer Meilenstein',
  'Add milestone': 'Meilenstein hinzufügen',
  'Enter a name for the milestone.': 'Gib einen Namen für den Meilenstein ein.',
  'Name of the milestone {name}': 'Name des Meilensteins {name}',
  'Day of the milestone {name}': 'Tag des Meilensteins {name}',
  'Delete the milestone {name}': 'Meilenstein {name} löschen',
  After: 'Nach',
  after: 'nach',
  'Add a working day first. A milestone always follows a day.':
    'Füge zuerst einen Arbeitstag hinzu. Ein Meilenstein folgt immer auf einen Tag.',

  // Preview of a file
  'Import this schedule?': 'Diesen Zeitplan importieren?',
  'Open this project?': 'Dieses Projekt öffnen?',
  Import: 'Importieren',
  People: 'Personen',
  Activities: 'Aktivitäten',
  '{days} ({lessons} lessons)': '{days} ({lessons} Lektionen)',
  'Please check': 'Bitte prüfen',
  'Nothing was skipped or unclear.': 'Nichts wurde übersprungen, nichts war unklar.',
  'This replaces your current project. You can go back with Undo.':
    'Das ersetzt dein aktuelles Projekt. Mit «Rückgängig» kommst du zurück.',
  'Nothing has been opened yet.': 'Es wurde noch nichts geöffnet.',

  // Notes about an imported Excel file
  'Imported schedule': 'Importierter Zeitplan',
  'The hours per lesson were not found. 0.75 hours (45 minutes) are used.':
    'Die Stunden pro Lektion wurden nicht gefunden. Es werden 0.75 Stunden (45 Minuten) verwendet.',
  'No working days were found. Add them in the settings.':
    'Es wurden keine Arbeitstage gefunden. Füge sie in den Einstellungen hinzu.',
  'The activity in row {row}': 'Die Aktivität in Zeile {row}',
  '{activity} has marked lessons but no name. It was imported.':
    '{activity} hat markierte Lektionen, aber keinen Namen. Sie wurde importiert.',
  '{activity}: the row for the actual lessons is missing.':
    '{activity}: Die Zeile mit den Ist-Lektionen fehlt.',
  '{activity}: the phase is unknown. It was added to Administration.':
    '{activity}: Die Phase ist unbekannt. Die Aktivität ist jetzt unter «Administratives».',
  '{activity}: several people are responsible. {person} was kept, and the others became contributors.':
    '{activity}: Mehrere Personen sind verantwortlich. {person} bleibt verantwortlich, die anderen sind jetzt Mitwirkende.',
  '{count} empty activity row was skipped.': '{count} leere Aktivität wurde übersprungen.',
  '{count} empty activity rows were skipped.': '{count} leere Aktivitäten wurden übersprungen.',
  'Added to the team, because they appear only in activities: {people}.':
    'Zum Team hinzugefügt, weil sie nur bei Aktivitäten vorkommen: {people}.',
  'Cell {address} contains "{text}" instead of an x. It was ignored.':
    'Die Zelle {address} enthält «{text}» statt eines x. Sie wurde ignoriert.',
  'Milestone {number}': 'Meilenstein {number}',
  'Milestone {number} has no name. Rename it in the settings.':
    'Meilenstein {number} hat keinen Namen. Benenne ihn in den Einstellungen.',
  '{milestone} stands before the first day. It was moved after {date}.':
    '{milestone} steht vor dem ersten Tag. Der Meilenstein folgt jetzt auf {date}.',

  // Exported Excel file. The import has to recognise these labels (see excelLabels.ts).
  'Hours per lesson': 'Stunden pro Lektion',
  Headcount: 'Anzahl Personen',
  'Planned / Actual': 'Soll / Ist',
  'Planned h per person': 'Soll h pro Person',
  'Actual h per person': 'Ist h pro Person',
  'Planned h': 'Soll h',
  'Actual h': 'Ist h',
  'Totals per day': 'Total pro Tag',
  'Totals per phase': 'Total pro Phase',
  'Totals per person': 'Total pro Person',
  'Total team hours': 'Total Teamstunden',
  'Reserve (available − planned)': 'Reserve (verfügbar − Soll)',
  'Reserve (available − actual)': 'Reserve (verfügbar − Ist)',
  Legend: 'Legende',
  'Planned lesson': 'Geplante Lektion',
  'Lesson in which the work was done': 'Lektion, in der gearbeitet wurde',
  Milestone: 'Meilenstein',
  'Value that can be changed': 'Wert, der geändert werden kann',
  'Within the plan or the available time': 'Innerhalb des Plans oder der verfügbaren Zeit',
  'Over the plan or the available time': 'Über dem Plan oder der verfügbaren Zeit',
  'Page &P of &N': 'Seite &P von &N',

  // Files that cannot be opened
  'This file is larger than 10 MB, so it is probably not a schedule. Choose another file.':
    'Diese Datei ist grösser als 10 MB und darum wohl kein Zeitplan. Wähle eine andere Datei.',
  'This is neither a project file nor an Excel file. Choose a file that ends in ".iperka.json" or ".xlsx". Save old .xls files as .xlsx in Excel first.':
    'Das ist weder eine Projektdatei noch eine Excel-Datei. Wähle eine Datei mit der Endung «.iperka.json» oder «.xlsx». Speichere alte .xls-Dateien zuerst in Excel als .xlsx.',
  'This file is not a readable Excel file. It may be damaged, protected by a password or saved in the old .xls format. Open it in Excel, save it as .xlsx and try again.':
    'Diese Excel-Datei ist nicht lesbar. Vielleicht ist sie beschädigt, mit einem Passwort geschützt oder im alten Format .xls gespeichert. Öffne sie in Excel, speichere sie als .xlsx und versuche es erneut.',
  'This file has no column called "Activity" or "Aktivität" next to a "Planned / Actual" column. Check that you selected a schedule exported from this application or the IPERKA template.':
    'Diese Datei hat keine Spalte «Aktivität» oder «Activity» neben einer Spalte «Soll / Ist». Prüfe, ob du einen Zeitplan aus dieser Anwendung oder die IPERKA-Vorlage gewählt hast.',
  'This file is not a complete project file. It may be damaged. Choose another copy, or import your exported Excel file instead.':
    'Diese Projektdatei ist nicht vollständig. Vielleicht ist sie beschädigt. Wähle eine andere Kopie oder importiere stattdessen deine exportierte Excel-Datei.',
  'This file was not saved by the IPERKA Schedule Planner. Choose a project file that ends in ".iperka.json".':
    'Diese Datei wurde nicht vom IPERKA-Zeitplaner gespeichert. Wähle eine Projektdatei mit der Endung «.iperka.json».',
  'This file uses format version {version}, but this application only knows version 1. Open it with the latest version of the application.':
    'Diese Datei verwendet die Formatversion {version}, aber diese Anwendung kennt nur Version 1. Öffne sie mit der neusten Version der Anwendung.',
  'This project file cannot be opened: {place} {problem}. Your current project was not changed. Choose another copy of the file.':
    'Diese Projektdatei kann nicht geöffnet werden. Stelle: {place}. Problem: {problem}. Dein aktuelles Projekt wurde nicht verändert. Wähle eine andere Kopie der Datei.',

  // Places in a project file. In German, place and problem stand on their own.
  'the file': 'die ganze Datei',
  'person {number}': 'Person {number}',
  'working day {number}': 'Arbeitstag {number}',
  'milestone {number}': 'Meilenstein {number}',
  'activity {number}': 'Aktivität {number}',
  'the ID of {place}': 'ID von {place}',
  'the name of {place}': 'Name von {place}',
  'the date of {place}': 'Datum von {place}',
  'the lessons of {place}': 'Lektionen von {place}',
  'a lesson of {place}': 'eine Lektion von {place}',
  'a start time of {place}': 'eine Startzeit von {place}',
  'the day of {place}': 'Tag von {place}',
  'the phase of {place}': 'Phase von {place}',
  'the responsible person of {place}': 'verantwortliche Person von {place}',
  'the visible ID of {place}': 'sichtbare ID von {place}',
  'the contributors of {place}': 'Mitwirkende von {place}',
  'the planned lessons of {place}': 'Soll-Lektionen von {place}',
  'the actual lessons of {place}': 'Ist-Lektionen von {place}',
  'has the wrong form': 'falsche Form',
  'is not a list': 'keine Liste',
  'is not a text': 'kein Text',
  'is empty or used twice': 'leer oder doppelt verwendet',
  'refers to something that does not exist': 'verweist auf etwas, das es nicht gibt',
  'must be a number above 0 and at most 24': 'keine Zahl über 0 und höchstens 24',
  'is empty, not allowed or used twice': 'leer, nicht erlaubt oder doppelt verwendet',
  'does not exist or is used twice': 'gibt es nicht oder doppelt',
  'is not a time such as 13:55': 'keine Zeit wie 13:55',
  'has no lessons': 'keine Lektionen',
  'does not exist': 'gibt es nicht',
  'is unknown': 'unbekannt',

  // Automatic copy in the browser
  'Your changes could not be saved in this browser. The storage may be full or blocked. Save a project file now, so that you do not lose your work.':
    'Deine Änderungen konnten in diesem Browser nicht gespeichert werden. Vielleicht ist der Speicher voll oder gesperrt. Speichere jetzt eine Projektdatei, damit du deine Arbeit nicht verlierst.',
  'The project saved in this browser could not be read. Open your last project file to continue.':
    'Das in diesem Browser gespeicherte Projekt konnte nicht gelesen werden. Öffne deine letzte Projektdatei, um weiterzuarbeiten.',

  // Demo project
  'Demo: a small web server for the school': 'Demo: ein kleiner Webserver für die Schule',
  'Assignment understood': 'Auftrag verstanden',
  'Solution chosen': 'Lösung gewählt',
  'Server is running': 'Server läuft',
  'Read the assignment': 'Auftrag lesen',
  'Collect the requirements': 'Anforderungen sammeln',
  'Research web servers': 'Webserver recherchieren',
  'Write the schedule': 'Zeitplan schreiben',
  'Draw the network plan': 'Netzwerkplan zeichnen',
  'Compare three solutions': 'Drei Lösungen vergleichen',
  'Choose a solution': 'Lösung auswählen',
  'Install the server': 'Server installieren',
  'Configure the web server': 'Webserver konfigurieren',
  'Set up backups': 'Backups einrichten',
  'Write the manual': 'Anleitung schreiben',
  'Write the test cases': 'Testfälle schreiben',
  'Run the tests': 'Tests durchführen',
  'Compare plan and result': 'Plan und Ergebnis vergleichen',
  'Write the conclusion': 'Fazit schreiben',
  'Lesson with the teacher': 'Lektion mit der Lehrperson',
  'Buffer time': 'Pufferzeit',
};
