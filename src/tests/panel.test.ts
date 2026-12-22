import assert from 'node:assert';
import { test, describe } from 'node:test';
import { DEFAULT_PANEL_SECTIONS, defaultPanelSections, parsePanelQuery } from '../ui/moc-panel';
import { parseSources } from '../sources';
import { findConfigParameterError, parseFilter } from '../moc';

/** Enough YAML for the panel's defaults: one `key: value` per line. */
function simpleYaml(text: string): unknown {
    if (text.trim() === '') return null;
    const result: Record<string, unknown> = {};
    for (const line of text.split('\n')) {
        const match = /^(\w+):\s*(.*)$/.exec(line);
        if (!match) throw new Error(`cannot read '${line}'`);
        result[match[1]!] = /^\d+$/.test(match[2]!) ? Number(match[2]) : match[2];
    }
    return result;
}

void describe('Panel - Sections', () => {
    void test('every default section is a valid block that follows the open note', () => {
        for (const section of DEFAULT_PANEL_SECTIONS) {
            const { config, error } = parsePanelQuery(section.query, simpleYaml);
            assert.ok(config, error);
            assert.ok(parseSources((config).from).sources, section.name);
            assert.strictEqual(findConfigParameterError(config), null, section.name);
            const filter = String(config.filter).replace('{{this.filename}}', 'Note');
            assert.ok(parseFilter(filter), section.name);
        }
    });

    void test('defaults are copied, so editing settings leaves them alone', () => {
        const copy = defaultPanelSections();
        copy[0]!.name = 'Changed';
        assert.notStrictEqual(DEFAULT_PANEL_SECTIONS[0]!.name, 'Changed');
    });

    void test('unreadable or empty sections explain themselves', () => {
        assert.match(parsePanelQuery('element: [', () => { throw new Error('bad'); }).error ?? '', /Error parsing YAML: bad/);
        assert.match(parsePanelQuery('', simpleYaml).error ?? '', /section is empty/);
        assert.match(parsePanelQuery('- a', () => ['a']).error ?? '', /section is empty/);
        assert.deepStrictEqual(parsePanelQuery('element: Task', simpleYaml).config, { element: 'Task' });
    });
});
