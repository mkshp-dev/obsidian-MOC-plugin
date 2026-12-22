import assert from 'node:assert';
import { test, describe } from 'node:test';
import { App, TFile, TFolder } from 'obsidian';
import { compileSource, parseSources, resolveSourcePaths, samePaths, SourceIndex } from '../sources';
import { generateMocMarkdown, isPathInScope, resolveScope } from '../moc';
import { MOCPluginSettings } from '../settings';
import { toYamlString } from '../utils/yaml';

/**
 * A small vault: a project hub linking to two notes, meetings that mention
 * the project, and tagged notes. `[[Website]]` resolves by basename.
 */
const vault: SourceIndex = {
    markdownPaths: [
        'Projects/Website.md',
        'Projects/Brief.md',
        'Projects/Budget.md',
        'Meetings/2026-12-01.md',
        'Meetings/2026-12-08.md',
        'Journal/2026-12-02.md',
        'Inbox/Idea.md',
    ],
    resolvedLinks: {
        'Projects/Website.md': { 'Projects/Brief.md': 1, 'Projects/Budget.md': 2, 'Projects/Website.md': 1, 'Assets/logo.png': 1 },
        'Projects/Brief.md': {},
        'Projects/Budget.md': {},
        'Meetings/2026-12-01.md': { 'Projects/Website.md': 1 },
        'Meetings/2026-12-08.md': { 'Projects/Website.md': 3, 'Projects/Budget.md': 1 },
        'Journal/2026-12-02.md': { 'Projects/Website.md': 1 },
        'Inbox/Idea.md': {},
    },
    tagsOf: (path: string) => ({
        'Meetings/2026-12-01.md': ['#meeting'],
        'Meetings/2026-12-08.md': ['#Meeting/weekly'],
        'Journal/2026-12-02.md': ['#journal', '#meetings'],
        'Inbox/Idea.md': ['idea'],
    } as Record<string, string[]>)[path] ?? [],
    resolveLink: (linkpath: string) => {
        const name = linkpath.replace(/\.md$/, '');
        return vault.markdownPaths.find(path => path === `${name}.md` || path.endsWith(`/${name}.md`)) ?? null;
    },
};

function select(from: unknown, host: string | null = 'Projects/Website.md'): string[] {
    const parsed = parseSources(from);
    assert.ok(parsed.sources, parsed.error);
    const resolved = resolveSourcePaths(parsed.sources, host, vault);
    assert.ok(resolved.paths, resolved.error);
    return [...resolved.paths].sort();
}

function errorOf(from: unknown, host: string | null = 'Projects/Website.md'): string {
    const parsed = parseSources(from);
    if (parsed.error) return parsed.error;
    return resolveSourcePaths(parsed.sources!, host, vault).error ?? '';
}

void describe('Sources - Links', () => {
    void test('backlinks are the notes linking to this note, not the note itself', () => {
        assert.deepStrictEqual(select('backlinks'), ['Journal/2026-12-02.md', 'Meetings/2026-12-01.md', 'Meetings/2026-12-08.md']);
    });

    void test('links are the notes this note links to, without attachments or itself', () => {
        assert.deepStrictEqual(select('links'), ['Projects/Brief.md', 'Projects/Budget.md']);
    });

    void test('another note can be named, with or without brackets, alias or heading', () => {
        const expected = ['Meetings/2026-12-08.md', 'Projects/Website.md'];
        assert.deepStrictEqual(select('backlinks([[Budget]])'), expected);
        assert.deepStrictEqual(select('backlinks(Budget)'), expected);
        assert.deepStrictEqual(select('backlinks([[Budget|the budget]])'), expected);
        assert.deepStrictEqual(select('Backlinks( [[Budget#Totals]] )'), expected);
        assert.deepStrictEqual(select('links([[2026-12-08]])'), ['Projects/Budget.md', 'Projects/Website.md']);
    });

    void test('a missing note or host is an error, not an empty result', () => {
        assert.match(errorOf('backlinks([[Nope]])'), /note '\[\[Nope\]\]' in 'from' does not exist/);
        assert.match(errorOf('links([[ ]])'), /names no note/);
        assert.match(errorOf('backlinks', null), /needs the note the block is in/);
    });
});

