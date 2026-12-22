/**
 * The `from` option: choosing a block's notes by their links and tags
 * instead of, or as well as, by folder.
 *
 * Everything here works on plain data, so it can be tested without Obsidian.
 * `buildSourceIndex` in moc.ts fills a `SourceIndex` from the app.
 */

/** One entry of `from`. A `target` of null means the note the block lives in. */
export type NoteSource =
    | { kind: 'backlinks'; target: string | null }
    | { kind: 'links'; target: string | null }
    | { kind: 'tag'; tag: string };

/** What resolving sources needs to know about the vault. */
export interface SourceIndex {
    /** Every markdown note's path. */
    markdownPaths: string[];
    /** For each note, the notes its links and embeds resolve to, as Obsidian's `resolvedLinks`. */
    resolvedLinks: Record<string, Record<string, number>>;
    /** A note's tags from its properties and body, with or without the leading `#`. */
    tagsOf(path: string): string[];
    /** The path a wiki link written in `fromPath` points to, or null when no note matches. */
    resolveLink(linkpath: string, fromPath: string): string | null;
}

const USAGE = 'Use backlinks, links, backlinks([[Note]]), links([[Note]]) or tag(#tag)';

/** Normalizes a tag for comparison: no `#`, lower case, no surrounding space. */
function normalizeTag(tag: string): string {
    return tag.trim().replace(/^#/, '').toLowerCase();
}

/**
 * Reads the note named inside `backlinks(…)` or `links(…)`. Accepts `[[Note]]`
 * or a bare `Note`, and drops an alias or heading, which name the same note.
 */
function parseTarget(inner: string): string | null {
    let text = inner.trim();
    const wiki = /^\[\[(.*)\]\]$/.exec(text);
    if (wiki) text = wiki[1]!;
    text = text.split('|')[0]!.split('#')[0]!.trim();
    return text === '' ? null : text;
}

function parseOne(entry: string): NoteSource | string {
    const text = entry.trim();

    const bare = /^(backlinks|links)$/i.exec(text);
    if (bare) {
        return { kind: bare[1]!.toLowerCase() as 'backlinks' | 'links', target: null };
    }

    const call = /^(backlinks|links)\s*\((.*)\)$/i.exec(text);
    if (call) {
        const target = parseTarget(call[2]!);
        if (target === null) {
            return `Error: '${text}' in 'from' names no note. Write it as ${call[1]!.toLowerCase()}([[Note]]), or ${call[1]!.toLowerCase()} for this note.`;
        }
        return { kind: call[1]!.toLowerCase() as 'backlinks' | 'links', target };
    }

    const tag = /^tag\s*\(\s*(#?[^\s()#,]+)\s*\)$/i.exec(text) ?? /^(#[^\s()#,]+)$/.exec(text);
    if (tag) {
        return { kind: 'tag', tag: normalizeTag(tag[1]!) };
    }

    if (/^tag\s*\(/i.test(text)) {
        return `Error: '${text}' in 'from' is not a single tag. Write it as tag(#project).`;
    }

    return `Error: unknown source '${text}' in 'from'. ${USAGE}.`;
}

/**
 * Reads a block's `from` option: one source or a list of them, where a list
 * reads the notes that match any entry.
 */
export function parseSources(value: unknown): { sources?: NoteSource[]; error?: string } {
    // `from: #project` reaches us as null: YAML reads ` #` as the start of a comment.
    if (value === null || value === '') {
        return { error: `Error: 'from' is empty. ${USAGE}. A tag on its own is read as a comment, so write tag(#project).` };
    }

    const entries = Array.isArray(value) ? value : [value];
    if (entries.length === 0) {
        return { error: `Error: 'from' is an empty list. ${USAGE}.` };
    }

    const sources: NoteSource[] = [];
    for (const entry of entries) {
        if (typeof entry !== 'string') {
            // `[[Note]]` unquoted in a list reads as a nested list.
            return { error: `Error: could not read an entry of 'from'. ${USAGE}, and put quotes around entries with brackets inside a [ ] list.` };
        }
        const parsed = parseOne(entry);
        if (typeof parsed === 'string') return { error: parsed };
        sources.push(parsed);
    }
    return { sources };
}

/** True when any source depends on the note the block lives in. */
export function sourcesUseHost(sources: NoteSource[]): boolean {
    return sources.some(source => source.kind !== 'tag' && source.target === null);
}

/**
 * The paths of every note the sources select. A note that links to itself is
 * not its own backlink or link.
 */
export function resolveSourcePaths(
    sources: NoteSource[],
    hostPath: string | null,
    index: SourceIndex
): { paths?: Set<string>; error?: string } {
    const paths = new Set<string>();

    for (const source of sources) {
        if (source.kind === 'tag') {
            for (const path of index.markdownPaths) {
                const matches = index.tagsOf(path).some(tag => {
                    const normalized = normalizeTag(tag);
                    return normalized === source.tag || normalized.startsWith(source.tag + '/');
                });
                if (matches) paths.add(path);
            }
            continue;
        }

        let target: string;
        if (source.target === null) {
            if (hostPath === null) {
                return { error: `Error: '${source.kind}' needs the note the block is in, which could not be found.` };
            }
            target = hostPath;
        } else {
            const resolved = index.resolveLink(source.target, hostPath ?? '');
            if (resolved === null) {
                return { error: `Error: note '[[${source.target}]]' in 'from' does not exist. It may have been renamed or moved.` };
            }
            target = resolved;
        }

        if (source.kind === 'backlinks') {
            for (const [from, links] of Object.entries(index.resolvedLinks)) {
                if (from !== target && (links[target] ?? 0) > 0 && from.endsWith('.md')) paths.add(from);
            }
        } else {
            for (const to of Object.keys(index.resolvedLinks[target] ?? {})) {
                if (to !== target && to.endsWith('.md')) paths.add(to);
            }
        }
    }

    return { paths };
}

/** How a block's sources read in a message, such as "from 'backlinks'". */
export function describeSources(value: unknown): string {
    const entries = Array.isArray(value) ? value : [value];
    return `from '${entries.map(entry => String(entry)).join(', ')}'`;
}

/** True when two sets of paths hold the same notes. */
export function samePaths(a: Set<string> | null, b: Set<string> | null): boolean {
    if (a === null || b === null) return a === b;
    if (a.size !== b.size) return false;
    for (const path of a) if (!b.has(path)) return false;
    return true;
}

/** The ways the wizard offers to choose notes. `folder` means no `from` at all. */
export type SourceMode = 'folder' | 'backlinks' | 'links' | 'backlinksOf' | 'linksOf' | 'tag';

/** Wizard modes that need a note or tag typed in. */
export function sourceModeNeedsTarget(mode: SourceMode): boolean {
    return mode === 'backlinksOf' || mode === 'linksOf' || mode === 'tag';
}

/**
 * The `from` value the wizard writes, or null for `folder`. Throws nothing:
 * a target left blank gives a value that the block reports as a mistake,
 * and the wizard checks it with `parseSources` before inserting.
 */
export function compileSource(mode: SourceMode, target: string): string | null {
    const text = target.trim();
    switch (mode) {
        case 'folder': return null;
        case 'backlinks': return 'backlinks';
        case 'links': return 'links';
        case 'backlinksOf': return `backlinks([[${text.replace(/^\[\[|\]\]$/g, '')}]])`;
        case 'linksOf': return `links([[${text.replace(/^\[\[|\]\]$/g, '')}]])`;
        case 'tag': return `tag(#${text.replace(/^#/, '')})`;
    }
}
