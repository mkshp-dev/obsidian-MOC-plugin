---
sidebar_position: 4
---

# Creation Wizard

The **MOC Creation Wizard** is an interactive, visual builder that allows you to generate dynamic Map of Content code blocks without having to write YAML syntax manually.

![The wizard building a block of tasks due in the next 7 days, then the rendered result](/img/screens/wizard.gif)

## Opening the Wizard

You can open the wizard in two ways:

1. **Ribbon icon**: Click the list/bullet icon (**Create map of content block**) in the Obsidian ribbon on the left side of your window.
2. **Command palette**: Open the Command Palette (`Ctrl/Cmd + P`), search for `Create map of content block`, and press `Enter`.

## Configuration Options

When the wizard modal opens, you can configure the following fields:

### 1. Notes and folder
**Notes** chooses which notes the block reads. Keep **All notes in the folder** to read by folder only, or choose notes by their links and tags:
- **Notes linking to this note** or **Notes this note links to**, measured from the note you insert the block into.
- **Notes linking to…** or **Notes linked from…**, then type a note's name. The field suggests notes as you type.
- **Notes with tag…**, then type a tag such as `#meeting`. Subtags such as `#meeting/weekly` are included.

These write the [`from`](./configuration.md#from-optional) key.

**Folder** is the folder path where the plugin should search for notes, such as `Diary` or `Work/Meetings`. Leave it empty to scan the entire vault. When **Notes** chooses notes by links or tags, the folder only narrows them, and an empty folder is left out of the block.

### 2. Element
Select the markdown element type you want to extract:
- **List**: Bulleted/numbered list items.
- **Task**: Checkbox task items.
- **Heading**: Document headers (H1 to H6).
- **Paragraph**: Standard text paragraphs.
- **Callout**: Obsidian callouts such as `> [!note]`.

### 3. Recursive
Toggle this on to include notes in subfolders of the specified directory. If toggled off, only notes directly inside the specified folder are scanned.

### 4. Exclude folder
Specify one or more folder paths to skip, separated by commas. These folders are excluded even when **Recursive** is on.
- *Example*: `Archive, Templates`

### 5. Exclude file
Specify one or more file paths to skip, separated by commas.
- *Example*: `Templates/daily, Inbox/scratch`

### 6. Filter string
Specify the complex logical filter condition to run on your selected elements.
The wizard features an interactive autocomplete suggester that activates as you type.

You can use primitive functions such as `contains("")`, `has_tag("")`, `is_completed()`, `properties( == "")`, and combine them using logical operators like `AND`, `OR`, and `NOT`.

> **Note**: `is_completed()` and `is_incomplete()` are only suggested when **Element** is set to `Task` or `List`.

- *Example*: `contains("Meeting") AND NOT is_completed()`

**Dates:** a **file property** filter on a date or a date-and-time property reads left to right: the property, a comparison, then a value.
- **Comparison:** the operator menu has `==`, `!=`, `>`, `>=`, `<` and `<=`, and under **Presets** common ranges such as **is today**, **is this week**, **is before today** and **is in the next 7 days**. A preset needs no value; **is today** produces `properties(due >= {{startOfDay}}) AND properties(due <= {{endOfDay}})`.
- **Value:** the value menu starts with **Pick a date…** (or **Pick a date and time…**), which shows a date picker. Below it, under **Relative to now**, are **Now**, **Start of day**, **End of week** and the other anchors. Choosing one shows an offset and a unit (use a negative number for the past), so **Start of day**, `-7`, **days** produces `properties(due >= {{startOfDay-7d}})`.

Switching from a preset back to a comparison keeps the value you had before.

The property list also offers `file.day` (a date) and `file.ctime` and `file.mtime` (dates and times). See [Date parameters](./configuration.md#date-parameters).

When typing a filter by hand, the suggester offers date parameters such as `{{startOfDay}}` and `{{now}}` after `{{`.

Before inserting the block, the wizard checks its parameters and filter the same way a block does when it renders. If something is wrong, such as `{{now-0.5h}}` or a misspelt `{{this.filname}}`, it shows the message and leaves the wizard open so you can fix it.

### 7. Show count
Toggle on to append a result count summary at the bottom of the block (e.g. `3 results in 2 files`). Per-group counts are also shown when **Group by** is active.

### 8. Group by
Group results under subheadings:
- **None**: No grouping (default).
- **Folder**: Group by the source note's parent folder.
- **Tag**: Group by hashtags found in each element's text.
- **Creation day**: Group by source note creation date.
- **Modification day**: Group by source note modification date.
- **Property...**: Group by any frontmatter property. When selected, an additional **Property key** field appears where you enter the frontmatter key name (e.g. `status`, `project`).

### 9. Sort
Sort the scanned files before extracting elements. Select a **sort field** (`Name`, `Creation time`, `Modification time`) and **direction** (`Ascending` or `Descending`).

### 10. Limits

Three separate fields, because files and results are different units:

- **File limit** — maximum notes to scan (`fileLimit`).
- **Result limit** — maximum matched elements to show in total (`blockLimit`). This is usually the one you want.
- **Max per note** — maximum matched elements taken from any single note (`blocksPerFile`), so one busy note cannot fill the whole result window.

### 11. Offsets

- **File offset** — skip this many notes before scanning (`fileOffset`).
- **Result offset** — skip this many matched elements before showing results (`blockOffset`). Pair with **Result limit** to paginate results.

### 12. Block separator
Select the spacing or divider format to apply between matching blocks extracted from the **same note**:
- **None**: Elements are joined directly together (useful for keeping list elements combined).
- **Divider line**: Injects a horizontal divider line (`---`) between adjacent blocks.
- **Empty line**: Injects a single blank line spacing between adjacent blocks.

### 13. Note separator
Select the spacing or divider format to apply between sections representing **different notes**:
- **Empty line** (default): Standard blank line spacing.
- **Divider line**: Injects a horizontal divider line (`---`) between note sections.
- **None**: Renders note sections adjacent to each other without extra spacing.

### 14. Template (optional)
Enter the **name of a template note** to apply a custom output format to each matched element. The wizard autocompletes note names from the **Template folder** configured in **Settings → Maps of Content**.

The referenced note's content defines the format using `{{placeholder}}` syntax. Available placeholders: `{{content}}`, `{{file}}`, `{{path}}`, `{{link}}`.
- *Example*: Set the Template field to `bullet-link`, where `Templates/bullet-link.md` contains `- {{content}} — {{link}}`.

### 15. Find and replace (optional)
Manage a sequence of Find & Replace text transformations to execute on the extracted block texts. Rules must first be defined in **Settings → Maps of Content**.

- **Add rule**: Select any defined rule from the dropdown to append it to the active transformation chain.
- **Order rules**: Use the up/down arrow icon buttons next to a rule to adjust execution order. Rules are applied sequentially — the output of each rule becomes the input of the next.
- **Remove rules**: Click the trash icon button next to a rule to remove it from the chain.

---

### Task read-only hint

When **Element** is set to `Task` or `List` and you add a **Template** or a **Find and replace** rule, the wizard shows an inline hint that tasks in the resulting block will be read-only. Reshaping the output breaks the link between a rendered checkbox and its source line — see [Interactive tasks](./toolbar.md#interactive-tasks).

The wizard has no options for interactive tasks or jump to source themselves. Both are plugin-wide settings rather than block options, so they apply to every block and are configured under **Settings → Maps of Content → Tasks**.

## Inserting the Block

Once you have configured the options, click **Insert block**. The wizard will instantly write the generated `moc` block at your editor's current cursor position. For example:

````yaml
```moc
folder: Projects/Marketing
element: Task
filter: is_incomplete()
recursive: true
groupBy: folder
sort: name asc
showCount: true
```
````
