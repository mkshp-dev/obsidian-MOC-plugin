import { ItemView, parseYaml, setIcon, TFile, WorkspaceLeaf } from 'obsidian';
import type MOCPlugin from '../main';
import { MocConfig, MocRenderChild } from '../moc';

export const PANEL_VIEW_TYPE = 'moc-current-note';

/** One block in the side panel: a title and the YAML of a `moc` block. */
export interface PanelSection {
    name: string;
    query: string;
}

/**
 * The sections a new install starts with. Both read the notes that link to
 * the open note, which is what a panel about the current note is mostly for.
 */
export const DEFAULT_PANEL_SECTIONS: PanelSection[] = [
    {
        name: 'Open tasks linking here',
        query: 'from: backlinks\nelement: Task\nfilter: is_incomplete()',
    },
    {
        name: 'Mentions',
        query: 'from: backlinks\nelement: List\nfilter: contains("[[{{this.filename}}")\nblocksPerFile: 5',
    },
];

/** A fresh copy of the default sections, so editing settings never changes the defaults. */
export function defaultPanelSections(): PanelSection[] {
    return DEFAULT_PANEL_SECTIONS.map(section => ({ ...section }));
}

/**
 * Reads a section's YAML into a block config, or explains why it cannot be
 * read. Kept apart from the view so it can be tested without Obsidian.
 */
export function parsePanelQuery(query: string, parse: (text: string) => unknown): { config?: MocConfig; error?: string } {
    let value: MocConfig | null;
    try {
        value = parse(query) as MocConfig | null;
    } catch (e) {
        return { error: `Error parsing YAML: ${e instanceof Error ? e.message : String(e)}` };
    }
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return { error: 'Error: this section is empty. Write it like a moc block, with element and filter.' };
    }
    return { config: value };
}

/**
 * A side panel that shows the configured sections for whichever note is open.
 * Each section is a `moc` block whose host is that note, so `from: backlinks`
 * and `{{this.filename}}` follow the note as you move around the vault.
 */
export class MocPanelView extends ItemView {
    plugin: MOCPlugin;
    /** The note the panel shows, kept while the panel itself or a non-note view has focus. */
    noteFile: TFile | null = null;
    sectionChildren: MocRenderChild[] = [];
    /** Section names folded away by the user, kept while the panel is open. */
    collapsedSections = new Set<string>();

    constructor(leaf: WorkspaceLeaf, plugin: MOCPlugin) {
        super(leaf);
        this.plugin = plugin;
    }

    getViewType(): string {
        return PANEL_VIEW_TYPE;
    }

    getDisplayText(): string {
        return 'Current note map';
    }

    getIcon(): string {
        return 'list';
    }

    async onOpen(): Promise<void> {
        this.registerEvent(this.app.workspace.on('file-open', file => {
            // Focusing the panel or an empty tab passes null: keep the last note.
            if (file instanceof TFile && file.extension === 'md' && file.path !== this.noteFile?.path) {
                this.noteFile = file;
                void this.render();
            }
        }));
        this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
            if (file instanceof TFile && oldPath === this.noteFile?.path) {
                // The sections follow the rename themselves; only the title needs it.
                this.renderTitle();
            }
        }));
        this.registerEvent(this.app.vault.on('delete', file => {
            if (file.path === this.noteFile?.path) {
                this.noteFile = null;
                void this.render();
            }
        }));

        const active = this.app.workspace.getActiveFile();
        this.noteFile = active && active.extension === 'md' ? active : null;
        await this.render();
    }

    async onClose(): Promise<void> {
        this.clearChildren();
    }

    private clearChildren() {
        for (const child of this.sectionChildren) this.removeChild(child);
        this.sectionChildren = [];
    }

    /** The open note's name at the top of the panel. Not `titleEl`, which the view header already uses. */
    private noteTitleEl: HTMLElement | null = null;

    private renderTitle() {
        if (this.noteTitleEl && this.noteFile) this.noteTitleEl.setText(this.noteFile.basename);
    }

    /** Rebuilds the panel for the current note, for instance after a settings change. */
    async render(): Promise<void> {
        this.clearChildren();
        const root = this.contentEl;
        root.empty();
        root.addClass('moc-panel');

        if (!this.noteFile) {
            root.createDiv({ cls: 'moc-panel-empty', text: 'Open a note to see what links to it.' });
            this.noteTitleEl = null;
            return;
        }

        this.noteTitleEl = root.createDiv({ cls: 'moc-panel-title', text: this.noteFile.basename });

        const sections = this.plugin.settings.panelSections;
        if (sections.length === 0) {
            root.createDiv({ cls: 'moc-panel-empty', text: 'No sections yet. Add them in Settings → Maps of Content → Side panel.' });
            return;
        }

        const file = this.noteFile;
        for (const section of sections) {
            // A note switch while sections render starts a new render; stop this one.
            if (this.noteFile !== file) return;
            await this.renderSection(root, section, file);
        }
    }

    private async renderSection(root: HTMLElement, section: PanelSection, file: TFile) {
        const sectionEl = root.createDiv({ cls: 'moc-panel-section' });
        const header = sectionEl.createDiv({ cls: 'moc-panel-section-header' });
        const chevron = header.createSpan({ cls: 'moc-panel-section-chevron' });
        setIcon(chevron, 'chevron-down');
        header.createSpan({ cls: 'moc-panel-section-name', text: section.name || 'Untitled section' });

        const body = sectionEl.createDiv({ cls: 'moc-panel-section-body' });
        const setCollapsed = (collapsed: boolean) => {
            sectionEl.toggleClass('is-collapsed', collapsed);
            if (collapsed) this.collapsedSections.add(section.name);
            else this.collapsedSections.delete(section.name);
        };
        setCollapsed(this.collapsedSections.has(section.name));
        header.onClickEvent(() => setCollapsed(!sectionEl.hasClass('is-collapsed')));

        const parsed = parsePanelQuery(section.query, parseYaml);
        if (!parsed.config) {
            body.createDiv({ cls: 'moc-error', text: parsed.error });
            return;
        }

        const container = body.createDiv({ cls: 'moc-container' });
        const child = new MocRenderChild(container, parsed.config, this.app, file.path, this.plugin.settings);
        child.container = container;
        child.emptyText = 'Nothing here yet.';
        this.addChild(child);
        this.sectionChildren.push(child);
        await child.renderMoc();
    }
}
