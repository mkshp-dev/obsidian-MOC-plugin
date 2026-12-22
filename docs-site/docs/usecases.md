---
sidebar_position: 3
---

# Examples

### Extracting tasks grouped by folder
Search the `Projects/` folder recursively for incomplete tasks, sorting notes by filename, and grouping the output by their parent folder path:

````yaml
```moc
folder: Projects
element: Task
filter: is_incomplete()
recursive: true
groupBy: folder
sort: name asc
```
````

### Extracting headings filtered by tag and grouped by tag
Search the entire vault for headings containing the hashtag `#review`, grouping them under their corresponding tag headings:

````yaml
```moc
folder: ""
element: Heading
filter: has_tag("#review")
recursive: true
groupBy: tag
```
````

### Filtering by frontmatter properties (equality)
Extract lists from notes in the `Archive` folder that have the frontmatter property `archived: true`:

````yaml
```moc
folder: Archive
element: List
filter: properties(archived == true)
```
````

### Filtering by numeric comparison operators
Extract action item headings from notes where `priority` is 1 or 2:

````yaml
```moc
folder: Projects
element: Heading
filter: properties(priority <= 2)
recursive: true
sort: name asc
```
````

### Filtering by date range
Extract all decision callouts from notes created in 2024 or later:

````yaml
```moc
folder: Meetings
element: Callout
filter: has_tag("#decision") AND properties(date >= "2024-01-01")
recursive: true
```
````

### Grouping by frontmatter property
Group incomplete tasks by their `project` property value:

````yaml
```moc
folder: Work
element: Task
filter: is_incomplete()
groupBy: property(project)
recursive: true
showCount: true
```
````

### Paginating notes
Show only the second page of 5 notes (notes 6–10), sorted by modification time:

````yaml
```moc
folder: Diary
element: List
filter: contains("idea")
sort: mtime desc
fileOffset: 5
fileLimit: 5
```
````

### Paginating results
Show results 21–40, counting matched elements rather than notes:

````yaml
```moc
folder: Diary
element: List
filter: contains("idea")
recursive: true
sort: mtime desc
blockOffset: 20
blockLimit: 20
showCount: true
```
````

### A balanced digest of what is outstanding
Show up to 20 open tasks, taking at most 2 from any single note so that one busy note
cannot crowd out the rest:

````yaml
```moc
folder: Projects
element: Task
filter: is_incomplete()
recursive: true
sort: mtime desc
blocksPerFile: 2
blockLimit: 20
showCount: true
```
````

### Excluding folders and files
Scan all meeting notes recursively but skip archived folders and a template file:

````yaml
```moc
folder: Meetings
element: Task
filter: is_incomplete()
recursive: true
excludeFolder: Meetings/Archive
excludeFile: Meetings/Template
```
````

### Custom template output
Render each matched callout as a linked bullet point. First set a **Template folder** (e.g. `Templates`) in **Settings → Maps of Content**, then create a note at `Templates/bullet-link.md` containing:

```
- {{content}} — {{link}}
```

Reference it by name in the `moc` block:

````yaml
```moc
folder: Meetings
element: Callout
filter: has_tag("#decision")
recursive: true
template: bullet-link
```
````

### Find & Replace rules and spacing customisation
Extract paragraphs containing the word "meeting", applying a chain of two cleanup rules, with empty lines between paragraphs from the same note and divider lines between different note blocks:

````yaml
```moc
folder: Meetings
element: Paragraph
filter: contains("meeting")
applyFnR: ["remove-redundancies", "clean-headers"]
blockSeparator: newline
noteSeparator: divider
```
````

### Dynamic parameters
List all elements from the same folder as the current note that reference its filename:

````yaml
```moc
folder: "{{this.folder}}"
element: List
filter: contains("{{this.filename}}")
recursive: false
```
````

![The Website redesign note lists only the meeting decisions that link to it, with filter: has_tag("#decision") AND contains("[[this note]]")](/img/screens/project-decisions.png)

### Everything about this project
On a project note, gather every open task from the notes that link to it, wherever they are filed:

````yaml
```moc
from: backlinks
element: Task
filter: is_incomplete()
groupBy: folder
```
````

### Decisions from meetings about this note
Only the meetings that link here. A meeting about two projects links to both, so the filter keeps the decisions that name this one:

````yaml
```moc
from: backlinks
folder: Meetings
element: List
filter: has_tag("#decision") AND contains("[[{{this.filename}}]]")
```
````

### A hub note's working notes
On a hub note that lists its notes as links, collect their headings named "Summary":

````yaml
```moc
from: links
element: Heading
filter: contains("Summary")
```
````

### Every note with a tag
Open tasks from notes tagged `#client` or any subtag such as `#client/acme`, in their properties or their text:

````yaml
```moc
from: tag(#client)
element: Task
filter: is_incomplete()
groupBy: property(client)
```
````

### The same blocks in the sidebar
Any block that uses `from: backlinks`, `from: links` or `{{this.filename}}` also works as a section of the [current note panel](./panel.md), where it follows whichever note you open instead of living in one note. Add it under **Settings → Maps of Content → Side panel**, without the fences.

### Overdue tasks
Incomplete tasks from project notes whose `due` date has passed. The block moves on to the new day by itself:

````yaml
```moc
folder: Projects
element: Task
filter: is_incomplete() AND properties(due < {{startOfDay}})
recursive: true
groupBy: property(due)
```
````

### Due this week

````yaml
```moc
folder: Projects
element: Task
filter: is_incomplete() AND properties(due >= {{startOfWeek}}) AND properties(due <= {{endOfWeek}})
recursive: true
showCount: true
```
````

### The last 7 days of a journal
Daily notes are named by date, so `file.day` reads the date from the filename:

````yaml
```moc
folder: Journal
element: List
filter: has_tag("#idea") AND properties(file.day >= {{startOfDay-7d}})
recursive: true
sort: name desc
```
````

### This month's folder
For journals filed in folders such as `Journal/2026/10`:

````yaml
```moc
folder: Journal/{{now:YYYY/MM}}
element: Task
filter: is_incomplete()
```
````
