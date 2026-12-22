import { App, Notice, TFolder, TFile } from 'obsidian';
import { moment } from '../utils/moment';

const SHOWCASE_FOLDER = 'MOC Showcase';

// ---------------------------------------------------------------------------
// Note content builders
// ---------------------------------------------------------------------------

const NOTES: { path: string; content: string }[] = [
    {
        path: `${SHOWCASE_FOLDER}/README.md`,
        content: `# MOC Showcase

Welcome to the **Maps of Content** plugin showcase!

This folder was created by the "Create showcase" command. Each note here
demonstrates a specific plugin capability so you can explore every feature
without writing a single line of YAML manually.

## Notes in this showcase

| Note | Feature demonstrated |
|------|---------------------|
| [[01 - Basic list extraction]] | \`folder\`, \`element\`, \`filter\`, whole-vault blocks |
| [[02 - Tasks and completion filters]] | \`Task\` element, \`is_completed\`, \`is_incomplete\` |
| [[03 - Headings extraction]] | \`Heading\` element |
| [[04 - Paragraphs and callouts]] | \`Paragraph\`, \`Callout\` elements |
| [[05 - Advanced filters]] | \`AND\`, \`OR\`, \`NOT\`, \`properties()\`, comparison operators |
| [[06 - Grouping and sorting]] | \`groupBy\`, \`sort\`, \`showCount\` |
| [[07 - Limit offset and pagination]] | \`fileLimit\`, \`blockLimit\`, \`blocksPerFile\`, offsets |
| [[08 - Exclude folders and files]] | \`excludeFolder\`, \`excludeFile\` |
| [[09 - Template output formatting]] | \`template\` (template notes) |
| [[10 - Find and replace rules]] | \`applyFnR\`, settings rules |
| [[11 - Copy Bake and live refresh]] | Toolbar buttons, auto-refresh |
| [[12 - Separators and dynamic parameters]] | \`blockSeparator\`, \`noteSeparator\`, \`{{this.folder}}\`, quoting |
| [[13 - Interactive tasks]] | Ticking tasks in place, write-back safety |
| [[14 - Jump to source]] | Per-block jump-to-source buttons |
| [[15 - Renames and moves]] | Refresh on rename and move, template edits, missing folders |
| [[16 - Relative dates]] | Date parameters, ranges, \`file.*\` dates, dated folders, wizard presets |
| [[17 - Links and tags]] | \`from\`: backlinks, links and tags instead of folders |
| [[18 - Current note panel]] | The sidebar that follows the open note, and its sections |

## Use cases

The \`Use cases\` folder is a small working vault: projects with due dates,
meeting notes, book highlights and a journal. Its dashboards show what \`moc\`
blocks are for day to day:

| Dashboard | What it gathers |
|-----------|-----------------|
| [[This week]] | Every open task from active projects. Tick one here and it is ticked in its note |
| [[Overdue]] | Tasks from projects past their due date, and those due in the next 7 days |
| [[Decisions log]] | Every \`#decision\` from every meeting, newest first |
| [[Reading highlights]] | Quotes from books rated 4 or 5, grouped by author |
| [[Ideas inbox]] | Ideas tagged \`#idea\` in the journal and project notes |

The project notes [[Website redesign]] and [[Podcast launch]] each pull in their
own meeting decisions and open action items with \`from: backlinks\`: every
meeting that links to the project, wherever it is filed.
`,
    },

    // -----------------------------------------------------------------------
    // Sample data notes
    // -----------------------------------------------------------------------
    {
        path: `${SHOWCASE_FOLDER}/data/Website redesign kickoff.md`,
        content: `---
project: Website redesign
status: active
priority: 1
date: 2026-09-14
---

# Website redesign kickoff

## Action items

- Send the moodboard to Priya for review #project
- Compare quotes from two hosting vendors #project
- Book a review session for the homepage drafts #meeting
- Update the sitemap with the new case study pages

## Decisions

> [!decision]
> Go with the calmer homepage direction and move the blog link to the footer. #decision

Everyone aligned on launching before the end of the quarter.

- [x] Share the analytics export
- [ ] Update documentation for the content team
- [ ] Ask Sam for the final illustration files
- [ ] Write copy for the pricing page

`,
    },
    {
        path: `${SHOWCASE_FOLDER}/data/Podcast planning.md`,
        content: `---
project: Podcast
status: active
priority: 2
date: 2026-10-02
---

# Podcast planning

## Action items

- Review the budget for microphones and editing software #project
- Confirm the guest contract with Lena #meeting
- Prepare the season one report for sponsors

## Decisions

> [!decision]
> Approved a 600 equipment budget. Episodes go out every other Tuesday. #decision

The budget was approved, so recording can start next week.

- [x] Send the guest contract to Lena
- [x] Get the equipment budget signed off
- [ ] Track the equipment budget in the spreadsheet
- [ ] Finalise the sponsor report
- [ ] Edit episode 1 and add the intro music

`,
    },
    {
        path: `${SHOWCASE_FOLDER}/data/Old portfolio retirement.md`,
        content: `---
project: Portfolio
status: archived
priority: 3
date: 2025-12-01
---

# Old portfolio retirement

## Action items

- Archive the old project photos #project
- Document how the redirects work #meeting

## Decisions

> [!decision]
> Retire the old portfolio now that every project has moved to the studio site. #decision

The old site is archived and no further action is required.

- [x] Archive the project photos
- [x] Document the redirects

`,
    },
    {
        path: `${SHOWCASE_FOLDER}/data/Archive/Old client brief.md`,
        content: `---
project: Archive
---

# Old client brief

This note lives in the \`Archive\` subfolder, which note 08 excludes.

## Action items

- This item from the archive should not appear when the archive is excluded
- Neither should this one

`,
    },

    // -----------------------------------------------------------------------
    // Rename lab (sandbox for note 15, safe to move and rename things in)
    // -----------------------------------------------------------------------
    {
        path: `${SHOWCASE_FOLDER}/rename-lab/inbox/Idea one.md`,
        content: `# Idea one

- Sketch a weekly review template #idea
- Try time-blocking on Mondays #idea
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/rename-lab/inbox/Idea two.md`,
        content: `# Idea two

- Collect reading notes in one place #idea
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/rename-lab/parking/Parked idea.md`,
        content: `# Parked idea

This note starts outside the watched \`inbox\` folder. Move it in and out to see
the blocks in [[15 - Renames and moves]] react.

- A parked idea waiting to be moved #idea
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/rename-lab/trips/Tokyo.md`,
        content: `# Tokyo

This block reads from the folder named after **this note**, using
\`{{this.filename}}\`. Right now that is \`trips/Tokyo\`.

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/rename-lab/trips/{{this.filename}}
element: List
filter: contains("")
\`\`\`

**Try it:** rename this note to \`Kyoto\` while it is open. The block switches to the
\`trips/Kyoto\` folder straight away, and **Copy** and **Bake** keep working.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/rename-lab/trips/Tokyo/Tokyo plans.md`,
        content: `# Tokyo plans

- Book a table at a sushi counter in Ginza
- Walk around Yanaka on Sunday morning
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/rename-lab/trips/Kyoto/Kyoto plans.md`,
        content: `# Kyoto plans

- See Fushimi Inari at sunrise, before the crowds
`,
    },

    // -----------------------------------------------------------------------
    // Template notes (used by the `template` option, see notes 09 and 15)
    // -----------------------------------------------------------------------
    {
        path: `${SHOWCASE_FOLDER}/vault-lab/Anywhere.md`,
        content: `# Anywhere

- Renew the passport before the Japan trip #moc-anywhere
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/templates/bullet-link.md`,
        content: `- {{content}} — {{link}}\n`,
    },
    {
        path: `${SHOWCASE_FOLDER}/templates/compact-table.md`,
        content: `| {{file}} | {{content}} |\n`,
    },
    {
        path: `${SHOWCASE_FOLDER}/templates/idea-suffix.md`,
        content: `{{content}} · {{file}}\n`,
    },

    // -----------------------------------------------------------------------
    // Showcase notes
    // -----------------------------------------------------------------------
    {
        path: `${SHOWCASE_FOLDER}/01 - Basic list extraction.md`,
        content: `# 01 — Basic list extraction

Extracts all heading sections that contain "Action items" from the data folder.

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
recursive: false
\`\`\`

**What to notice:**
- The \`folder\` key is relative to the vault root.
- \`element: Heading\` extracts the heading and all content below it until the next same-level heading.
- \`filter\` accepts any text filter — here \`contains()\` does a simple substring match.
- Hover over the block to reveal the **Copy** and **Bake** toolbar buttons.

## The whole vault

An empty \`folder\` scans the entire vault. With \`recursive: true\` that
includes every subfolder, so this block finds a note in
\`${SHOWCASE_FOLDER}/vault-lab\` that no other block in the showcase watches:

\`\`\`moc
folder: ""
element: List
filter: has_tag("#moc-anywhere")
recursive: true
\`\`\`

**What to notice:**
- \`folder: ""\` needs the quotes. Without them, YAML reads an empty value as
  "nothing" and the block reports a missing folder.
- Whole-vault blocks read every note on each refresh, so in a large vault prefer
  a narrower folder, or a \`fileLimit\`, when you can.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/02 - Tasks and completion filters.md`,
        content: `# 02 — Tasks and completion filters

Use \`element: Task\` to extract only checkbox items. Combine with
\`is_completed()\` or \`is_incomplete()\` to filter by state.

### Incomplete tasks across all project notes

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
\`\`\`

### Completed tasks only

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_completed()
recursive: true
\`\`\`

**What to notice:**
- \`is_completed()\` and \`is_incomplete()\` are only meaningful for \`Task\` (and \`List\`) elements.
- The wizard hides these filters when a non-task element is selected.
- The checkboxes above are **live** — tick one and it updates in its source note. See [[13 - Interactive tasks]].
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/03 - Headings extraction.md`,
        content: `# 03 — Headings extraction

\`element: Heading\` extracts entire heading sections (the heading line plus all
content until the next heading of equal or higher level).

### Extract all "Decisions" sections

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Decisions")
recursive: true
\`\`\`

**What to notice:**
- The extracted block includes the heading AND the body content below it.
- Use \`groupBy: folder\` to organise output when scanning recursively.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/04 - Paragraphs and callouts.md`,
        content: `# 04 — Paragraphs and callouts

### Paragraphs mentioning "aligned"

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Paragraph
filter: contains("aligned")
recursive: true
\`\`\`

### Callouts tagged #decision

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Callout
filter: has_tag("#decision")
recursive: true
\`\`\`

**What to notice:**
- \`Paragraph\` captures continuous text blocks (no bullets, no headings).
- \`Callout\` targets callouts such as \`> [!decision]\`. Plain \`> ...\` quotes are not callouts and are not matched.
- \`has_tag()\` matches exact tags and subtags — e.g., \`has_tag("#project")\` also matches \`#project/subtag\`.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/05 - Advanced filters.md`,
        content: `# 05 — Advanced filters

### Boolean logic: AND / OR / NOT

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: List
filter: contains("review") OR contains("report")
recursive: true
\`\`\`

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete() AND NOT contains("budget")
recursive: true
\`\`\`

### Property (frontmatter) equality

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: List
filter: properties(status == "active")
recursive: true
\`\`\`

### Numeric comparison operators

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: List
filter: properties(priority <= 2)
recursive: true
\`\`\`

### Date comparison

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Decisions") AND properties(date >= "2026-01-01")
recursive: true
\`\`\`

### Regex matching

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: List
filter: matches("/vendor|contract/i")
recursive: true
\`\`\`

**What to notice:**
- \`properties()\` filters operate on YAML frontmatter before reading file contents — very efficient.
- Comparison operators \`>\`, \`<\`, \`>=\`, \`<=\`, \`!=\` work on numbers and ISO date strings.
- \`matches()\` accepts plain strings or \`/pattern/flags\` regex syntax.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/06 - Grouping and sorting.md`,
        content: `# 06 — Grouping and sorting

### Group by frontmatter property

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
groupBy: property(project)
recursive: true
showCount: true
\`\`\`

### Group by folder

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
groupBy: folder
recursive: true
showCount: true
\`\`\`

### Sort by name ascending

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Decisions")
sort: name asc
recursive: true
\`\`\`

### Sort by creation time, newest first

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
sort: ctime desc
recursive: true
\`\`\`

**What to notice:**
- \`groupBy\` options: \`folder\`, \`tag\`, \`cday\`, \`mday\`, \`property(key)\`.
- \`showCount: true\` appends result counts globally and per group heading.
- \`sort\` fields: \`name\`, \`ctime\`, \`mtime\` — each with \`asc\` or \`desc\`.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/07 - Limit offset and pagination.md`,
        content: `# 07 — Limits, offsets and pagination

Limits come in two units, and mixing them up is the most common source of
surprise. **Files** are the notes that get scanned. **Results** are the individual
matched elements that come out.

## Limiting files

\`fileLimit\` caps how many notes are scanned. It is the only limit that saves work,
because notes beyond it are never read at all.

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
sort: name asc
fileLimit: 2
recursive: true
showCount: true
\`\`\`

\`fileOffset\` skips notes before that, so the two together page through notes:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
sort: name asc
fileOffset: 1
fileLimit: 1
recursive: true
showCount: true
\`\`\`

## Limiting results

\`blockLimit\` caps how many matched elements are shown in total, regardless of how
many notes they came from. This is usually what you actually want:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
blockLimit: 3
showCount: true
\`\`\`

Note the count at the bottom: it reads \`3 of N results\`, so a limited view never
hides how much is really outstanding.

\`blockOffset\` is the matching page control — this is the *next* page of the block
above:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
blockOffset: 3
blockLimit: 3
showCount: true
\`\`\`

## Keeping one note from hogging the list

A \`blockLimit\` on its own can be filled entirely by a single busy note, hiding every
other note from view. \`blocksPerFile\` caps the contribution of any one note, so the
result stays a map rather than an excerpt:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
blocksPerFile: 1
blockLimit: 5
showCount: true
\`\`\`

**What to notice:**
- \`fileLimit\`/\`fileOffset\` count **notes**; \`blockLimit\`/\`blockOffset\` count **results**.
- \`blocksPerFile\` keeps the first matches of each note, in document order.
- Combine any of them with \`sort\` for stable, predictable pages.
- An offset of \`0\` is the same as omitting it.
- \`limit\` and \`offset\` still work as the old names for \`fileLimit\` and \`fileOffset\`.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/08 - Exclude folders and files.md`,
        content: `# 08 — Exclude folders and files

The \`excludeFolder\` and \`excludeFile\` options let you skip specific paths even
when \`recursive: true\` would normally include them.

### Exclude a subfolder

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
recursive: true
excludeFolder: ${SHOWCASE_FOLDER}/data/Archive
\`\`\`

### Exclude a specific file

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
recursive: true
excludeFile: ${SHOWCASE_FOLDER}/data/Old portfolio retirement
\`\`\`

### Exclude multiple (array syntax)

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Action items")
recursive: true
excludeFolder: ["${SHOWCASE_FOLDER}/data/Archive"]
excludeFile: ["${SHOWCASE_FOLDER}/data/Old portfolio retirement"]
\`\`\`

**What to notice:**
- Paths are relative to vault root, without leading slash.
- You can pass a single string or a JSON array for multiple exclusions.
- \`excludeFile\` accepts paths with or without the \`.md\` extension.
- Edits to excluded notes don't trigger a refresh, since they can't change the output.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/09 - Template output formatting.md`,
        content: `# 09 — Template output formatting

The \`template\` option lets you customise how each matched element is rendered.
Unlike other options, \`template\` does **not** take inline text — it takes the
**name of a template note**, and that note's content is the format string,
using \`{{placeholder}}\` syntax.

Available placeholders (used inside the template note):

| Placeholder | Value |
|-------------|-------|
| \`{{content}}\` | The matched element text |
| \`{{file}}\` | Source file basename (no extension) |
| \`{{path}}\` | Source file path (relative to vault root) |
| \`{{link}}\` | Wiki-link to the source file |

## Set up the template folder first

Before the blocks below work, point the plugin at this showcase's template notes:

1. Open **Settings → Maps of Content**.
2. Set **Template folder** to \`${SHOWCASE_FOLDER}/templates\`.

Two template notes were already created for you:
- [[bullet-link]] — contains \`- {{content}} — {{link}}\`
- [[compact-table]] — contains \`| {{file}} | {{content}} |\`

### Render each match as a linked bullet

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Callout
filter: has_tag("#decision")
recursive: true
template: bullet-link
\`\`\`

### Compact table-style output

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Paragraph
filter: contains("approved") OR contains("archived")
recursive: true
template: compact-table
\`\`\`

**What to notice:**
- \`template\` references a note by name, resolved inside the configured **Template folder**.
- \`template\` is applied after \`applyFnR\` find-and-replace rules.
- Multi-line elements are passed as a single string to the template.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/10 - Find and replace rules.md`,
        content: `# 10 — Find and replace rules

The \`applyFnR\` option applies named find-and-replace rules to each matched
element before rendering. Rules are defined once in **Settings → Maps of Content**
and can be reused across multiple MOC blocks.

## Set up a rule first

Before the blocks below work, you need to define a rule in settings:

1. Open **Settings → Maps of Content**.
2. Under **Find and replace**, select **+ Add rule** and fill in:
   - **Rule name**: \`strip-hashes\`
   - **Find pattern**: \`/^#{1,6}\\s+/gm\`
   - **Replace with**: *(leave empty)*
3. Select **Add rule** to save it.

## Apply a single rule

This block extracts "Decisions" headings and strips the leading \`##\` from output:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Decisions")
recursive: true
applyFnR: strip-hashes
\`\`\`

## Chain multiple rules

You can apply rules in sequence using array syntax. Add a second rule first:

1. **Rule name**: \`add-prefix\`
2. **Find pattern**: \`^(.+)\`
3. **Replace with**: \`→ $1\`

Then chain both:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Decisions")
recursive: true
applyFnR: ["strip-hashes", "add-prefix"]
\`\`\`

**What to notice:**
- Rules are applied in the order listed — output of rule 1 is the input of rule 2.
- Patterns starting and ending with \`/\` are treated as regex (e.g., \`/^#+ /gm\`).
- Literal strings replace all occurrences (equivalent to a global replace).
- The wizard lets you add and reorder rules visually under the "Find and replace" section.
- Once a rule rewrites the matched text, any task checkboxes in the output become **disabled** — the plugin can no longer map a checkbox back to its source line. See [[13 - Interactive tasks]].
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/11 - Copy Bake and live refresh.md`,
        content: `# 11 — Copy, Bake and live refresh

This note demonstrates the toolbar buttons and the live auto-refresh feature.

## Toolbar buttons

Hover over any MOC block below to reveal two buttons:

- **Copy** — Copies the rendered Markdown to your clipboard (does not modify the note).
- **Bake** — Permanently replaces the dynamic \`moc\` code block with the static
  rendered Markdown directly in this note. Great for archiving a snapshot.

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
showCount: true
\`\`\`

## Live auto-refresh

MOC blocks **automatically re-render** whenever a Markdown file in the watched
folder is created, modified, deleted, renamed, or moved — no need to close and
reopen the note. Renames and moves have their own walkthrough in
[[15 - Renames and moves]].

**Try it:**
1. Keep this note open in Obsidian.
2. Open \`${SHOWCASE_FOLDER}/data/Podcast planning.md\`.
3. Add a new task: \`- [ ] A brand new task\`.
4. Save. Watch the block above update within half a second.

> The refresh is debounced (500 ms) to avoid flickering on rapid saves.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/12 - Separators and dynamic parameters.md`,
        content: `# 12 — Separators and dynamic parameters

## Block & note separators

\`blockSeparator\` controls the spacing between multiple matched blocks from the
**same** note. \`noteSeparator\` controls the spacing between blocks from
**different** notes.

### Block separator: divider between blocks in the same note

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
blockSeparator: divider
\`\`\`

### Note separator: no extra spacing between notes

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
noteSeparator: none
\`\`\`

**What to notice:**
- \`blockSeparator\` values: \`none\` (default), \`divider\` (\`---\`), \`newline\` (blank line).
- \`noteSeparator\` values: \`newline\` (default), \`divider\` (\`---\`), \`none\`.
- "Podcast planning" has three incomplete tasks in a row, so it's the easiest note to see \`blockSeparator\` on.

## Dynamic parameters

Dynamic parameters let a \`moc\` block adapt to the note it's placed in — handy
when reusing the same block template across many notes (e.g. one MOC note per
project folder).

- \`{{this.filename}}\` → current note's name (without \`.md\`)
- \`{{this.folder}}\` → name of the folder containing the current note
- \`{{this.path}}\` → current note's full path (without \`.md\`)

This note lives directly inside \`${SHOWCASE_FOLDER}\`, so \`{{this.folder}}\`
expands to \`${SHOWCASE_FOLDER}\` — the block below resolves to the same
\`data\` folder used throughout this showcase:

\`\`\`moc
folder: "{{this.folder}}/data"
element: Heading
filter: contains("Action items")
recursive: true
\`\`\`

**What to notice:**
- Dynamic parameters work inside both \`folder\` and \`filter\`.
- They're expanded relative to whichever note the \`moc\` block lives in, not the showcase notes specifically.
- A \`folder\` that starts with \`{{\` must be quoted. Without the quotes, YAML
  reads the braces as something else and the block fails to load. The
  **Create map of content block** wizard adds them for you.
- Date parameters such as \`{{now:YYYY-MM}}\` work the same way. See
  [[16 - Relative dates]].
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/13 - Interactive tasks.md`,
        content: `# 13 — Interactive tasks

Task checkboxes inside a rendered MOC block are **live**. Ticking one writes the
change straight back to the note the task came from, so you can work through an
aggregated list without opening each source note.

### Everything still open, across all project notes

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
showCount: true
\`\`\`

**Try it:**
1. Tick any checkbox above.
2. Open the source note named in the heading — the matching \`- [ ]\` is now \`- [x]\`.
3. Come back here. Because the filter is \`is_incomplete()\` and blocks auto-refresh,
   the task you completed has dropped out of the list on its own.

### Tasks found inside other elements

Interactive tasks are not limited to \`element: Task\`. The block below extracts whole
\`Decisions\` sections, and the tasks that happen to live inside them are clickable too:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Heading
filter: contains("Decisions")
recursive: true
\`\`\`

## Write-back is guarded

Before writing, the plugin checks that the target line still reads exactly as it did
when the block was rendered. If the note changed in the meantime — an edit in another
pane, or a sync from another device — the write is skipped, you get a notice, and the
block refreshes to show the current state.

**Try it:**
1. Open \`${SHOWCASE_FOLDER}/data/Website redesign kickoff.md\` in a second pane.
2. Edit the text of \`- [ ] Update documentation for the content team\` (for example, add a word).
3. Without saving focus back here, tick that task in a block above *before* it refreshes.
4. You get "the source line has changed" instead of a silent overwrite.

A stale view can never clobber newer content.

## When tasks are read-only

Checkboxes are shown but **disabled** when a block uses \`template\` or \`applyFnR\`.
Both options rewrite matched text before rendering, which breaks the link between a
rendered checkbox and its source line:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
applyFnR: strip-hashes
\`\`\`

> This needs the \`strip-hashes\` rule from [[10 - Find and replace rules]]. Once the rule
> exists and actually rewrites something, the checkboxes above grey out — hover one to see
> why. Until then nothing is rewritten, so they stay clickable: the read-only state tracks
> whether the text really changed, not just whether the option is present.

**What to notice:**
- Nested subtasks, ordered-list tasks (\`1. [ ]\`), and tasks inside blockquotes and
  callouts all work.
- Custom states such as \`- [/]\` are treated as checked and become unchecked on the
  first click.
- Toggling from a MOC block is a normal note edit — undo in the source note works as usual.
- To switch the whole feature off, go to **Settings → Maps of Content → Tasks** and
  turn off **Interactive tasks**.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/14 - Jump to source.md`,
        content: `# 14 — Jump to source

A MOC block gathers content from all over your vault. Jump to source is how you get
back: every matched block carries its own button that opens the note it came from,
scrolled to the exact line the block starts at.

### Decisions from every project note

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Callout
filter: has_tag("#decision")
recursive: true
\`\`\`

**Try it:**
1. Hover any block above — a small arrow button appears in its top-right corner.
2. Click it. The source note opens with the cursor on that callout.
3. Go back and hold **Ctrl** (**Cmd** on macOS) while clicking instead — the note
   opens in a new pane, leaving this one in place.

### It is per block, not per note

The block below pulls several tasks out of the same handful of notes. Each matched
task has its own button pointing at its own line, so you land on the task you clicked
rather than at the top of the file:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/data
element: Task
filter: is_incomplete()
recursive: true
\`\`\`

**What to notice:**
- The heading above each group is still an ordinary \`[[wikilink]]\` to the whole note —
  the jump button is the line-precise counterpart to it.
- Jump buttons appear on every element type, not just tasks.
- Jumping never modifies anything; it is purely navigation. Compare with
  [[13 - Interactive tasks]], which does write back.
- To hide the buttons, go to **Settings → Maps of Content → Tasks** and turn off
  **Jump to source**.
`,
    },
    {
        path: `${SHOWCASE_FOLDER}/15 - Renames and moves.md`,
        content: `# 15 — Renames and moves

Blocks stay current when notes are renamed or moved, not just when they're edited.
Everything here works on the sandbox folder \`${SHOWCASE_FOLDER}/rename-lab\`, so
feel free to drag things around. Running **Create showcase** again resets it.

## Notes moving in, out and around

This block watches \`rename-lab/inbox\`:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/rename-lab/inbox
element: List
filter: has_tag("#idea")
showCount: true
\`\`\`

**Try it** — keep this note open with the file explorer visible:
1. **Move in:** drag [[Parked idea]] from \`rename-lab/parking\` into \`rename-lab/inbox\`.
   It appears in the block above and the count goes up.
2. **Move out:** drag it back to \`parking\`. It disappears again.
3. **Rename:** rename [[Idea one]] to something else. The note heading in the block
   updates, and its link still opens the note.

## Template edits

This block formats each idea with the [[idea-suffix]] template, which lives in
\`${SHOWCASE_FOLDER}/templates\` — outside the watched folder.

> Needs **Settings → Maps of Content → Template folder** set to
> \`${SHOWCASE_FOLDER}/templates\`, as in [[09 - Template output formatting]].

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/rename-lab/inbox
element: List
filter: has_tag("#idea")
template: idea-suffix
\`\`\`

**Try it:** open [[idea-suffix]] and change \`· {{file}}\` to \`· from {{link}}\`.
The block above picks up the new format as soon as you stop typing.

## A folder that no longer exists

When the watched folder is renamed or moved, the block says so rather than claiming
the folder is empty. This block points at a folder that was never created:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/rename-lab/folder-that-was-renamed
element: List
filter: has_tag("#idea")
\`\`\`

**Try it:** rename the \`rename-lab/inbox\` folder. The first two blocks in this note
switch to the same error. Rename it back to \`inbox\` and they recover on their own.
Blocks are not rewritten to follow the folder — update \`folder:\` to the new name.

## Renaming the note that holds the block

Blocks using \`{{this.filename}}\`, \`{{this.folder}}\` or \`{{this.path}}\` follow
the note they're in when it's renamed. Open [[Tokyo]] and follow the steps there:
renaming it to \`Kyoto\` makes its block switch from the \`trips/Tokyo\` folder to
\`trips/Kyoto\`.

**What to notice:**
- A move is caught from both ends: a note entering the watched folder and a note
  leaving it both refresh the block.
- Renaming a folder counts as a move for every note inside it.
- Refreshes are debounced, so moving many notes at once causes a single re-render.
- Edits inside an \`excludeFolder\` or to an \`excludeFile\` don't trigger a refresh.
`,
    },
];

