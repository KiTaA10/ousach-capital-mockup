import assert from 'node:assert/strict';
import test from 'node:test';
import {layoutMobileGraph} from '../igaming-atlas/operator/mobile-diagram.js';

const nodes = {
  player: {x: 100, y: 112},
  intake: {x: 300, y: 112},
  decision: {x: 500, y: 112},
  response: {x: 500, y: 211},
  records: {x: 300, y: 211},
  external: {x: 100, y: 211}
};
const links = [
  {from: 'player', to: 'intake'},
  {from: 'intake', to: 'decision'},
  {from: 'decision', to: 'response'},
  {from: 'response', to: 'records'},
  {from: 'records', to: 'external'},
  {from: 'external', to: 'decision', supporting: true},
  {from: 'response', to: 'player', supporting: true}
];

test('preserves multiple incoming/outgoing connections and routes returns outside the journey', () => {
  const graph = layoutMobileGraph(nodes, links);
  assert.deepEqual(graph.order, Object.keys(nodes));
  assert.equal(graph.routes.length, links.length);
  assert.equal(graph.routes.filter(link => link.to === 'decision').length, 2);
  assert.equal(graph.routes.filter(link => link.from === 'response').length, 2);
  assert.ok(graph.routes.slice(0, 5).every(link => link.lane === null));
  assert.notEqual(graph.routes[5].lane, graph.routes[6].lane);
});

test('keeps independent branch nodes before their join and separates overlapping side paths', () => {
  const graph = layoutMobileGraph(nodes, [
    {from: 'player', to: 'intake'},
    {from: 'player', to: 'decision'},
    {from: 'intake', to: 'response'},
    {from: 'decision', to: 'response'},
    {from: 'response', to: 'records'},
    {from: 'records', to: 'external'},
    {from: 'external', to: 'player', supporting: true}
  ]);
  for (const id of ['intake', 'decision']) {
    assert.ok(graph.order.indexOf('player') < graph.order.indexOf(id));
    assert.ok(graph.order.indexOf(id) < graph.order.indexOf('response'));
  }
  const rails = graph.routes.filter(link => link.lane !== null);
  rails.forEach((link, index) => rails.slice(index + 1).forEach(other => {
    if (link.lane !== other.lane) return;
    const interval = item => [graph.order.indexOf(item.from), graph.order.indexOf(item.to)].sort((a, b) => a - b);
    const [start, end] = interval(link), [otherStart, otherEnd] = interval(other);
    assert.ok(end < otherStart || otherEnd < start);
  }));
});

test('retains cycles, parallel connections and self loops without collapsing them', () => {
  const cycle = [
    {from: 'player', to: 'intake'},
    {from: 'intake', to: 'player'},
    {from: 'player', to: 'intake', supporting: true},
    {from: 'intake', to: 'intake', supporting: true}
  ];
  const graph = layoutMobileGraph({player: nodes.player, intake: nodes.intake}, cycle);
  assert.equal(graph.order.length, 2);
  assert.equal(graph.routes.length, 4);
  assert.ok(graph.routes.slice(1).every(link => link.lane !== null));
});

test('rejects missing endpoints rather than silently dropping a relationship', () => {
  assert.throws(() => layoutMobileGraph(nodes, [{from: 'player', to: 'missing'}]), /Unknown diagram endpoint/);
});
