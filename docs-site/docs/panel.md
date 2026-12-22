---
sidebar_position: 6
---

# Current note panel

The current note panel sits in the right sidebar and follows whichever note you have open. It shows a few `moc` blocks about that note, such as the open tasks in every note that links to it, without adding a block to the note itself.

## Opening the panel

Run **Maps of Content: Open current note panel** from the Command Palette, or click **Open** under **Settings → Maps of Content → Side panel**. The panel opens in the right sidebar. Drag its tab anywhere, like any other sidebar view.

The panel switches when you open another note. When the panel itself or a non-note tab has focus, it keeps showing the last note you opened.

## What it shows

The panel shows its sections in order, each under a heading you can click to fold it away. A new install starts with two:

| Section | Block |
|---------|-------|
| **Open tasks linking here** | `from: backlinks`, `element: Task`, `filter: is_incomplete()` |
| **Mentions** | `from: backlinks`, `element: List`, `filter: contains("[[{{this.filename}}")`, at most 5 per note |

**Mentions** lists every list item that links to the open note, including links with an alias such as `[[Note|alias]]`.

Everything inside a section works as it does in a note. Results update live, tasks can be ticked in place, and the jump button opens the source line.

## Choosing the sections

Go to **Settings → Maps of Content → Side panel** to change them. Each section has a title and a block, written exactly as inside a `moc` code block but without the fences:

```yaml
from: backlinks
folder: Meetings
element: List
filter: has_tag("#decision")
```

- In a section, the open note is "this note". `from: backlinks`, `from: links`, `{{this.filename}}`, `{{this.folder}}` and `{{this.path}}` all refer to it. See [`from`](./configuration.md#from-optional) and [Dynamic parameters](./configuration.md#dynamic-parameters).
- Any block works, including one with a `folder` and no `from`, but a section that ignores the open note shows the same results for every note.
- Use the arrows to reorder sections and the bin to delete one. **Add section** adds a new one, and **Reset to defaults** brings back the two sections above.
- Open panels update a moment after you stop typing. A mistake in a section shows as an error in that section only.

## Ideas for sections

**Decisions from meetings about this note**

```yaml
from: backlinks
folder: Meetings
element: List
filter: has_tag("#decision")
```

**Callouts in the notes this note links to**, for a hub note that lists its sources:

```yaml
from: links
element: Callout
filter: matches(".")
```
