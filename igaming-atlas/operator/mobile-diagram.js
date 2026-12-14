export const escapeHTML = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function layoutMobileGraph(nodes, links) {
  const rows = [...new Set(Object.values(nodes).map(node => node.y))].sort((a, b) => a - b);
  const readingOrder = Object.keys(nodes).sort((a, b) => {
    const first = nodes[a], second = nodes[b];
    return first.y - second.y || (rows.indexOf(first.y) % 2 ? second.x - first.x : first.x - second.x);
  });
  links.forEach(link => {
    if (!nodes[link.from] || !nodes[link.to]) throw new Error(`Unknown diagram endpoint: ${link.from} -> ${link.to}`);
  });
  const remaining = new Set(readingOrder);
  const order = [];
  while (remaining.size) {
    const next = readingOrder.find(id => remaining.has(id) && !links.some(link => !link.supporting && link.to === id && remaining.has(link.from)));
    if (!next) {
      order.push(...remaining);
      break;
    }
    remaining.delete(next);
    order.push(next);
  }
  const positions = new Map(order.map((id, index) => [id, index]));
  const lanes = [];
  const directPairs = new Set();
  const routes = links.map(link => {
    const from = positions.get(link.from), to = positions.get(link.to);
    const pair = `${link.from}:${link.to}`;
    if (to === from + 1 && !link.supporting && !directPairs.has(pair)) {
      directPairs.add(pair);
      return {...link, lane: null};
    }
    const interval = [Math.min(from, to), Math.max(from, to)];
    let lane = lanes.findIndex(ranges => ranges.every(([start, end]) => end < interval[0] || start > interval[1]));
    if (lane === -1) {
      lane = lanes.length;
      lanes.push([]);
    }
    lanes[lane].push(interval);
    return {...link, lane};
  });
  return {order, routes, gutter: Math.max(22, 12 + Math.ceil(lanes.length / 2) * 5)};
}

