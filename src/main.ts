import { MocWizardModal } from "./ui/moc-wizard";
import { Plugin, parseYaml } from 'obsidian';
import { DEFAULT_SETTINGS, MOCPluginSettings, MOCSettingTab } from "./settings";
import { defaultPanelSections, MocPanelView, PANEL_VIEW_TYPE } from "./ui/moc-panel";
import { processMocBlock, MocConfig } from "./moc";
import { createShowcase } from "./commands/create-showcase";

export default class MOCPlugin extends Plugin {
	settings: MOCPluginSettings;

	async onload() {
		await this.loadSettings();

		this.addRibbonIcon('list', 'Create map of content block', () => {
			new MocWizardModal(this.app, this).open();
		});

		this.addCommand({
			id: 'create-moc-block',
			name: 'Create map of content block',
			callback: () => {
				new MocWizardModal(this.app, this).open();
			}
		});

		this.registerView(PANEL_VIEW_TYPE, leaf => new MocPanelView(leaf, this));

		this.addCommand({
			id: 'open-current-note-panel',
			name: 'Open current note panel',
			callback: () => {
				void this.activatePanel();
			}
		});

		this.addCommand({
			id: 'create-moc-showcase',
			name: 'Create showcase',
			callback: () => {
				void createShowcase(this.app);
			}
		});

		this.registerMarkdownCodeBlockProcessor("moc", async (source, el, ctx) => {
			try {
				const config = parseYaml(source) as MocConfig;
				await processMocBlock(config, el, ctx, this.app, ctx.sourcePath, this.settings);
			} catch (e) {
				const errorMessage = e instanceof Error ? e.message : String(e);
				el.createDiv({ text: "Error parsing YAML in moc block:\n" + errorMessage, cls: 'moc-error' });
			}
		});

		this.addSettingTab(new MOCSettingTab(this.app, this));
	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<MOCPluginSettings>);
		// A copy, so that editing sections in settings never changes the defaults.
		if (!Array.isArray(this.settings.panelSections) || this.settings.panelSections === DEFAULT_SETTINGS.panelSections) {
			this.settings.panelSections = defaultPanelSections();
		}
	}

	/** Opens the current note panel in the right sidebar, or reveals it if it is already open. */
	async activatePanel() {
		const { workspace } = this.app;
		let leaf = workspace.getLeavesOfType(PANEL_VIEW_TYPE)[0] ?? null;
		if (!leaf) {
			leaf = workspace.getRightLeaf(false);
			if (!leaf) return;
			await leaf.setViewState({ type: PANEL_VIEW_TYPE, active: true });
		}
		// `revealLeaf` needs Obsidian 1.7.2, so expand the sidebar by hand.
		if (workspace.rightSplit.collapsed) workspace.rightSplit.expand();
		workspace.setActiveLeaf(leaf, { focus: true });
	}

	/** Re-renders every open panel, after its sections change in settings. */
	refreshPanels() {
		for (const leaf of this.app.workspace.getLeavesOfType(PANEL_VIEW_TYPE)) {
			if (leaf.view instanceof MocPanelView) void leaf.view.render();
		}
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
