import { App, AbstractInputSuggest, setIcon, TFile, TFolder } from 'obsidian';
import { FilterPropertyValueType } from './moc-filter-builder';
import { FILE_DATE_KEYS } from '../relative-dates';

// ─── Shared helpers ───────────────────────────────────────────────────────────

export function getFrontmatterKeys(app: App, folderPath: string): string[] {
    const keys = new Set<string>();
    const normalized = folderPath.trim().replace(/^\/+|\/+$/g, '');
    for (const file of app.vault.getMarkdownFiles()) {
        const parentPath = file.parent ? file.parent.path.replace(/^\/+|\/+$/g, '') : '';
        const inFolder =
            normalized === '' ||
            parentPath === normalized ||
            parentPath.startsWith(normalized + '/');
        if (inFolder) {
            const cache = app.metadataCache.getFileCache(file);
            if (cache?.frontmatter) {
                for (const key of Object.keys(cache.frontmatter)) {
                    if (key !== 'position') keys.add(key);
                }
            }
        }
    }
    return Array.from(keys).sort();
}

export interface FrontmatterPropertyOption {
    key: string;
    type: FilterPropertyValueType;
}

export function getFrontmatterPropertyOptions(app: App, folderPath: string): FrontmatterPropertyOption[] {
    const options = new Map<string, FrontmatterPropertyOption>();
    const normalized = folderPath.trim().replace(/^\/+|\/+$/g, '');

    for (const file of app.vault.getMarkdownFiles()) {
        const parentPath = file.parent ? file.parent.path.replace(/^\/+|\/+$/g, '') : '';
        const inFolder = normalized === '' || parentPath === normalized || parentPath.startsWith(normalized + '/');
        if (!inFolder) continue;

        const frontmatter = app.metadataCache.getFileCache(file)?.frontmatter;
        if (!frontmatter) continue;

        // Read through a `Record<string, unknown>` view so property values are never
        // implicitly typed `any` (FrontMatterCache declares `[key: string]: any`).
        const frontmatterEntries: Record<string, unknown> = frontmatter;
        for (const key of Object.keys(frontmatterEntries)) {
            if (key === 'position') continue;
            const value: unknown = frontmatterEntries[key];
            const type = getFrontmatterValueType(value);
            if (!type) continue;
            options.set(`${key}\u0000${type}`, { key, type });
        }
    }

    return Array.from(options.values()).sort((left, right) =>
        left.key.localeCompare(right.key) || left.type.localeCompare(right.type)
    );
}

function getFrontmatterValueType(value: unknown): FilterPropertyValueType | null {
    if (typeof value === 'boolean') return 'checkbox';
    if (typeof value === 'number' && Number.isFinite(value)) return 'number';
    if (typeof value !== 'string') return null;

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'date';
    if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/.test(value)) {
        return 'datetime';
    }

    return 'text';
}

export function getKnownTags(app: App): string[] {
    const tags = new Set<string>();
    for (const file of app.vault.getMarkdownFiles()) {
        const cache = app.metadataCache.getFileCache(file);
        if (cache?.tags) {
            for (const tagCache of cache.tags) {
                tags.add(tagCache.tag);
            }
        }
        const frontmatter: Record<string, unknown> | undefined = cache?.frontmatter;
        if (frontmatter && 'tags' in frontmatter) {
            const fmTags: unknown = frontmatter['tags'];
            if (Array.isArray(fmTags)) {
                for (const t of fmTags) {
                    if (typeof t === 'string') {
                        tags.add(t.startsWith('#') ? t : `#${t}`);
                    }
                }
            } else if (typeof fmTags === 'string') {
                for (const t of fmTags.split(/[\s,]+/)) {
                    const trimmed = t.trim();
                    if (trimmed) {
                        tags.add(trimmed.startsWith('#') ? trimmed : `#${trimmed}`);
                    }
                }
            }
        }
    }
    return Array.from(tags).sort();
}

/**
 * `file.*` keys, offered after real frontmatter keys. `file.day` is a whole
 * date taken from the filename; creation and modification are exact moments.
 */
const FILE_PROPERTY_OPTIONS: FrontmatterPropertyOption[] = FILE_DATE_KEYS.map(key => ({
    key,
    type: key === 'file.day' ? 'date' : 'datetime',
}));