export function mountMobileDiagram(container, model) {
  const {nodes, links, selected, edge, nodeAttribute, title, icon, explain} = model;
  const layout = layoutMobileGraph(nodes, links);
  const focusedEdge = links.find(link => link.id === edge);
  const related = link => selected ? link.from === selected || link.to === selected : link.id === edge;
  const colors = {player: '#a26729', data: '#397780', payment: '#8c2851'};
  const incoming = links.filter(link => link.to === selected).length;
  const outgoing = links.filter(link => link.from === selected).length;
  container.innerHTML = `<section class="mobile-diagram acquisition-view" aria-label="${escapeHTML(title)} diagram">
    <div class="mobile-diagram-heading"><img class="department-icon" src="${escapeHTML(icon)}" width="32" height="32" alt=""><h2 tabindex="-1">${escapeHTML(title)}</h2></div>
    <p class="mobile-diagram-hint">Follow the arrows. Tap a box to highlight its connections and read its explanation.</p>
    <details class="mobile-diagram-overview"><summary>About this diagram</summary><div class="explanation">${explain(null)}</div></details>
    ${focusedEdge ? `<aside class="mobile-edge-explanation explanation" aria-label="Selected connection"><h2>${escapeHTML(focusedEdge.label)}</h2>${focusedEdge.body ? `<p>${escapeHTML(focusedEdge.body)}</p>` : ''}<p>${escapeHTML(nodes[focusedEdge.from].title)} &rarr; ${escapeHTML(nodes[focusedEdge.to].title)}</p><button type="button" class="close-detail" data-mobile-edge-close>Close connection explanation</button></aside>` : ''}
    <p class="diagram-selection-status" role="status">${selected ? `${escapeHTML(nodes[selected].title)}: ${incoming} incoming and ${outgoing} outgoing connections highlighted.` : focusedEdge ? `${escapeHTML(focusedEdge.label)} highlighted.` : 'All connections are shown. Dashed arrows mark supporting relationships.'}</p>
    <div class="mobile-flow" style="--flow-gutter:${layout.gutter}px">
      <svg class="mobile-flow-lines" role="group" aria-label="Diagram connections">
        <defs>${Object.entries(colors).map(([kind, color]) => `<marker id="mobile-${kind}-arrow" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="${color}"/></marker>`).join('')}</defs>
        ${layout.routes.map(link => `<g class="mobile-link${(selected || edge) && !related(link) ? ' muted' : ''}${related(link) ? ' related' : ''}">
          <path class="mobile-edge ${link.kind}${link.supporting ? ' supporting' : ''}" data-mobile-route="${escapeHTML(link.id)}" data-from="${link.from}" data-to="${link.to}" marker-end="url(#mobile-${link.kind}-arrow)"><title>${escapeHTML(link.label)}</title></path>
          <path class="mobile-edge-hit" data-mobile-route="${escapeHTML(link.id)}" data-mobile-edge="${escapeHTML(link.id)}" role="button" tabindex="0" aria-pressed="${link.id === edge}" aria-label="${escapeHTML(link.label)}: ${escapeHTML(nodes[link.from].title)} to ${escapeHTML(nodes[link.to].title)}"></path>
        </g>`).join('')}
      </svg>
      <ul class="mobile-flow-nodes" aria-label="Connected systems">${layout.order.map((id, index) => {
        const direct = layout.routes.find(link => link.lane === null && link.to === id);
        const open = selected === id;
        return `<li data-mobile-step="${id}">
          ${index ? `<div class="mobile-handoff">${direct ? `<span>${escapeHTML(direct.label)}</span>` : ''}</div>` : ''}
          <button type="button" class="mobile-diagram-node" data-kind="${nodes[id].kind}" data-mobile-node="${id}" ${nodeAttribute}="${id}" aria-pressed="${open}" aria-expanded="${open}" aria-controls="mobile-explanation-${id}"><span class="mobile-node-label">${escapeHTML(nodes[id].title)}</span><i class="anatomy-chevron" aria-hidden="true"></i></button>
          <div class="mobile-node-explanation explanation" id="mobile-explanation-${id}" ${open ? '' : 'hidden'}>${open ? explain(id).replace(/^<h2>[\s\S]*?<\/h2>/, '') : ''}</div>
        </li>`;
      }).join('')}</ul>
    </div>
    <div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections">${Object.entries({player:'Player path',data:'Data &amp; actions',payment:'Payments'}).filter(([kind])=>links.some(link=>link.kind===kind)).map(([kind,label])=>`<li class="${kind}-key">${label}</li>`).join('')}${links.some(link=>link.supporting)?'<li class="supporting-key">Supporting relationship</li>':''}</ul></div>
  </section>`;

  const flow = container.querySelector('.mobile-flow');
  const svg = flow.querySelector('svg');
  const ports = new Map();
  layout.routes.filter(link => link.lane !== null).forEach(link => {
    const side = link.lane % 2 ? 'right' : 'left';
    for (const end of ['from', 'to']) {
      const key = `${link[end]}:${side}`;
      if (!ports.has(key)) ports.set(key, []);
      ports.get(key).push({link, end});
    }
  });
  return () => {
    const bounds = flow.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    const box = id => flow.querySelector(`[data-mobile-node="${id}"]`).getBoundingClientRect();
    const portY = (link, end, side, rect) => {
      const group = ports.get(`${link[end]}:${side}`);
      const index = group.findIndex(port => port.link === link && port.end === end);
      return rect.top - bounds.top + rect.height * (index + 1) / (group.length + 1);
    };
    layout.routes.forEach(link => {
      const from = box(link.from), to = box(link.to);
      let d;
      if (link.lane === null) {
        const detail = flow.querySelector(`#mobile-explanation-${link.from}`);
        const bottom = detail.hidden ? from.bottom : detail.getBoundingClientRect().bottom;
        d = `M${from.left + from.width / 2 - bounds.left} ${bottom - bounds.top}V${to.top - bounds.top}`;
      } else {
        const left = link.lane % 2 === 0;
        const side = left ? 'left' : 'right';
        const offset = 7 + Math.floor(link.lane / 2) * 5;
        const x = left ? offset : bounds.width - offset;
        const startX = (left ? from.left : from.right) - bounds.left;
        const endX = (left ? to.left : to.right) - bounds.left;
        const startY = portY(link, 'from', side, from);
        const endY = portY(link, 'to', side, to);
        d = `M${startX} ${startY}H${x}V${endY}H${endX}`;
      }
      flow.querySelectorAll(`[data-mobile-route="${link.id}"]`).forEach(path => path.setAttribute('d', d));
    });
  };
}