/**
 * Notes for the links and tags walkthrough: a client project hub that links
 * to its brief and budget, calls that link back to it, and one note nothing
 * links to, so every example shows which notes `from` leaves out.
 */
function buildLinkNotes(): { path: string; content: string }[] {
    const lab = `${SHOWCASE_FOLDER}/link-lab`;
    return [
        {
            path: `${lab}/Acme brand refresh.md`,
            content: `---
client: Acme
status: active
---
# Acme brand refresh

The hub note for the project. It links to its working notes:

- [[Acme brand brief]]
- [[Acme brand budget]]

## Tasks
- [ ] Present the first logo round
`,
        },
        {
            path: `${lab}/Acme brand brief.md`,
            content: `---
tags: [client/acme]
---
# Acme brand brief

## Tasks
- [ ] Confirm the target audience with Acme's marketing lead
- [x] Collect the old brand guidelines
- [ ] List three competitors to compare against
`,
        },
        {
            path: `${lab}/Acme brand budget.md`,
            content: `# Acme brand budget

## Tasks
- [ ] Get a quote for the photo shoot
- [ ] Agree the payment schedule #client/acme
`,
        },
        {
            path: `${lab}/calls/Kickoff call with Acme.md`,
            content: `---
tags: [client/acme, meeting]
---
# Kickoff call with Acme

About [[Acme brand refresh]].

## Decisions
- Keep the green, drop the gradient #decision

## Action items
- [ ] Send Acme the moodboard by Friday
- [x] Share the project timeline
`,
        },
        {
            path: `${lab}/calls/Studio standup.md`,
            content: `---
tags: [meeting]
---
# Studio standup

- [[Acme brand refresh]]: logo round is half done.
- This note also links to [[17 - Links and tags]], so it shows up in that note's own \`from: backlinks\` block.

## Action items
- [ ] Book the meeting room for the Acme review
`,
        },
        {
            path: `${lab}/Unrelated errands.md`,
            content: `# Unrelated errands

Nothing links here and this note links nowhere, so no \`from\` block in
note 17 of the showcase reads it, even though it sits in the same folder.

## Tasks
- [ ] Renew the studio's domain name
- [ ] Order more printer paper
`,
        },
        {
            path: `${SHOWCASE_FOLDER}/18 - Current note panel.md`,
            content: `# 18 — Current note panel

Every other note in this showcase holds its blocks in the note. The **current note
panel** holds them in the right sidebar instead, and points them at whichever note
you have open. No note needs a block of its own.

## Try it

1. Run **Maps of Content: Open current note panel** from the Command Palette.
2. Open [[Acme brand refresh]]. The panel lists the open tasks from the notes that
   link to it, and under **Mentions** the list items that link to it.
3. Open [[Acme brand brief]]. Only the hub links to the brief, so the panel switches
   to the hub's open task and the hub's list item that links to the brief.
4. Tick a task in the panel. It is ticked in its own note, just as in a block.
5. Click a section heading to fold it away.

While the panel or another non-note tab has focus, it keeps showing the last note
you opened.

## Choosing the sections

Go to **Settings → Maps of Content → Side panel**. Each section is a title and a
block written as inside a \`moc\` code block, without the fences. The two sections
it starts with are:

\`\`\`yaml
# Open tasks linking here
from: backlinks
element: Task
filter: is_incomplete()
\`\`\`

\`\`\`yaml
# Mentions
from: backlinks
element: List
filter: contains("[[{{this.filename}}")
blocksPerFile: 5
\`\`\`

In a section, the open note is "this note": \`from: backlinks\`, \`from: links\`
and \`{{this.filename}}\` all refer to it.

## Sections to copy

Decisions from the calls about the open note:

\`\`\`yaml
from: backlinks
folder: ${SHOWCASE_FOLDER}/link-lab/calls
element: List
filter: has_tag("#decision")
\`\`\`

Open tasks in the notes the open note links to, for hub notes such as
[[Acme brand refresh]]:

\`\`\`yaml
from: links
element: Task
filter: is_incomplete()
\`\`\`

**Try it:** add the second one as a section, then open [[Acme brand refresh]]. The
brief's and budget's tasks appear under it. Use the arrows in settings to move it
to the top.

**What to notice:**
- Sections update live, and the jump button opens the line a result came from.
- A mistake in one section shows as an error in that section only.
- **Reset to defaults** in settings brings back the two starting sections.
`,
        },
        {
            path: `${SHOWCASE_FOLDER}/17 - Links and tags.md`,
            content: `# 17 — Links and tags

Every other note in this showcase picks its notes by **folder**. The \`from\` key
picks them by **links and tags** instead, so a block can follow the way your notes
connect rather than where they are filed.

The examples read the \`link-lab\` folder: [[Acme brand refresh]] is a project hub
that links to its brief and budget, two calls link back to it, and
[[Unrelated errands]] has no links at all.

## Notes linking to a note

Open tasks from every note that links to [[Acme brand refresh]], wherever it is filed:

\`\`\`moc
from: backlinks([[Acme brand refresh]])
element: Task
filter: is_incomplete()
\`\`\`

## Notes a note links to

Open tasks from the notes the hub links to, its brief and budget:

\`\`\`moc
from: links([[Acme brand refresh]])
element: Task
filter: is_incomplete()
\`\`\`

## This note's own backlinks

Without a note name, \`backlinks\` and \`links\` mean the note the block is in.
[[Studio standup]] links to this note, so its tasks show here. Put a block like
this in a project note and it gathers everything that mentions the project.

\`\`\`moc
from: backlinks
element: Task
filter: is_incomplete()
\`\`\`

## Notes with a tag

Every note tagged \`#client/acme\` in its properties or its text. \`tag(#client)\`
would include it too, because subtags count.

\`\`\`moc
from: tag(#client/acme)
element: Task
filter: is_incomplete()
\`\`\`

## Narrowing to a folder

With \`folder\`, \`from\` only reads the chosen notes inside it. These are the
backlinks of the hub that are calls:

\`\`\`moc
from: backlinks([[Acme brand refresh]])
folder: ${lab}/calls
element: List
filter: has_tag("#decision") OR is_incomplete()
\`\`\`

## Several sources at once

A list reads the notes that match **any** entry, each note once. Write one entry per
line, so the brackets need no quotes:

\`\`\`moc
from:
  - links([[Acme brand refresh]])
  - tag(#meeting)
element: Task
filter: is_incomplete()
groupBy: folder
\`\`\`

The same blocks can also live in a sidebar that follows the note you have open.
See [[18 - Current note panel]].

## A common mistake

YAML reads \`from: #client\` as an empty value followed by a comment. The block
says so and suggests \`tag(#client)\`:

\`\`\`moc
from: #client
element: Task
filter: is_incomplete()
\`\`\`

**Try it:** add \`[[Acme brand refresh]]\` anywhere in [[Unrelated errands]]. Its tasks
join the first block within a second, without touching this note. Remove the link
and they leave again.

**What to notice:**
- Without \`folder\`, \`from\` reads from the whole vault.
- A note that links to itself is not its own backlink.
- Filters, grouping, sorting, limits, templates and ticking tasks work as usual.
- If the named note does not exist, the block says so instead of showing nothing.
- The wizard's **Notes** row writes \`from\` for you, with suggestions for notes and tags.
`,
        },
    ];
}