const DYNAMIC_FOLDER_PARAMETERS = [
    '{{this.folder}}',
    '{{now:YYYY}}',
    '{{now:YYYY/MM}}',
    '{{now:YYYY-MM}}',
];

/** Labels a `{{…}}` suggestion by where its value comes from. */
function renderDynamicParameter(value: string, el: HTMLElement): void {
    el.createSpan({ text: value, cls: 'moc-dynamic-parameter-suggestion' });
    const source = value.startsWith('{{this.') ? ' (current note)' : ' (date)';
    el.createSpan({ text: source, cls: 'moc-dynamic-parameter-desc' });
}

export interface FolderSuggestOptions {
    allowVaultRoot?: boolean;
    allowDynamic?: boolean;
}

export class FolderSuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;
    private options: FolderSuggestOptions;

    constructor(app: App, inputEl: HTMLInputElement, options?: FolderSuggestOptions) {
        super(app, inputEl);
        this.inputEl = inputEl;
        this.options = Object.assign({ allowVaultRoot: true, allowDynamic: true }, options);
    }

    getSuggestions(query: string): string[] {
        const lower = query.toLowerCase();
        const cursor = this.inputEl.selectionStart ?? query.length;
        const before = query.substring(0, cursor);
        const openBrace = before.lastIndexOf('{{');

        // If user typed {{, suggest dynamic parameters if allowed
        if (this.options.allowDynamic && openBrace !== -1 && before.indexOf('}}', openBrace) === -1) {
            const partial = before.substring(openBrace).toLowerCase();
            return DYNAMIC_FOLDER_PARAMETERS.filter(p => p.toLowerCase().startsWith(partial));
        }

        const results: string[] = [];

        // Include vault root option when query is empty or matches and allowed
        if (this.options.allowVaultRoot && (lower === '' || '(entire vault)'.includes(lower))) {
            results.push('');
        }

        // Include dynamic parameter options when relevant and allowed
        if (this.options.allowDynamic) {
            for (const param of DYNAMIC_FOLDER_PARAMETERS) {
                if (lower === '' || param.toLowerCase().contains(lower)) {
                    results.push(param);
                }
            }
        }

        for (const f of this.app.vault.getAllLoadedFiles()) {
            if (f instanceof TFolder && f.path !== '/' && f.path.toLowerCase().contains(lower)) {
                results.push(f.path);
            }
        }

        return results.sort((a, b) => {
            if (a === '') return -1;
            if (b === '') return 1;
            const aIsDynamic = a.startsWith('{{');
            const bIsDynamic = b.startsWith('{{');
            if (aIsDynamic && !bIsDynamic) return -1;
            if (!aIsDynamic && bIsDynamic) return 1;
            return a.localeCompare(b);
        });
    }

    renderSuggestion(value: string, el: HTMLElement): void {
        if (value === '') {
            el.setText('/ (entire vault)');
        } else if (value.startsWith('{{')) {
            renderDynamicParameter(value, el);
        } else {
            el.setText(value);
        }
    }

    selectSuggestion(value: string): void {
        const cursor = this.inputEl.selectionStart ?? this.inputEl.value.length;
        const full = this.inputEl.value;
        const before = full.substring(0, cursor);
        const openBrace = before.lastIndexOf('{{');

        if (openBrace !== -1 && before.indexOf('}}', openBrace) === -1) {
            const newValue = full.substring(0, openBrace) + value + full.substring(cursor);
            this.inputEl.value = newValue;
            const newCursor = openBrace + value.length;
            this.inputEl.setSelectionRange(newCursor, newCursor);
        } else {
            this.inputEl.value = value;
        }

        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

// ─── MultiTokenFolderSuggest ─────────────────────────────────────────────────
// Used on excludeFolder. Autocompletes the last comma-separated token,
// restricted to subfolders inside the selected folder.

export class MultiTokenFolderSuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;
    private getFolder: () => string;

    constructor(app: App, inputEl: HTMLInputElement, getFolder: () => string) {
        super(app, inputEl);
        this.inputEl = inputEl;
        this.getFolder = getFolder;
    }

    private currentToken(value: string): string {
        const parts = value.split(',');
        const lastPart = parts.pop() ?? '';
        return lastPart.replace(/^\s+/, '');
    }

    getSuggestions(query: string): string[] {
        const token = this.currentToken(query).toLowerCase();
        const baseFolder = this.getFolder().trim().replace(/^\/+|\/+$/g, '');
        const results: string[] = [];

        for (const f of this.app.vault.getAllLoadedFiles()) {
            if (f instanceof TFolder && f.path !== '/') {
                const folderPath = f.path.replace(/^\/+|\/+$/g, '');
                
                // If a base folder is specified, only include folders inside it
                if (baseFolder !== '') {
                    if (!folderPath.startsWith(baseFolder + '/') && folderPath !== baseFolder) {
                        continue;
                    }
                }

                if (folderPath.toLowerCase().contains(token)) {
                    results.push(folderPath);
                }
            }
        }
        return results.sort((a, b) => a.localeCompare(b));
    }

    renderSuggestion(value: string, el: HTMLElement): void {
        el.setText(value);
    }

    selectSuggestion(value: string): void {
        const parts = this.inputEl.value.split(',');
        const prefix = parts.slice(0, -1).join(',');
        this.inputEl.value = prefix ? `${prefix}, ${value}` : value;
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

// ─── MultiTokenFileSuggest ───────────────────────────────────────────────────
// Used on excludeFile. Autocompletes the last comma-separated token,
// restricted to files inside the selected folder.

export class MultiTokenFileSuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;
    private getFolder: () => string;

    constructor(app: App, inputEl: HTMLInputElement, getFolder: () => string) {
        super(app, inputEl);
        this.inputEl = inputEl;
        this.getFolder = getFolder;
    }

    private currentToken(value: string): string {
        const parts = value.split(',');
        const lastPart = parts.pop() ?? '';
        return lastPart.replace(/^\s+/, '');
    }

    getSuggestions(query: string): string[] {
        const token = this.currentToken(query).toLowerCase();
        const baseFolder = this.getFolder().trim().replace(/^\/+|\/+$/g, '');

        return this.app.vault
            .getMarkdownFiles()
            .filter(f => {
                if (baseFolder !== '') {
                    const parentPath = f.parent ? f.parent.path.replace(/^\/+|\/+$/g, '') : '';
                    if (parentPath !== baseFolder && !parentPath.startsWith(baseFolder + '/')) {
                        return false;
                    }
                }
                return true;
            })
            .map(f => f.path.replace(/\.md$/, ''))
            .filter(p => p.toLowerCase().contains(token))
            .sort((a, b) => a.localeCompare(b))
            .slice(0, 50);
    }

    renderSuggestion(value: string, el: HTMLElement): void {
        el.setText(value);
    }

    selectSuggestion(value: string): void {
        const parts = this.inputEl.value.split(',');
        const prefix = parts.slice(0, -1).join(',');
        this.inputEl.value = prefix ? `${prefix}, ${value}` : value;
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

// ─── PropertyKeySuggest ──────────────────────────────────────────────────────
// Used on the groupBy "property key" field. Scans frontmatter from the
// currently selected folder to suggest real property names.

export class PropertyKeySuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;
    private getFolder: () => string;

    constructor(app: App, inputEl: HTMLInputElement, getFolder: () => string) {
        super(app, inputEl);
        this.inputEl = inputEl;
        this.getFolder = getFolder;
    }

    getSuggestions(query: string): string[] {
        const lower = query.toLowerCase();
        return getFrontmatterKeys(this.app, this.getFolder())
            .filter(k => k.toLowerCase().contains(lower));
    }

    renderSuggestion(value: string, el: HTMLElement): void {
        el.setText(value);
    }

    selectSuggestion(value: string): void {
        this.inputEl.value = value;
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

// ─── TypedPropertySuggest ───────────────────────────────────────────────────
// Used by the visual filter builder. It keeps a key/type pair so the UI can
// select an appropriate control without relying on Obsidian private APIs.

export class TypedPropertySuggest extends AbstractInputSuggest<FrontmatterPropertyOption> {
    private inputEl: HTMLInputElement;
    private getFolder: () => string;
    private onSelectCallback: (option: FrontmatterPropertyOption) => void;

    constructor(
        app: App,
        inputEl: HTMLInputElement,
        getFolder: () => string,
        onSelectCallback: (option: FrontmatterPropertyOption) => void,
    ) {
        super(app, inputEl);
        this.inputEl = inputEl;
        this.getFolder = getFolder;
        this.onSelectCallback = onSelectCallback;
    }

    getSuggestions(query: string): FrontmatterPropertyOption[] {
        const lower = query.toLowerCase();
        return [...getFrontmatterPropertyOptions(this.app, this.getFolder()), ...FILE_PROPERTY_OPTIONS]
            .filter(option => option.key.toLowerCase().contains(lower));
    }

    renderSuggestion(option: FrontmatterPropertyOption, el: HTMLElement): void {
        el.addClass('moc-suggestion-item-icon');
        const iconEl = el.createSpan({ cls: 'moc-property-suggest-icon' });
        setIcon(iconEl, getPropertyTypeIcon(option.type));
        el.createSpan({ text: option.key });
    }

    selectSuggestion(option: FrontmatterPropertyOption): void {
        this.inputEl.value = option.key;
        this.onSelectCallback(option);
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

export function getPropertyTypeLabel(type: FilterPropertyValueType): string {
    const labels: Record<FilterPropertyValueType, string> = {
        text: 'Text',
        number: 'Number',
        date: 'Date',
        datetime: 'Date and time',
        checkbox: 'Checkbox',
    };
    return labels[type];
}

function getPropertyTypeIcon(type: FilterPropertyValueType): string {
    const icons: Record<FilterPropertyValueType, string> = {
        text: 'lucide-align-left',
        number: 'binary',
        date: 'calendar',
        datetime: 'clock',
        checkbox: 'check-square',
    };
    return icons[type];
}

// ─── TagSuggest ──────────────────────────────────────────────────────────────
// Used by the visual filter builder. Suggests real tags from the metadata cache.

export class TagSuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;

    constructor(app: App, inputEl: HTMLInputElement) {
        super(app, inputEl);
        this.inputEl = inputEl;
    }

    getSuggestions(query: string): string[] {
        const lower = query.toLowerCase();
        return getKnownTags(this.app)
            .filter(tag => tag.toLowerCase().contains(lower));
    }

    renderSuggestion(value: string, el: HTMLElement): void {
        el.setText(value);
    }

    selectSuggestion(value: string): void {
        this.inputEl.value = value;
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

// ─── NoteSuggest ─────────────────────────────────────────────────────────────
// Used on the wizard's note field for backlinks and links. Suggests notes by name.

export class NoteSuggest extends AbstractInputSuggest<TFile> {
    private inputEl: HTMLInputElement;

    constructor(app: App, inputEl: HTMLInputElement) {
        super(app, inputEl);
        this.inputEl = inputEl;
    }

    getSuggestions(query: string): TFile[] {
        const lower = query.toLowerCase().replace(/^\[\[|\]\]$/g, '').trim();
        return this.app.vault.getMarkdownFiles()
            .filter(file => file.path.toLowerCase().contains(lower))
            .sort((a, b) => a.basename.localeCompare(b.basename))
            .slice(0, 50);
    }

    renderSuggestion(file: TFile, el: HTMLElement): void {
        el.createDiv({ text: file.basename });
        el.createDiv({ text: file.path, cls: 'moc-suggest-note-path' });
    }

    selectSuggestion(file: TFile): void {
        // The basename is how the note is linked unless two notes share it.
        const sameName = this.app.metadataCache.getFirstLinkpathDest(file.basename, '');
        this.inputEl.value = sameName?.path === file.path ? file.basename : file.path.replace(/\.md$/, '');
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

// ─── TemplateSuggest ─────────────────────────────────────────────────────────
// Used on the template field. Suggests template files from the configured template folder.

export class TemplateSuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;
    private getTemplateFolder: () => string;

    constructor(app: App, inputEl: HTMLInputElement, getTemplateFolder: () => string) {
        super(app, inputEl);
        this.inputEl = inputEl;
        this.getTemplateFolder = getTemplateFolder;
    }

    getSuggestions(query: string): string[] {
        // Suggest template files from the configured templateFolder
        const lower = query.toLowerCase().trim();
        const templateFolder = this.getTemplateFolder().trim().replace(/^\/+|\/+$/g, '');
        const files: string[] = [];

        if (templateFolder === '') {
            // If no template folder is configured, don't suggest anything
            return [];
        }

        for (const file of this.app.vault.getMarkdownFiles()) {
            const parentPath = file.parent ? file.parent.path.replace(/^\/+|\/+$/g, '') : '';
            if (parentPath !== templateFolder && !parentPath.startsWith(templateFolder + '/')) {
                continue;
            }
            const name = file.basename;
            if (lower === '' || name.toLowerCase().includes(lower) || file.path.toLowerCase().includes(lower)) {
                files.push(name);
            }
        }

        return Array.from(new Set(files)).sort((a, b) => a.localeCompare(b));
    }

    renderSuggestion(value: string, el: HTMLElement): void {
        el.addClass('moc-suggestion-item-icon');
        const iconEl = el.createSpan({ cls: 'moc-property-suggest-icon' });
        setIcon(iconEl, 'file-text');
        el.createSpan({ text: value });
    }

    selectSuggestion(value: string): void {
        this.inputEl.value = value;
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

const DYNAMIC_FILTER_PARAMETERS = [
    '{{this.filename}}',
    '{{this.folder}}',
    '{{this.path}}',
    '{{now}}',
    '{{startOfDay}}',
    '{{endOfDay}}',
    '{{startOfDay-7d}}',
    '{{endOfDay+7d}}',
    '{{startOfWeek}}',
    '{{endOfWeek}}',
    '{{startOfMonth}}',
    '{{endOfMonth}}',
    '{{startOfYear}}',
    '{{endOfYear}}',
    '{{now:YYYY-MM-DD}}',
];

export class DynamicParameterSuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;

    constructor(app: App, inputEl: HTMLInputElement) {
        super(app, inputEl);
        this.inputEl = inputEl;
    }

    getSuggestions(query: string): string[] {
        const cursor = this.inputEl.selectionStart ?? query.length;
        const before = query.substring(0, cursor);
        const openBrace = before.lastIndexOf('{{');
        if (openBrace === -1) return [];
        if (before.indexOf('}}', openBrace) !== -1) return [];
        const partial = before.substring(openBrace).toLowerCase();
        return DYNAMIC_FILTER_PARAMETERS.filter(p => p.toLowerCase().startsWith(partial));
    }

    renderSuggestion(value: string, el: HTMLElement): void {
        renderDynamicParameter(value, el);
    }

    selectSuggestion(value: string): void {
        const cursor = this.inputEl.selectionStart ?? this.inputEl.value.length;
        const full = this.inputEl.value;
        const before = full.substring(0, cursor);
        const openBrace = before.lastIndexOf('{{');
        if (openBrace === -1) return;
        const newValue = full.substring(0, openBrace) + value + full.substring(cursor);
        this.inputEl.value = newValue;
        const newCursor = openBrace + value.length;
        this.inputEl.setSelectionRange(newCursor, newCursor);
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

// ─── FilterSuggest ────────────────────────────────────────────────────────────
// Smart filter autocomplete with three context modes:
//   1. Inside properties( → suggests real frontmatter keys from selected folder
//   2. Inside has_tag("  → suggests real tags from metadata cache
//   3. Default           → function tokens with properties() pre-filled with real keys

export class FilterSuggest extends AbstractInputSuggest<string> {
    private inputEl: HTMLInputElement;
    private getElement: () => string;
    private getFolder: () => string;

    constructor(
        app: App,
        inputEl: HTMLInputElement,
        getElement: () => string,
        getFolder: () => string
    ) {
        super(app, inputEl);
        this.inputEl = inputEl;
        this.getElement = getElement;
        this.getFolder = getFolder;
    }

    getSuggestions(inputStr: string): string[] {
        const cursor = this.inputEl.selectionStart ?? inputStr.length;
        const before = inputStr.substring(0, cursor);

        // Context 0: dynamic parameters inside {{
        const openBrace = before.lastIndexOf('{{');
        if (openBrace !== -1 && before.indexOf('}}', openBrace) === -1) {
            const partial = before.substring(openBrace).toLowerCase();
            return DYNAMIC_FILTER_PARAMETERS.filter(p => p.toLowerCase().startsWith(partial));
        }

        // Context 1: completing a property key inside properties(key...
        const propKeyMatch = before.match(/properties\(\s*([a-zA-Z0-9_.-]*)$/);
        if (propKeyMatch) {
            const partial = (propKeyMatch[1] ?? '').toLowerCase();
            return [...getFrontmatterKeys(this.app, this.getFolder()), ...FILE_DATE_KEYS]
                .filter(k => k.toLowerCase().startsWith(partial));
        }

        // Context 2: completing a tag inside has_tag("partial...
        const tagMatch = before.match(/has_tag\(\s*["']([^"']*)$/);
        if (tagMatch) {
            const partial = (tagMatch[1] ?? '').toLowerCase();
            return getKnownTags(this.app)
                .filter(t => t.toLowerCase().startsWith(partial));
        }

        // Context 3: default — suggest full function/operator tokens
        const wordMatch = before.match(/([a-zA-Z_]+)$/);
        const currentWord = wordMatch ? (wordMatch[1] ?? '') : '';

        const isTaskOrList = this.getElement() === 'Task' || this.getElement() === 'List';
        const propKeys = getFrontmatterKeys(this.app, this.getFolder());

        // Build properties() suggestions using real keys if available
        const propSuggestions: string[] = [];
        if (propKeys.length > 0) {
            for (const key of propKeys) {
                propSuggestions.push(
                    `properties(${key} == "")`,
                    `properties(${key} != "")`,
                    `properties(${key} > "")`,
                    `properties(${key} >= "")`,
                    `properties(${key} < "")`,
                    `properties(${key} <= "")`,
                );
            }
        } else {
            propSuggestions.push(
                'properties( == "")',
                'properties( != "")',
                'properties( > "")',
                'properties( >= "")',
                'properties( < "")',
                'properties( <= "")',
            );
        }

        const suggestions: string[] = [
            'contains("")',
            'matches("")',
            'has_tag("")',
            ...(isTaskOrList ? ['is_completed()', 'is_incomplete()'] : []),
            ...propSuggestions,
            'AND',
            'OR',
            'NOT',
        ];

        if (!currentWord) return suggestions;
        return suggestions.filter(s => s.toLowerCase().startsWith(currentWord.toLowerCase()));
    }

    renderSuggestion(suggestion: string, el: HTMLElement): void {
        if (suggestion.startsWith('{{')) {
            renderDynamicParameter(suggestion, el);
        } else {
            el.setText(suggestion);
        }
    }

    selectSuggestion(suggestion: string): void {
        const cursor = this.inputEl.selectionStart ?? this.inputEl.value.length;
        const inputStr = this.inputEl.value;
        const before = inputStr.substring(0, cursor);

        // Context 0: dynamic parameters inside {{
        const openBrace = before.lastIndexOf('{{');
        if (openBrace !== -1 && before.indexOf('}}', openBrace) === -1 && suggestion.startsWith('{{')) {
            const newValue = inputStr.substring(0, openBrace) + suggestion + inputStr.substring(cursor);
            this.inputEl.value = newValue;
            const newPos = openBrace + suggestion.length;
            this.inputEl.setSelectionRange(newPos, newPos);
            this.inputEl.dispatchEvent(new Event('input'));
            return;
        }

        // Context 1: splice a property key into properties(
        const propKeyMatch = before.match(/^(.*properties\(\s*)([a-zA-Z0-9_.-]*)$/);
        if (propKeyMatch && !suggestion.startsWith('properties(')) {
            const prefix = propKeyMatch[1]!;
            const after = inputStr.substring(cursor);
            this.inputEl.value = prefix + suggestion + after;
            const pos = prefix.length + suggestion.length;
            this.inputEl.setSelectionRange(pos, pos);
            this.inputEl.dispatchEvent(new Event('input'));
            return;
        }

        // Context 2: splice a tag into has_tag("
        const tagMatch = before.match(/^(.*has_tag\(\s*["'])([^"']*)$/);
        if (tagMatch && !suggestion.startsWith('has_tag(')) {
            const prefix = tagMatch[1]!;
            const after = inputStr.substring(cursor);
            this.inputEl.value = prefix + suggestion + after;
            const pos = prefix.length + suggestion.length;
            this.inputEl.setSelectionRange(pos, pos);
            this.inputEl.dispatchEvent(new Event('input'));
            return;
        }

        // Context 3: replace the current word token
        const wordMatch = before.match(/([a-zA-Z_]+)$/);
        const wordLen = wordMatch ? (wordMatch[1]!.length) : 0;
        const start = inputStr.substring(0, cursor - wordLen);
        const end = inputStr.substring(cursor);
        this.inputEl.value = start + suggestion + end;

        // Land cursor between quotes when present (e.g. contains(""))
        const quoteIdx = suggestion.lastIndexOf('""');
        const newCursor = quoteIdx !== -1
            ? start.length + quoteIdx + 1
            : start.length + suggestion.length;

        this.inputEl.setSelectionRange(newCursor, newCursor);
        this.inputEl.dispatchEvent(new Event('input'));
    }
}