void describe('Sources - Tags', () => {
    void test('a tag matches itself and its subtags, in any case', () => {
        assert.deepStrictEqual(select('tag(#meeting)'), ['Meetings/2026-12-01.md', 'Meetings/2026-12-08.md']);
        assert.deepStrictEqual(select('tag(meeting/weekly)'), ['Meetings/2026-12-08.md']);
        assert.deepStrictEqual(select('#idea'), ['Inbox/Idea.md']);
    });

    void test('a tag does not match a longer tag that only starts the same', () => {
        assert.ok(!select('tag(#meeting)').includes('Journal/2026-12-02.md'));
    });

    void test('an unquoted #tag reads as a YAML comment and gets a clear error', () => {
        assert.match(errorOf(null), /'from' is empty.*tag\(#project\)/);
        assert.match(errorOf('tag(#a #b)'), /not a single tag/);
    });
});

void describe('Sources - Lists and mistakes', () => {
    void test('a list reads notes matching any entry, each once', () => {
        assert.deepStrictEqual(select(['links', 'tag(#idea)', 'backlinks([[Budget]])']),
            ['Inbox/Idea.md', 'Meetings/2026-12-08.md', 'Projects/Brief.md', 'Projects/Budget.md', 'Projects/Website.md']);
    });

    void test('unknown sources and unreadable entries are named', () => {
        assert.match(errorOf('backlink'), /unknown source 'backlink'.*backlinks\(\[\[Note\]\]\)/);
        assert.match(errorOf([['Budget']]), /could not read an entry.*put quotes/);
        assert.match(errorOf([]), /empty list/);
    });

    void test('samePaths compares contents', () => {
        assert.ok(samePaths(new Set(['a', 'b']), new Set(['b', 'a'])));
        assert.ok(!samePaths(new Set(['a']), new Set(['a', 'b'])));
        assert.ok(samePaths(null, null));
        assert.ok(!samePaths(null, new Set()));
    });
});

void describe('Sources - Folder scope', () => {
    void test('without a folder, from reads the whole vault', () => {
        const scope = resolveScope({ from: 'backlinks', element: 'List', filter: 'contains("x")' }, null);
        assert.ok(isPathInScope('Deep/Nested/Note.md', scope));
    });

    void test('with a folder, from is narrowed to it and recursive still applies', () => {
        const flat = resolveScope({ from: 'backlinks', folder: 'Meetings', element: 'List', filter: 'contains("x")' }, null);
        assert.ok(isPathInScope('Meetings/2026-12-01.md', flat));
        assert.ok(!isPathInScope('Meetings/Old/2025-01-01.md', flat));
        assert.ok(!isPathInScope('Journal/2026-12-02.md', flat));
    });
});

void describe('Sources - Wizard', () => {
    void test('each mode writes a from value the block can read', () => {
        assert.strictEqual(compileSource('folder', ''), null);
        assert.strictEqual(compileSource('backlinks', 'ignored'), 'backlinks');
        assert.strictEqual(compileSource('links', ''), 'links');
        assert.strictEqual(compileSource('backlinksOf', ' Website '), 'backlinks([[Website]])');
        assert.strictEqual(compileSource('linksOf', '[[Projects/Budget]]'), 'links([[Projects/Budget]])');
        assert.strictEqual(compileSource('tag', '#meeting'), 'tag(#meeting)');
        assert.strictEqual(compileSource('tag', 'meeting/weekly'), 'tag(#meeting/weekly)');
        for (const mode of ['backlinks', 'links', 'backlinksOf', 'linksOf', 'tag'] as const) {
            const from = compileSource(mode, 'Budget')!;
            assert.ok(parseSources(from).sources, from);
            assert.strictEqual(toYamlString(from), from, 'needs no quotes in YAML');
        }
    });
});

/** A fake app over plain notes, each holding task lines, enough for a block to render. */
function fakeApp(notes: Record<string, string>, links: Record<string, Record<string, number>>, tags: Record<string, string[]> = {}): App {
    const files = Object.keys(notes).map(path => Object.assign(new TFile(), {
        path,
        basename: path.replace(/^.*\//, '').replace(/\.md$/, ''),
        stat: { ctime: 0, mtime: 0 },
    }));
    const folders = new Set(files.map(file => file.path.replace(/\/[^/]*$/, '')));
    const byPath = (path: string) => files.find(file => file.path === path)
        ?? (folders.has(path) ? Object.assign(new TFolder(), { path }) : null);
    return {
        vault: {
            getMarkdownFiles: () => files,
            getAbstractFileByPath: byPath,
            cachedRead: async (file: TFile) => notes[file.path]!,
        },
        metadataCache: {
            resolvedLinks: links,
            getFileCache: (file: TFile) => ({
                listItems: notes[file.path]!.split('\n').map((line, n) => ({
                    position: { start: { line: n, col: 0, offset: 0 }, end: { line: n, col: line.length, offset: 0 } },
                    parent: -1,
                    task: / \[x\] /.test(line) ? 'x' : ' ',
                })),
                tags: (tags[file.path] ?? []).map(tag => ({ tag })),
            }),
            getFirstLinkpathDest: (linkpath: string) => files.find(file => file.basename === linkpath) ?? null,
        },
    } as unknown as App;
}

void describe('Sources - Rendering a block', () => {
    const app = fakeApp({
        'Projects/Website.md': '- [ ] Hub task',
        'Meetings/Kickoff.md': '- [ ] Send the brief',
        'Meetings/Retro.md': '- [x] Done already',
        'Journal/Monday.md': '- [ ] Call the printer',
        'Other/Unrelated.md': '- [ ] Not linked',
    }, {
        'Meetings/Kickoff.md': { 'Projects/Website.md': 1 },
        'Meetings/Retro.md': { 'Projects/Website.md': 1 },
        'Journal/Monday.md': { 'Projects/Website.md': 1 },
    });
    const settings = { templateFolder: '', fnrRules: [] } as unknown as MOCPluginSettings;

    void test('backlinks gather open tasks from every note linking here, wherever it is', async () => {
        const result = await generateMocMarkdown({ from: 'backlinks', element: 'Task', filter: 'is_incomplete()' }, app, 'Projects/Website.md', settings);
        assert.ok(result.markdownText, result.error);
        assert.match(result.markdownText, /Send the brief/);
        assert.match(result.markdownText, /Call the printer/);
        assert.doesNotMatch(result.markdownText, /Not linked|Hub task|Done already/);
    });

    void test('a folder narrows the backlinks to that folder', async () => {
        const result = await generateMocMarkdown({ from: 'backlinks', folder: 'Meetings', element: 'Task', filter: 'is_incomplete()' }, app, 'Projects/Website.md', settings);
        assert.ok(result.markdownText, result.error);
        assert.match(result.markdownText, /Send the brief/);
        assert.doesNotMatch(result.markdownText, /Call the printer/);
    });

    void test('empty results and mistakes say where the block looked', async () => {
        const empty = await generateMocMarkdown({ from: 'backlinks', element: 'Task', filter: 'is_incomplete()' }, app, 'Other/Unrelated.md', settings);
        assert.strictEqual(empty.error, "No markdown files found from 'backlinks'.");
        const wrong = await generateMocMarkdown({ from: 'backlink', element: 'Task', filter: 'is_incomplete()' }, app, 'Projects/Website.md', settings);
        assert.match(wrong.error ?? '', /unknown source 'backlink'/);
        const noFolder = await generateMocMarkdown({ element: 'Task', filter: 'is_incomplete()' }, app, 'Projects/Website.md', settings);
        assert.match(noFolder.error ?? '', /missing 'folder'.*'from'/);
    });
});