/**
 * Notes for the relative dates walkthrough. Their dates are set relative to the
 * moment the showcase is created, so the examples show results whenever it is
 * run instead of drifting out of range like fixed sample dates would.
 */
function buildRelativeDateNotes(): { path: string; content: string }[] {
    const now = moment();
    const day = (offset: number) => now.clone().add(offset, 'days').format('YYYY-MM-DD');
    const hour = (offset: number) => now.clone().add(offset, 'hours').format('YYYY-MM-DDTHH:mm');
    const thisMonth = now.format('YYYY-MM');
    const lab = `${SHOWCASE_FOLDER}/date-lab`;

    const project = (name: string, due: string, tasks: string) => ({
        path: `${lab}/projects/${name}.md`,
        content: `---
due: ${due}
---
# ${name}

${tasks}
`,
    });

    const meeting = (name: string, start: string, agenda: string) => ({
        path: `${lab}/meetings/${name}.md`,
        content: `---
start: ${start}
---
# ${name}

${agenda}
`,
    });

    return [
        project('Tax return', day(-2), '- [ ] Send laptop receipts to the accountant\n- [ ] Review and sign the draft return\n- [x] Download bank statements'),
        project('Podcast episode 1', day(0), '- [ ] Export the final mix\n- [ ] Upload with show notes'),
        project('Website launch', day(3), '- [ ] Set up redirects for the old blog\n- [x] Pick the hero illustration'),
        project('Japan trip', day(35), '- [ ] Book flights to Tokyo'),
        meeting('Weekly sync', hour(-5), '- Launch checklist\n- Podcast schedule'),
        meeting('Design review', hour(3), '- Walk through the pricing page layouts'),
        meeting('Contractor call', hour(50), '- Worktop choice and tiling dates'),
        {
            path: `${lab}/journal/${day(0)}.md`,
            content: `# ${day(0)}

- Try a weekly review template #idea
- Lunch with Sam to talk about the illustrations
`,
        },
        {
            path: `${lab}/journal/${day(-3)}.md`,
            content: `# ${day(-3)}

- Batch all meetings into Tuesdays #idea
- Prepare for the ${day(0)} podcast release
`,
        },
        {
            path: `${lab}/journal/${day(-10)}.md`,
            content: `# ${day(-10)}

- Keep a reading list on the studio site #idea
`,
        },
        {
            path: `${lab}/months/${thisMonth}/Month goals.md`,
            content: `# Goals for ${thisMonth}

- Launch the new studio website
- Release the first podcast episode
`,
        },
        {
            path: `${SHOWCASE_FOLDER}/16 - Relative dates.md`,
            content: `# 16 — Relative dates

A date parameter in double braces stands for a **point in time** relative to
now, such as \`{{startOfDay}}\` or \`{{now-2h}}\`. Like \`{{this.filename}}\`, it is
replaced with text before the block runs, so a block such as "due this week"
stays current without editing.

The sample notes in \`date-lab\` were dated relative to the moment you ran
**Create showcase**. Run it again to refresh them.

## Building blocks

| You write | Means |
|-----------|-------|
| \`{{now}}\` | This moment |
| \`{{startOfDay}}\`, \`{{endOfDay}}\` | The first and last moment of today |
| \`{{startOfWeek}}\`, \`{{endOfMonth}}\`, \`{{startOfYear}}\`, … | Edges of the current week, month or year |
| \`{{now-2h}}\`, \`{{startOfDay-7d}}\`, \`{{endOfDay+2w}}\` | Moved by hours (\`h\`), days (\`d\`), weeks (\`w\`), months (\`m\`) or years (\`y\`) |
| \`{{startOfMonth-1m}}\`, \`{{endOfWeek+1w}}\` | Edges of last month, next week, and so on |
| \`{{now:YYYY-MM}}\` | Formatted as text, for folders and \`contains()\` |

Every parameter is a single moment, so a range is written as two comparisons.

## Due today

From the first to the last moment of today:

\`\`\`moc
folder: ${lab}/projects
element: Task
filter: is_incomplete() AND properties(due >= {{startOfDay}}) AND properties(due <= {{endOfDay}})
\`\`\`

\`due: ${day(0)}\` has no time, so it means midnight at the start of that day in
your time zone, which falls inside today's range.

## Overdue

Due before today began:

\`\`\`moc
folder: ${lab}/projects
element: Task
filter: is_incomplete() AND properties(due < {{startOfDay}})
\`\`\`

## Due this week

\`\`\`moc
folder: ${lab}/projects
element: Task
filter: is_incomplete() AND properties(due >= {{startOfWeek}}) AND properties(due <= {{endOfWeek}})
\`\`\`

Weeks start on the day your Obsidian language uses.

## Due in the next 7 days

From the start of today to the end of the day a week from now:

\`\`\`moc
folder: ${lab}/projects
element: Task
filter: is_incomplete() AND properties(due >= {{startOfDay}}) AND properties(due <= {{endOfDay+7d}})
groupBy: property(due)
showCount: true
\`\`\`

"Japan trip", due in 35 days, stays out until it comes within a week.

## Meetings in the next 12 hours

The meetings in \`date-lab/meetings\` have a \`start\` date and time. \`{{now}}\`
keeps the time of day, and \`h\` moves it by hours:

\`\`\`moc
folder: ${lab}/meetings
element: Heading
filter: properties(start >= {{now}}) AND properties(start <= {{now+12h}})
\`\`\`

The weekly sync started five hours ago and the contractor call is two days away, so only
the design review shows. \`{{now}}\` is as of the last time the block rendered.

## This week's journal ideas

Daily notes rarely have a date property, but their filename is a date.
\`file.day\` reads it as midnight of that day:

\`\`\`moc
folder: ${lab}/journal
element: List
filter: has_tag("#idea") AND properties(file.day >= {{startOfDay-7d}})
sort: name desc
\`\`\`

The entry from ten days ago is left out. Swap \`{{startOfDay-7d}}\` for
\`{{startOfMonth}}\` to see everything from this month instead.

## Everything but today's entry

Parameters work in \`excludeFolder\` and \`excludeFile\` too. This block
leaves out today's daily note:

\`\`\`moc
folder: ${lab}/journal
element: List
filter: has_tag("#idea")
excludeFile: ${lab}/journal/{{now:YYYY-MM-DD}}
\`\`\`

## Recently edited

\`file.mtime\` and \`file.ctime\` are the moments a note was last modified and
created:

\`\`\`moc
folder: ${lab}/projects
element: Heading
filter: properties(file.mtime >= {{now-1h}})
\`\`\`

**Try it:** every project shows now, because the showcase was just created. An
hour from now the list is empty; edit one project note and it comes back.

## Mentions of today's date

A format after the colon controls the text a parameter becomes. Here it is just
the date, to search for it:

\`\`\`moc
folder: ${lab}/journal
element: List
filter: contains("{{now:YYYY-MM-DD}}")
\`\`\`

## This month's folder

\`{{now:YYYY-MM}}\` becomes the current month, so this block always reads the
folder for the month you are in:

\`\`\`moc
folder: ${lab}/months/{{now:YYYY-MM}}
element: List
filter: contains("")
\`\`\`

Next month's folder has not been created yet, so this block reports it as
missing, the same as any folder that does not exist:

\`\`\`moc
folder: ${lab}/months/{{now+1m:YYYY-MM}}
element: List
filter: contains("")
\`\`\`

**Try it:** create a note in the folder named in the error. The block picks it
up straight away.

## Mistakes are reported

A parameter that looks like a date but isn't one shows an error instead of
being searched for as text. \`today\` is a whole day, not a moment:

\`\`\`moc
folder: ${lab}/projects
element: Task
filter: properties(due < {{today}})
\`\`\`

Offsets are whole numbers, so half an hour is reported too:

\`\`\`moc
folder: ${lab}/meetings
element: Heading
filter: properties(start >= {{now-0.5h}})
\`\`\`

A misspelt note parameter is reported, wherever it is used:

\`\`\`moc
folder: ${lab}/journal
element: List
filter: contains("{{this.filname}}")
\`\`\`

Every \`{{…}}\` in a block is a parameter, so one the plugin does not know is
always a mistake, such as this typo for \`{{now}}\`:

\`\`\`moc
folder: ${lab}/months/{{nwo:YYYY-MM}}
element: List
filter: contains("")
\`\`\`

To search notes for literal braces, escape them in a regular expression. This
finds template placeholders such as \`{{content}}\` in the showcase's template
notes; the error from \`contains("{{content}}")\` suggests the same:

\`\`\`moc
folder: ${SHOWCASE_FOLDER}/templates
element: Paragraph
filter: matches("\\{\\{content\\}\\}")
\`\`\`

## Build one with the wizard

**Try it:**
1. Run **Create map of content block** from the command palette.
2. Set **Folder** to \`${lab}/projects\` and **Element** to \`Task\`.
3. Add a filter, choose **file property**, and pick \`due\`.
4. In the operator menu, choose a preset such as **is this week**. The wizard
   writes the range with \`{{startOfWeek}}\` and \`{{endOfWeek}}\` for you.
5. Or keep an operator such as \`<=\`, and in the value menu choose a moment under
   **Relative to now**, then an offset and a unit, such as **Start of day**,
   \`-7\`, **days**. **Pick a date…** at the top of the same menu gives a fixed date.

The property list also offers \`file.day\`, \`file.ctime\` and \`file.mtime\`.

**What to notice:**
- When both sides are dates, they compare as moments. A date without a time is
  midnight at the start of that day in your time zone. An equality check such as
  \`due == {{startOfDay}}\` only matches that exact moment, so use a range to
  match a whole day.
- Leave this note open past midnight and the blocks move on to the new day by
  themselves, also after your device wakes from sleep.
- **Bake** writes a snapshot: the baked text keeps the results of the moment you
  baked it.
- The word \`"today"\` in quotes is just text, compared like any other.
`,
        },
    ];
}

