const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/legacy-layout.js'), 'utf8');

function layout(people, edges, { strict = false, mode = 'tree' } = {}) {
    const P = new Map(people.map(p => [p.id, p]));
    const incoming = new Map(people.map(p => [p.id, []]));
    for (const edge of edges) incoming.get(edge.student).push(edge);
    const context = vm.createContext({ P, incoming, state: { strict, layout: mode } });
    vm.runInContext(source, context);
    const ids = new Set(P.keys());
    return { ...context.legacyLayouts(ids), forest: context.primaryForest(ids) };
}

const people = [
    { id: 'a', year: 1970 }, { id: 'b', year: 1990 },
    { id: 'c', year: 1995 }, { id: 'd', year: 2015 },
];
const edges = [
    { advisor: 'a', student: 'b', type: 'phd_advisor' },
    { advisor: 'a', student: 'c', type: 'phd_advisor' },
    { advisor: 'b', student: 'd', type: 'phd_advisor' },
];

test('tree handles empty and singleton views', () => {
    assert.equal(layout([], []).pos.size, 0);
    const { pos } = layout([{ id: 'a' }], []);
    assert.equal(pos.size, 1);
    assert.ok(Number.isFinite(pos.get('a').x) && Number.isFinite(pos.get('a').y));
});

test('tree places generations top to bottom and siblings side by side', () => {
    const { pos } = layout(people, edges);
    assert.equal(pos.get('b').y, pos.get('c').y);
    assert.ok(pos.get('b').x + 200 < pos.get('c').x);
    assert.equal(pos.get('a').x, (pos.get('b').x + pos.get('c').x) / 2);
    for (const { advisor, student } of edges) {
        assert.ok(pos.get(advisor).y + 32 < pos.get(student).y);
    }
});

test('tree places separate roots beside each other, not in successive generations', () => {
    const { pos } = layout([...people, { id: 'isolated' }], edges);
    assert.equal(pos.get('a').y, pos.get('isolated').y);
    assert.ok(pos.get('isolated').x > Math.max(...people.map(p => pos.get(p.id).x)) + 200);
});

test('tree keeps co-advisors and respects the evidence filter', () => {
    const relations = [
        { advisor: 'a', student: 'c', type: 'phd_advisor' },
        { advisor: 'b', student: 'c', type: 'phd_advisor' },
        { advisor: 'c', student: 'd', type: 'doctoral_alumnus' },
    ];
    const all = layout(people, relations);
    const strict = layout(people, relations, { strict: true });
    assert.equal(all.pos.size, 4);
    assert.equal(strict.pos.size, 4);
    assert.ok(all.pos.get('d').y > all.pos.get('c').y);
    assert.equal(strict.pos.get('d').y, strict.pos.get('a').y);
});

test('radial layout retains its circular geometry', () => {
    const { pos, outer } = layout(people.slice(0, 2), edges.slice(0, 1), { mode: 'radial' });
    assert.equal(pos.get('a').r, 0);
    assert.equal(pos.get('b').r, outer);
    assert.ok(Math.abs(Math.hypot(pos.get('b').x, pos.get('b').y) - outer) < 1e-9);
});

for (const strict of [false, true]) {
    test(`current corpus: vertical tree preserves all cards without overlaps (strict=${strict})`, () => {
        const people = require('../data/scholars.json');
        const edges = require('../data/relationships.json');
        const { pos, forest } = layout(people, edges, { strict });
        assert.equal(pos.size, people.length);
        for (const [advisor, students] of forest.kids) {
            for (const student of students) {
                assert.ok(pos.get(advisor).y + 32 < pos.get(student).y);
            }
        }
        const cards = [...pos.values()];
        for (let i = 0; i < cards.length; i++) {
            for (let j = i + 1; j < cards.length; j++) {
                assert.ok(Math.abs(cards[i].x - cards[j].x) >= 200 ||
                    Math.abs(cards[i].y - cards[j].y) >= 32);
            }
        }
    });
}