/**
 * Use-case notes: a small, realistic vault (projects, meetings, reading notes,
 * a journal) and five dashboards built on it. Dates are set relative to the
 * moment the showcase is created, so "overdue" and "next 7 days" always have
 * results.
 */
function buildUseCaseNotes(): { path: string; content: string }[] {
    const now = moment();
    const day = (offset: number) => now.clone().add(offset, 'days').format('YYYY-MM-DD');
    const weekday = (offset: number) => now.clone().add(offset, 'days').format('dddd D MMMM');
    const uc = `${SHOWCASE_FOLDER}/Use cases`;

    return [
        {
            path: `${uc}/Dashboards/Decisions log.md`,
            content: `Every decision from every meeting, newest first.

\`\`\`moc
folder: ${uc}/Meetings
element: List
filter: has_tag("#decision")
sort: name desc
\`\`\`
`,
        },
        {
            path: `${uc}/Dashboards/Ideas inbox.md`,
            content: `Ideas tagged #idea anywhere in the vault, from journal entries and project notes.

\`\`\`moc
folder: ${uc}
element: List
filter: has_tag("#idea")
recursive: true
excludeFolder: ${uc}/Dashboards
\`\`\`
`,
        },
        {
            path: `${uc}/Dashboards/Overdue.md`,
            content: `Open tasks from projects whose due date has passed. This list moves on to the new day by itself.

\`\`\`moc
folder: ${uc}/Projects
element: Task
filter: is_incomplete() AND properties(due < {{startOfDay}})
\`\`\`

## Due in the next 7 days

\`\`\`moc
folder: ${uc}/Projects
element: Task
filter: is_incomplete() AND properties(due >= {{startOfDay}}) AND properties(due <= {{endOfDay+7d}})
\`\`\`
`,
        },
        {
            path: `${uc}/Dashboards/Reading highlights.md`,
            content: `Highlights from the books and essays I rated 4 or 5.

\`\`\`moc
folder: ${uc}/Reading
element: Callout
filter: properties(rating >= 4)
groupBy: property(author)
blockSeparator: newline
\`\`\`
`,
        },
        {
            path: `${uc}/Dashboards/This week.md`,
            content: `Everything still open across my projects, collected live from each project note. Tick a task here and it is ticked in its note.

\`\`\`moc
folder: ${uc}/Projects
element: Task
filter: is_incomplete() AND properties(status == "active")
showCount: true
\`\`\`
`,
        },
        {
            path: `${uc}/Projects/Garden plan.md`,
            content: `---
status: someday
area: Home
---
# Garden plan

## Tasks
- [ ] Sketch raised beds along the south fence
- [ ] Find a local seed swap
`,
        },
        {
            path: `${uc}/Projects/Japan trip.md`,
            content: `---
status: planning
area: Personal
due: ${day(20)}
---
# Japan trip

Ten days in April: Tokyo, Kanazawa, Kyoto.

## Tasks
- [ ] Book flights before the sale ends
- [ ] Reserve the ryokan in Kanazawa
- [ ] Get a JR pass or work out regional passes

## Notes
- Idea: plan one day around the Kenroku-en garden at opening time #idea
`,
        },
        {
            path: `${uc}/Projects/Kitchen renovation.md`,
            content: `---
status: active
area: Home
due: ${day(-2)}
---
# Kitchen renovation

Cabinets are in. Worktops and tiling are left.

## Tasks
- [x] Sign off the cabinet layout
- [ ] Choose the worktop sample
- [ ] Book the tiler
- [ ] Order the extractor hood

## Notes
- The contractor needs the worktop choice before he can template.
`,
        },
        {
            path: `${uc}/Projects/Podcast launch.md`,
            content: `---
status: active
area: Work
due: ${day(3)}
---
# Podcast launch

Six-episode first season about running a small design studio.

## Tasks
- [x] Record episodes 1 and 2
- [ ] Edit episode 1 and add the intro music
- [ ] Write show notes for episodes 1–2
- [ ] Submit the feed to Apple Podcasts and Spotify

## Notes
- Guests confirmed: Lena (ep. 3) and Marco (ep. 4).
- Idea: turn each episode into a short blog post with the key takeaways #idea

## Decisions from meetings

Every meeting that links to this note. A meeting about two projects links to both,
so the filter keeps only the decisions that name this one.

\`\`\`moc
from: backlinks
folder: ${uc}/Meetings
element: List
filter: has_tag("#decision") AND contains("[[{{this.filename}}]]")
\`\`\`

## Open action items from meetings

\`\`\`moc
from: backlinks
folder: ${uc}/Meetings
element: Task
filter: is_incomplete()
\`\`\`
`,
        },
        {
            path: `${uc}/Projects/Tax return.md`,
            content: `---
status: active
area: Admin
due: ${day(-1)}
---
# Tax return

## Tasks
- [x] Download bank statements
- [ ] Send receipts for the new laptop to the accountant
- [ ] Review the draft return and sign it
`,
        },
        {
            path: `${uc}/Projects/Website redesign.md`,
            content: `---
status: active
area: Work
due: ${day(7)}
---
# Website redesign

New marketing site for the studio. Launch is a week away.

## Tasks
- [x] Audit the current pages and analytics
- [x] Pick the type scale and colour palette
- [ ] Write copy for the pricing page
- [ ] Export hero illustrations at 2x
- [ ] Set up redirects for the old blog URLs
- [ ] Final review with Priya #waiting

## Notes
- Keep the case studies page, but cut it to the best four projects.
- Idea: a small changelog page so returning clients see what's new #idea

## Decisions from meetings

Every meeting that links to this note. A meeting about two projects links to both,
so the filter keeps only the decisions that name this one.

\`\`\`moc
from: backlinks
folder: ${uc}/Meetings
element: List
filter: has_tag("#decision") AND contains("[[{{this.filename}}]]")
\`\`\`

## Open action items from meetings

\`\`\`moc
from: backlinks
folder: ${uc}/Meetings
element: Task
filter: is_incomplete()
\`\`\`
`,
        },
        {
            path: `${uc}/Meetings/${day(-10)} Design review.md`,
            content: `---
type: meeting
date: ${day(-10)}
attendees: [Priya, Sam]
---
# Design review

About [[Website redesign]].

## Notes
- Sam showed two homepage directions. Everyone preferred the calmer one.
- Pricing page needs a comparison table, not three cards.

## Decisions
- Go with direction B for the [[Website redesign]] homepage #decision
- [[Website redesign]]: drop the blog from the main navigation and link it from the footer #decision

## Action items
- [ ] Sam to send the final illustration files
- [x] Priya to share the analytics export
`,
        },
        {
            path: `${uc}/Meetings/${day(-1)} Weekly sync.md`,
            content: `---
type: meeting
date: ${day(-1)}
attendees: [Priya, Sam, Lena]
---
# Weekly sync

## Notes
- [[Website redesign]] is on track for next week.
- [[Podcast launch]]: episode 1 edit is the only blocker.

## Decisions
- Announce the [[Website redesign]] in the first episode of the [[Podcast launch]] #decision

## Action items
- [ ] Priya to draft the launch email
`,
        },
        {
            path: `${uc}/Meetings/${day(-3)} Contractor call.md`,
            content: `---
type: meeting
date: ${day(-3)}
attendees: [Tom]
---
# Contractor call

About [[Kitchen renovation]].

## Notes
- Tom can template the worktop as soon as we choose.

## Decisions
- [[Kitchen renovation]]: quartz worktop, not oak, because it sits next to the sink #decision

## Action items
- [ ] Send Tom the tile measurements
`,
        },
        {
            path: `${uc}/Meetings/${day(-7)} Podcast kickoff.md`,
            content: `---
type: meeting
date: ${day(-7)}
attendees: [Lena]
---
# Podcast kickoff

About [[Podcast launch]].

## Notes
- Episodes should stay under 35 minutes.
- Lena suggested asking listeners for questions at the end of each episode.

## Decisions
- [[Podcast launch]]: release every other Tuesday #decision
- [[Podcast launch]]: record remotely with a separate track per person #decision

## Action items
- [ ] Lena to send her mic setup for the guest guide
`,
        },
        {
            path: `${uc}/Reading/Meditations.md`,
            content: `---
type: book
author: Marcus Aurelius
rating: 5
---
# Meditations

George Long's translation.

> [!quote]
> Begin the morning by saying to thyself, I shall meet with the busy-body, the ungrateful, arrogant, deceitful, envious, unsocial.

A strange way to start a day, but it works: nothing that happens is a surprise.

> [!quote]
> No longer talk at all about the kind of man that a good man ought to be, but be such.
`,
        },
        {
            path: `${uc}/Reading/Self-Reliance.md`,
            content: `---
type: essay
author: Ralph Waldo Emerson
rating: 4
---
# Self-Reliance

> [!quote]
> Trust thyself: every heart vibrates to that iron string.

> [!quote]
> A foolish consistency is the hobgoblin of little minds.
`,
        },
        {
            path: `${uc}/Reading/The Art of War.md`,
            content: `---
type: book
author: Sun Tzu
rating: 3
---
# The Art of War

Lionel Giles' translation. Interesting, but less useful day to day than I hoped.

> [!quote]
> All warfare is based on deception.
`,
        },
        {
            path: `${uc}/Reading/Walden.md`,
            content: `---
type: book
author: Henry David Thoreau
rating: 5
---
# Walden

> [!quote]
> I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach.

Still the best case for doing fewer things on purpose.

> [!quote]
> Our life is frittered away by detail. Simplify, simplify.

> [!quote]
> The mass of men lead lives of quiet desperation.
`,
        },
        {
            path: `${uc}/Journal/${day(0)}.md`,
            content: `# ${weekday(0)}

## Log
- Slow morning. Read more of Walden.

## Today
- [ ] Buy groceries for dinner with Lena
- [ ] Clean up the desktop and downloads folder
`,
        },
        {
            path: `${uc}/Journal/${day(-1)}.md`,
            content: `# ${weekday(-1)}

## Log
- Weekly sync went well. Launch is on track.
- Recorded the intro for episode 1.

## Today
- [x] Call Tom about the worktop
- [ ] Back up the podcast raw files to the NAS

## Ideas
- Offer a one-day "site audit" package for small clients #idea
`,
        },
        {
            path: `${uc}/Journal/${day(-2)}.md`,
            content: `# ${weekday(-2)}

## Log
- Long session on the pricing page copy. Two drafts, neither right yet.
- Walked to the hardware store for tile samples.

## Ideas
- A "what I'm reading" section on the studio site, pulled from my book notes #idea
`,
        },
    ];
}

// ---------------------------------------------------------------------------
// Command implementation
// ---------------------------------------------------------------------------

async function ensureFolder(app: App, path: string): Promise<void> {
    const existing = app.vault.getAbstractFileByPath(path);
    if (existing instanceof TFolder) return;
    await app.vault.createFolder(path);
}

export async function createShowcase(app: App): Promise<void> {
    const notice = new Notice('Creating showcase…', 0);

    try {
        const notes = [...NOTES, ...buildRelativeDateNotes(), ...buildLinkNotes(), ...buildUseCaseNotes()];

        // Collect all unique folder paths needed
        const folderPaths = new Set<string>();
        for (const note of notes) {
            const parts = note.path.split('/');
            for (let i = 1; i < parts.length; i++) {
                folderPaths.add(parts.slice(0, i).join('/'));
            }
        }

        // Create folders in order (shallow first)
        for (const folderPath of Array.from(folderPaths).sort()) {
            await ensureFolder(app, folderPath);
        }

        // Create or overwrite notes
        for (const note of notes) {
            const existing = app.vault.getAbstractFileByPath(note.path);
            if (existing instanceof TFile) {
                await app.vault.modify(existing, note.content);
            } else {
                await app.vault.create(note.path, note.content);
            }
        }

        notice.hide();
        new Notice(`✅ MOC Showcase created in "${SHOWCASE_FOLDER}"`);

        // Open the README
        const readmeFile = app.vault.getAbstractFileByPath(`${SHOWCASE_FOLDER}/README.md`);
        if (readmeFile instanceof TFile) {
            await app.workspace.getLeaf().openFile(readmeFile);
        }
    } catch (err) {
        notice.hide();
        const message = err instanceof Error ? err.message : String(err);
        new Notice(`❌ Failed to create showcase: ${message}`);
        console.error('[MOC Showcase]', err);
    }
}
