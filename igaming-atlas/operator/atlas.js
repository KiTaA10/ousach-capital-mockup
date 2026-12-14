import {escapeHTML, mountMobileDiagram} from './mobile-diagram.js?v=connected-diagrams-2';

const embeddedArt = {"affiliate":"./assets/icons/affiliate.webp","compliance":"./assets/icons/compliance.webp","crm":"./assets/icons/crm.webp","finance":"./assets/icons/finance.webp","games":"./assets/icons/games.webp","payments":"./assets/icons/payments.webp","platform":"./assets/icons/platform.webp","players":"./assets/icons/players.webp","sports":"./assets/icons/sports.webp","support":"./assets/icons/support.webp"};
embeddedArt.legal='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="j"><stop stop-color="#c1dbc1"/><stop offset="1" stop-color="#507d63"/></linearGradient><linearGradient id="g"><stop stop-color="#f2dfb4"/><stop offset="1" stop-color="#b18c4d"/></linearGradient></defs><path d="M9 46L45 40 57 48 22 56Z" fill="#355b47"/><path d="M9 41L44 35 57 43 22 51Z" fill="url(#j)"/><path d="M22 51V56L57 48V43Z" fill="#84a18a"/><path d="M31 12V40M16 19L46 14" stroke="url(#g)" stroke-width="4" stroke-linecap="round"/><path d="M16 20L9 34H23ZM46 16L39 30H53Z" fill="none" stroke="#bc9b62" stroke-width="1.5"/><path d="M7 34H25Q22 41 16 41Q10 41 7 34M37 30H55Q52 37 46 37Q40 37 37 30" fill="url(#g)"/><path d="M24 42L31 37 40 40 33 45Z" fill="url(#g)"/></svg>');
const nodes = {
  affiliate: { label: "Affiliates & Distribution", pin: "Affiliates", category: "External partners", asset: "Twin pavilions", description: "Independent publishers, comparison sites and other affiliates sit outside the operator. They refer visitors to the operator’s acquisition channels through tracked links. The operator attributes eligible conversions and reconciles commissions against the terms of each partner agreement.", elements: ["Referral links", "Attribution", "Commission agreements"], related: ["players","finance","compliance"] },
  players: { label: "Players & Acquisition", pin: "Players & Acquisition", category: "Operator function", asset: "Arrival pavilion", description: "Marketing brings visitors to the website or app. Onboarding collects registration information, records the acquisition source where available and passes the new account into eligibility checks.", elements: ["Campaigns", "Website and app", "Registration"], related: ["affiliate","platform","compliance","crm"] },
  games: { label: "Casino Games & Content", pin: "Casino Games", category: "Operator & suppliers", asset: "Studio complex", description: "The operator curates the casino lobby. Studios and aggregators deliver games and exchange round messages with the operator's platform. The wallet records stakes and returns against the relevant rounds.", elements: ["Casino lobby", "Studios and aggregators", "Game rounds"], related: ["platform","finance","compliance"] },
  sports: { label: "Sportsbook", pin: "Sportsbook", category: "Operator & suppliers", asset: "Trading hall", description: "Sportsbook systems publish markets, accept bets, manage exposure and settle tickets from verified results. Trading may be managed in-house or outsourced. Where the operator offers both products, they may share accounts and wallet services.", elements: ["Odds feeds", "Trading and exposure", "Ticket settlement"], related: ["platform","finance","compliance"] },
  platform: { label: "Online Casino Operator", pin: "Online Casino Operator", category: "Operator headquarters", asset: "Stepped headquarters", description: "Platform, player account management (PAM) and wallet services coordinate the operation. PAM keeps account status, preferences and restrictions. The wallet ledger records balance changes from deposits, wagers, payouts and adjustments.", elements: ["Platform", "Player account management", "Wallet and bonus ledger"], related: ["players","games","payments","compliance","finance"] },
  finance: { label: "Finance, Data & Analytics", pin: "Finance & Data", category: "Operator function", asset: "Three analytical towers", description: "Finance reconciles the wallet ledger, processor statements and bank activity. Data teams turn operational events into reports, investigate discrepancies and supply validated insights to teams such as CRM and risk.", elements: ["Reconciliation", "Event warehouse", "Reporting and analysis"], related: ["platform","payments","crm","compliance"] },
  compliance: { label: "Compliance & Fraud", pin: "Compliance & Fraud", category: "Operator & suppliers", asset: "Secure courtyard", description: "Teams and systems assess identity, eligibility, money-laundering risk, fraud and signs of gambling harm. External providers may supply verification signals. The operator applies the resulting limits, restrictions or reviews to accounts and transactions.", elements: ["Know your customer (KYC)", "AML and fraud", "Responsible gambling"], related: ["platform","payments","crm","support"] },
  crm: { label: "CRM, Retention & VIP", pin: "CRM & VIP", category: "Operator function", asset: "Communications tower", description: "Customer relationship management coordinates service messages, permitted campaigns and loyalty activity. Consent, channel preferences, account restrictions and gambling-harm indicators influence what the operator can send.", elements: ["Campaign eligibility", "Channel preferences", "Loyalty and VIP"], related: ["players","finance","compliance","platform"] },
  support: { label: "Customer Support", pin: "Customer Support", category: "Operator function", asset: "Customer services pavilion", description: "Support helps with account access, deposit and withdrawal queries, complaints and safer gambling. Agents consult account and transaction records and refer sensitive cases to the relevant specialist teams.", elements: ["Case management", "Complaints", "Escalations"], related: ["platform","payments","compliance"] },
  payments: { label: "Payments", pin: "Payments", category: "Operator & suppliers", asset: "Transaction processing facility", description: "The cashier connects the player's funding and withdrawal requests to payment service providers. Payments coordinates authorisation, status updates, settlement and reconciliation with the operator wallet and finance teams.", elements: ["Cashier and payment providers", "Transaction states", "Payouts and reconciliation"], related: ["platform","compliance","finance","support"] }
};

// Directed handoffs are named separately from the stage content that references them.
const connections = {
  referral: ["affiliate","players","Tracked referral","player"],
  registration: ["players","platform","Registration details","player"],
  identity: ["platform","compliance","Identity and eligibility request","player"],
  clearance: ["compliance","platform","Eligibility decision","player"],
  cashier: ["players","payments","Deposit instruction","player money"],
  credit: ["payments","platform","Deposit status and credit","player money"],
  wager: ["platform","games","Authorised stake and round ID","player money"],
  result: ["games","platform","Round result and return","money data"],
  withdrawal: ["platform","payments","Withdrawal instruction","money"],
  review: ["payments","compliance","Withdrawal screening","money"],
  approval: ["compliance","payments","Review decision","money"],
  payout: ["payments","players","Payout confirmation","money"],
  ledger: ["platform","finance","Settled stakes, returns or event records","money data"],
  supplier: ["finance","games","Contractual supplier charges","money"],
  commission: ["finance","affiliate","Eligible affiliate commissions","money"],
  fees: ["finance","payments","Reconciled processing fees","money"],
  segment: ["finance","crm","Permitted segment or behavioural signal","data"],
  control: ["crm","compliance","Eligibility and harm checks","data"],
  suppression: ["compliance","crm","Eligibility or suppression decision","data"],
  message: ["crm","players","Eligible customer communication","data"],
  feedback: ["players","platform","Response or preference update","data"]
};

const payments = [
  ["01","Payment methods","The cashier offers the methods supported in the market, such as cards, bank transfers or digital wallets. Availability depends on local rules, providers and account conditions."],
  ["02","Payment service providers","Providers route requests to the relevant acquirer or payment rail and report status updates. The operator reconciles provider reports with its own transaction records."],
  ["03","Authorisation and settlement","A card authorisation reserves funds if approved. Capture submits the charge for processing. Settlement is the subsequent movement of funds through the payment rail."],
  ["04","Wallet credit","The cashier passes the transaction reference and provider status to the platform. The wallet posts a credit based on the applicable state and uses the reference to prevent duplicate crediting."],
  ["05","Fraud and compliance","Controls can examine payment ownership, account eligibility and unusual transaction behaviour. A case may pass automatically, be held for review or be blocked."],
  ["06","Withdrawal processing","The wallet verifies available funds and the payments team or system routes an eligible request through a supported payout method. Final status drives reconciliation and any balance adjustment."],
  ["07","Processing costs","Contracts may charge fixed or percentage fees, with additional charges for currency conversion or disputes. Finance reconciles these fees separately from the player’s wallet entries."]
];

// Route on horizontal and vertical lanes around the measured icon and label bounds.
const clearance = 9;
const turnCost = 26;
const terminalRun = 10;

function contentBounds(button, mapRect) {
  const boxes = [...button.children].map(element => {
    const bounds = element.getBoundingClientRect();
    // Ignore the icon's hover lift and reserve room for it in the obstacle.
    const lift = element.tagName === "IMG" ? element.offsetTop + button.getBoundingClientRect().top - bounds.top : 0;
    return [bounds.left-mapRect.left, bounds.top+lift-mapRect.top, bounds.right-mapRect.left, bounds.bottom+lift-mapRect.top];
  });
  return {
    left: Math.floor(Math.min(...boxes.map(box => box[0])))-clearance,
    top: Math.floor(Math.min(...boxes.map(box => box[1])))-clearance-4,
    right: Math.ceil(Math.max(...boxes.map(box => box[2])))+clearance,
    bottom: Math.ceil(Math.max(...boxes.map(box => box[3])))+clearance
  };
}

function ports(box) {
  const x = Math.round((box.left+box.right)/2);
  const y = Math.round((box.top+box.bottom)/2);
  return [-9,0,9].flatMap(offset => [
    { x:x+offset, y:box.top, axis:1, side:-1, offset },
    { x:x+offset, y:box.bottom, axis:1, side:1, offset },
    { x:box.left, y:y+offset, axis:0, side:-1, offset },
    { x:box.right, y:y+offset, axis:0, side:1, offset }
  ]);
}

function gate(port) {
  return {...port,x:port.x+(port.axis === 0 ? port.side*terminalRun : 0),
    y:port.y+(port.axis === 1 ? port.side*terminalRun : 0)};
}

function cutsBox(a, b, box) {
  if (a.y === b.y) {
    return a.y > box.top && a.y < box.bottom &&
      Math.min(a.x,b.x) < box.right && Math.max(a.x,b.x) > box.left;
  }
  return a.x > box.left && a.x < box.right &&
    Math.min(a.y,b.y) < box.bottom && Math.max(a.y,b.y) > box.top;
}

function makeGrid(boxes, portsById, width, height) {
  const ports = Object.values(portsById).flat();
  const allPorts = [...ports,...ports.map(gate)];
  const lanes = (start, end, axis, limit) => {
    const edges = [...new Set(boxes.flatMap(box => [box[start],box[end]]))].sort((a,b) => a-b);
    const centers = edges.slice(1).map((edge,index) => Math.round((edge+edges[index])/2));
    return [...new Set([5,Math.floor(limit)-5,...edges,...centers,...allPorts.map(port => port[axis])])]
      .filter(value => value >= 4 && value <= limit-4)
      .sort((a,b) => a-b);
  };
  const xs = lanes("left","right","x",width);
  const ys = lanes("top","bottom","y",height);
  const stride = xs.length;
  const points = ys.flatMap((y,row) => xs.map((x,col) => ({x,y,row,col})));
  points.forEach((point,index) => {
    const {row,col} = point;
    point.edges = [
      col > 0 && index-1, col+1 < stride && index+1,
      row > 0 && index-stride, row+1 < ys.length && index+stride
    ].flatMap((target,direction) => {
      if (target === false || boxes.some(box => cutsBox(point,points[target],box))) return [];
      const next = points[target];
      return [{target,axis:direction < 2 ? 0 : 1,side:direction%2 === 0 ? -1 : 1,
        distance:Math.abs(point.x-next.x)+Math.abs(point.y-next.y)}];
    });
  });
  return {points,index:port => {
    const col = xs.indexOf(port.x);
    const row = ys.indexOf(port.y);
    return col < 0 || row < 0 ? -1 : row*stride+col;
  }};
}

function occupiedCost(a, b, routes) {
  const horizontal = a.y === b.y;
  const along = horizontal ? "x" : "y";
  const across = horizontal ? "y" : "x";
  const low = Math.min(a[along],b[along]);
  const high = Math.max(a[along],b[along]);
  let cost = 0;
  for (const [c,d] of routes) {
    if (c[across] === d[across]) {
      if (Math.abs(c[across]-a[across]) >= 7) continue;
      const shared = Math.min(high,Math.max(c[along],d[along]))-Math.max(low,Math.min(c[along],d[along]));
      cost += Math.max(0,shared)*4;
    } else if (c[along] > low && c[along] <= high &&
      a[across] > Math.min(c[across],d[across]) && a[across] < Math.max(c[across],d[across])) {
      cost += 90;
    }
  }
  return cost;
}

function findRoute(grid, starts, ends, occupied, boxes, useGates = true) {
  const {points,index} = grid;
  const approach = port => useGates ? gate(port) : port;
  const open = (port, end) => index(end) >= 0 && !boxes.some(box => cutsBox(port,end,box));
  const goals = new Map(ends.flatMap(port => {
    const end = approach(port);
    return open(port,end) ? [[index(end),port]] : [];
  }));
  let direct = [];
  let bestCost = Infinity;
  for (const start of starts) {
    for (const end of ends) {
      if (start.axis !== end.axis || start.side === end.side) continue;
      const along = start.axis === 0 ? "x" : "y";
      const across = start.axis === 0 ? "y" : "x";
      if (start[across] !== end[across] || (end[along]-start[along])*start.side <= 0 || !open(start,end)) continue;
      const price = Math.abs(end[along]-start[along])+Math.abs(start.offset)+Math.abs(end.offset)+occupiedCost(start,end,occupied);
      if (price >= bestCost) continue;
      direct = [start,end];
      bestCost = price;
    }
  }
  const costs = new Float64Array(points.length*4).fill(Infinity);
  const previous = new Int32Array(costs.length).fill(-1);
  const buckets = [];
  let pending = 0;
  function add(point, axis, side, cost, from) {
    const key = point*4+axis*2+Number(side === 1);
    if (cost >= costs[key]) return;
    costs[key] = cost;
    previous[key] = from;
    (buckets[cost] ??= []).push(key);
    pending++;
  }
  for (const port of starts) {
    const entry = approach(port);
    if (!open(port,entry)) continue;
    if (useGates) {
      add(index(entry),port.axis,port.side,terminalRun+Math.abs(port.offset)+occupiedCost(port,entry,occupied),-index(port)-2);
      continue;
    }
    const start = index(port);
    if (start < 0) continue;
    for (const edge of points[start].edges) {
      if (edge.axis === port.axis && edge.side === port.side) {
        add(edge.target,edge.axis,edge.side,edge.distance+Math.abs(port.offset)+
          occupiedCost(points[start],points[edge.target],occupied),-start-2);
      }
    }
  }
  let best = -1;
  for (let cost = 0; pending && cost < bestCost; cost++) {
    const bucket = buckets[cost];
    while (bucket?.length) {
      const key = bucket.pop();
      pending--;
      if (cost !== costs[key]) continue;
      const point = Math.floor(key/4);
      const axis = Math.floor(key%4/2);
      const side = key%2 ? 1 : -1;
      const goal = goals.get(point);
      if (goal && (useGates ? goal.axis !== axis || goal.side === -side : goal.axis === axis && goal.side === -side)) {
        const finish = useGates ? terminalRun+occupiedCost(points[point],goal,occupied) : 0;
        const price = cost+finish+Math.abs(goal.offset)+(goal.axis === axis ? 0 : turnCost);
        if (price < bestCost) {
          best = key;
          bestCost = price;
        }
      }
      for (const edge of points[point].edges) {
        if (edge.axis === axis && edge.side !== side) continue;
        const price = cost+edge.distance+(edge.axis === axis ? 0 : turnCost);
        add(edge.target,edge.axis,edge.side,price+occupiedCost(points[point],points[edge.target],occupied),key);
      }
    }
  }
  if (best < 0) return direct;
  const route = useGates ? [goals.get(Math.floor(best/4))] : [];
  let key = best;
  while (key >= 0) {
    route.push(points[Math.floor(key/4)]);
    key = previous[key];
  }
  route.push(points[-key-2]);
  route.reverse();
  return route.filter((point,i) => {
    const before = route[i-1];
    const after = route[i+1];
    return !before || !after || (before.x !== after.x && before.y !== after.y);
  });
}

function drawConnectors(map, links, connections, timings) {
  const svg = map.querySelector(".module-connectors");
  const rect = map.getBoundingClientRect();
  if (!links.length || !rect.width) return;
  const boxes = Object.fromEntries([...map.querySelectorAll(".module-node")].map(button =>
    [button.dataset.node,contentBounds(button,rect)]));
  const portsById = Object.fromEntries(Object.entries(boxes).map(([id,box]) => [id,ports(box)]));
  const bounds = [...Object.values(boxes),...Array.from(map.querySelectorAll(".layer-label"),label => {
    const box = label.getBoundingClientRect();
    return {
      left:Math.floor(box.left-rect.left)-6, right:Math.ceil(box.right-rect.left)+6,
      top:Math.floor(box.top-rect.top)-6, bottom:Math.ceil(box.bottom-rect.top)+6
    };
  })];
  const grid = makeGrid(bounds,portsById,rect.width,rect.height);
  const occupied = [];
  const paths = [];
  for (const id of links) {
    const [from,to] = connections[id];
    const preferred = findRoute(grid,portsById[from],portsById[to],occupied,bounds);
    const route = preferred.length ? preferred : findRoute(grid,portsById[from],portsById[to],occupied,bounds,false);
    if (!route.length) continue;
    route.slice(1).forEach((point,index) => occupied.push([route[index],point]));
    const d = route.map(({x,y},index) => `${index ? "L" : "M"}${x} ${y}`).join(" ");
    const length = route.slice(1).reduce((sum,point,index) =>
      sum+Math.abs(point.x-route[index].x)+Math.abs(point.y-route[index].y),0);
    const timing = timings.get(id);
    timing.duration ??= Math.max(580,Math.min(1200,435+length));
    const elapsed = performance.now()-timing.start;
    const pulse = elapsed < timing.duration ? `
      <path class="connector-pulse" d="${d}" pathLength="100" />
      <circle class="connector-spark" r="2.65" style="offset-path:path('${d}')" />` : "";
    paths.push(`<g data-link="${id}" style="--travel:${timing.duration}ms;--start:${-elapsed}ms">
      <path class="connector-track" d="${d}" marker-end="url(#connector-tip)" />${pulse}</g>`);
  }
  svg.setAttribute("viewBox",`0 0 ${rect.width} ${rect.height}`);
  svg.innerHTML = `<defs><marker id="connector-tip" markerWidth="7" markerHeight="7"
    refX="7" refY="3.5" viewBox="0 0 7 7" orient="auto" markerUnits="userSpaceOnUse">
    <path d="M0 0 L7 3.5 L0 7 Z" fill="var(--connector-gold)" />
    </marker></defs>${paths.join("")}`;
}

const acquisitionOrder = ["affiliate","adPlatform","searchEngine","visitor","tracker","measurement","landing","signup","reporting","deposit","reconcile"];
const acquisitionKinds = {
  external:"External actor",
  casino:"Part of the casino",
  process:"Process or event"
};
const mapTop = 38;
const mapHeight = 362;

const acquisitionNodes = {
  adPlatform: {kind:"external", title:"Ad platform", x:100, y:112, description:["An external advertising service through which the operator buys exposure to prospective players. Examples include search advertising, social advertising and display or video networks. The operator or its agency configures campaigns, creative material, budgets and targeting within the options available on that service.", "The platform serves an advertisement and can direct someone who clicks it to the casino website, an app destination or an app store. The link may carry campaign tags or a click identifier. The player then interacts with the casino; the advertising service does not create their casino account or credit their wallet.", "The platform supplies campaign information such as impressions, clicks and spend. Where configured and permitted, the operator can also share conversion signals to support campaign reporting and optimisation. The platform’s attributed conversions can differ from the operator’s own reporting, so these figures should be compared with clear definitions rather than assumed to match."]},
  searchEngine: {kind:"external", title:"Search engine", x:100, y:112, description:"The player clicks an unpaid search result. The operator may see that the visit came from search, even when it cannot see the query."},
  measurement: {kind:"casino", title:"Analytics & attribution", x:100, y:347, description:["The operator’s analytics and attribution tools help connect marketing activity with what visitors and players do on its website or app. They are part of the operator’s measurement systems even when supplied by an external vendor. This box represents that role, which can be fulfilled by several connected tools rather than one product.", "Where the integration and available identifiers allow, these tools collect visit and campaign information, receive registration and deposit events, and combine the results with imported advertising spend. Website tags, app integrations and server-side event feeds can contribute different parts of this picture.", "Attribution applies rules to decide which marketing interaction receives credit for an outcome. The tools pass attributed results and available cost data into acquisition reporting, helping the team compare campaigns and find where visitors leave the journey.", "Measurement is not a complete record of every player’s route. Consent choices, missing identifiers, device changes, platform data-sharing restrictions and different attribution rules can leave gaps or produce different totals. The casino’s account and payment records establish whether registration and a successful deposit occurred; attribution describes the marketing credit assigned to those outcomes."]},
  affiliate: {kind:"external", title:"Affiliate", x:100, y:112, description:["An external publisher or marketing partner that introduces prospective players to the casino. Affiliates can run casino comparison sites, review websites, content channels or online communities where people discover and evaluate operators.", "The affiliate obtains identifiable tracking links from the operator’s affiliate management platform and places them on its website or content. Providing these links is a setup step. When a prospective player clicks one, the player follows it from the affiliate to the casino website or app. The link helps associate registrations and subsequent activity with the referring partner.", "Affiliates typically earn commission through a payment for each qualifying customer, a share of revenue attributed to referred players, or a combination of both. The agreement defines which players qualify and how commission is calculated and paid."]},
  visitor: {kind:"external", title:"Prospective player", x:100, y:211, description:["A person who may become a customer of the casino. They might be actively looking for somewhere to play, comparing operators, or discovering the brand through an advertisement or recommendation. They may already play elsewhere or be exploring online gaming for the first time.", "Their decision can depend on the games available, trust in the brand, payment options, offers, and how easy the website or app is to use. At this stage, they have yet to register with this operator."]},
  tracker: {kind:"casino", title:"Affiliate management platform", x:100, y:347, description:["The operator’s affiliate management system connects referred visits with player accounts and activity. It provides identifiable referral links, partner reporting and commission calculations. In this illustrative model, the operator uses an external software supplier; operators can also build these capabilities internally.", "The platform provides the affiliate with identifiable tracking links to place on its website or content. The “Provides tracking links” arrow represents this setup relationship; it does not represent a player travelling to the affiliate. The separate Affiliate → Website or app arrow shows a visitor following one of those links. Depending on the integration, that click may redirect through a tracking service before reaching the casino. The casino captures available referral identifiers and associates them with registration. Its backend then reports registrations, deposits and relevant activity to the affiliate platform through the configured integration.", "The platform attributes activity under the programme’s rules and makes results available for acquisition reporting and commission review. Revenue-share calculations also require subsequent revenue and any agreed deductions; a first deposit alone does not determine revenue-share earnings.", "An affiliate may separately use its own campaign tracker. Where configured, conversion notifications or APIs can share permitted results with that tracker. That affiliate-side tool is distinct from the operator’s affiliate management platform shown here."]},
  landing: {kind:"casino", title:"Website or app", x:300, y:112, description:["The casino’s customer-facing storefront, where visitors discover what the operator offers and players access their accounts, games and services.", "It brings together the games lobby, promotions, registration and login, cashier, account settings and customer support. Behind the interface, it connects to the systems that manage player accounts, balances, payments, game sessions and eligibility checks.", "For a prospective player, it is the first direct experience of the operator. They can browse the available games, review offers and payment options, and decide whether to register. When they arrive through a tracked link, source information can be captured and associated with their later registration."]},
  signup: {kind:"process", title:"Registration", x:300, y:211, description:["The process through which a visitor creates an account with the casino. They provide the required information, set up their login credentials and accept the operator’s terms. The information collected can include their name, date of birth, contact details and address.", "The platform creates a player record with a unique account identifier. Where available, it also associates the registration with the campaign or affiliate that brought the visitor to the site.", "The account then moves through the operator’s onboarding and eligibility checks. Depending on the market and the results of those checks, the player may need to complete further verification before depositing, playing or withdrawing."]},
  reporting: {kind:"process", title:"Acquisition reporting", x:300, y:347, description:["The process of bringing together traffic, registration, first-deposit and marketing-cost data to understand how the operator acquires players.", "It shows how many visitors arrive, how many register, how many become first-time depositors, and where people leave the journey. Where attribution is available, the operator can compare these outcomes across affiliates, campaigns and channels, and calculate measures such as cost per registration and cost per first-time depositor.", "The acquisition team uses this information to assess performance, investigate changes and decide where to allocate its budget. Reporting also makes gaps in attribution visible, so visits and conversions with an unknown source remain part of the overall picture."]},
  deposit: {kind:"process", title:"First deposit", x:500, y:211, description:["The first successful payment a registered player makes into their casino account. The player chooses a payment method and an amount through the cashier. Once the payment reaches the required processing status, the operator credits their wallet.", "For acquisition reporting, this marks the player’s transition into a first-time depositor (FTD). Where attribution is available, the operator links that outcome to the campaign or affiliate that introduced them.", "A first deposit can also trigger a welcome offer or contribute towards an affiliate’s commission eligibility, subject to the relevant terms. The deposited funds become available for permitted play, subject to account restrictions and payment status."]},
  reconcile: {kind:"casino", title:"Finance", x:500, y:347, description:["The operator’s finance team records, checks and reconciles the costs of acquiring players, including affiliate commissions, advertising spend and supplier fees.", "For affiliates, Finance checks the activity that qualifies for payment against the partner agreement. Depending on the arrangement, commission may be based on qualifying customers, a share of attributed revenue, or a combination of both.", "Finance reconciles these amounts with partner statements, invoices and internal records, approves the commission due and arranges payment to the affiliate. Settlement may run through the affiliate platform and its payment integrations or through separate payment systems. Finance also feeds acquisition costs into financial reporting so the operator can assess profitability alongside player revenue and other operating costs."]}
};

const coreAcquisitionLinks = [
  {from:"landing", to:"signup", label:"Start sign-up", annotation:[312,160,"right"], d:"M300 144 V176"},
  {from:"signup", to:"deposit", label:"Registered player", annotation:[400,207,"gap"], d:"M362 211 H438"},
  {from:"signup", to:"reporting", label:"Registration event", annotation:[286,282,"left"], d:"M300 243 V312", data:true},
  {from:"deposit", to:"reporting", label:"Deposit confirmation", annotation:[427,266,"above"], d:"M500 243 V274 H327 V312", data:true},
];

const acquisitionSources = {
  affiliate: {
    label:"Affiliate", title:"From referral to first deposit",
    text:"A prospective player visits an affiliate and follows its tracked link to the casino website or app. Acquisition reporting connects registration and first deposit to the referral where possible. The affiliate management platform receives conversion data and supports attribution and commission calculations. Finance reviews and pays approved affiliate commission.",
    visit:{to:"affiliate", label:"Visits the affiliate"},
    links:[
      {from:"affiliate", to:"landing", label:"Tracked referral link", annotation:[200,108,"gap"], d:"M162 112 H238"},
      {from:"tracker", to:"affiliate", label:"Provides tracking links", showFor:["tracker"], annotation:[18,270,"right"], d:"M38 347 H12 V112 H38", data:true, supporting:true},
      {from:"signup", to:"tracker", label:"Registration data", annotation:[216,278,"above"], d:"M300 243 V280 H125 V315", data:true, supporting:true},
      {from:"deposit", to:"tracker", label:"First-deposit data", annotation:[414,294,"above"], d:"M500 243 V298 H85 V315", data:true, supporting:true},
      {from:"tracker", to:"reporting", label:"Attributed results", annotation:[200,343,"gap"], d:"M162 347 H238", data:true, supporting:true},
      {from:"tracker", to:"reconcile", label:"Commission statement", annotation:[300,389,"above"], d:"M100 379 V394 H500 V379", data:true, supporting:true},
      {from:"reporting", to:"reconcile", label:"Acquisition results", annotation:[400,343,"gap"], d:"M362 347 H438", data:true},
      {from:"reconcile", to:"affiliate", label:"Affiliate commission payment", annotation:[440,47,"above"], d:"M562 347 H588 V52 H100 V80", payment:true, supporting:true}

    ]
  },
  paid: {
    label:"Paid media", title:"From ad click to first deposit",
    text:"A prospective player follows an advertisement to the casino, registers and may make a first deposit. The operator’s analytics and attribution tools connect available campaign and event information, while acquisition reporting compares outcomes with advertising spend. Attribution depends on the integration and the information available.",
    visit:{to:"adPlatform", label:"Clicks a paid ad"},
    links:[
      {from:"adPlatform", to:"landing", label:"Ad link & campaign tags", annotation:[200,108,"gap"], d:"M162 112 H238"},
      {from:"adPlatform", to:"measurement", label:"Campaign spend & activity", annotation:[18,270,"right"], d:"M38 112 H12 V347 H38", data:true, supporting:true},
      {from:"landing", to:"measurement", label:"Visit & campaign data", annotation:[205,249,"above"], d:"M275 144 V160 H190 V255 H125 V315", data:true, supporting:true},
      {from:"signup", to:"measurement", label:"Registration data", annotation:[270,278,"above"], d:"M300 243 V280 H110 V315", data:true, supporting:true},
      {from:"deposit", to:"measurement", label:"First-deposit data", annotation:[414,294,"above"], d:"M500 243 V298 H85 V315", data:true, supporting:true},
      {from:"measurement", to:"reporting", label:"Attributed results & costs", annotation:[200,343,"gap"], d:"M162 347 H238", data:true},
      {from:"reporting", to:"reconcile", label:"Acquisition results", annotation:[400,343,"gap"], d:"M362 347 H438", data:true}

    ]
  },
  organic: {
    label:"Organic search", title:"From search result to first deposit",
    text:"A player arrives through an unpaid search result. Reporting can credit organic search when the source is visible and link it to signup and deposit outcomes where possible.",
    visit:{to:"searchEngine", label:"Searches online"},
    links:[{from:"searchEngine", to:"landing", label:"Unpaid search result", annotation:[200,108,"gap"], d:"M162 112 H238"}]
  },
  direct: {
    label:"Direct / unknown", title:"First deposit with no recorded source",
    text:"A player opens the site or app without a recorded source. They may have typed the address, used a bookmark, or followed a link that lost its tracking information. Registration and deposit still count in the overall funnel.",
    visit:{to:"landing", label:"Visit with no recorded source"},
    links:[]
  }
};

function routeLinks(source) {
  const route = acquisitionSources[source];
  const visitPath = route.visit.to === "landing" ? "M162 211 H196 V130 H238" : "M100 179 V145";
  const annotation = route.visit.to === "landing" ? [185,164,"left"] : [112,162,"right"];
  const visit = {from:"visitor", ...route.visit, d:visitPath, annotation};
  return [visit,...coreAcquisitionLinks,...route.links];
}

function acquisitionViewer(source, visibility, active) {
  if (!visibility.has(active)) active = null;
  const visibleLinks = routeLinks(source).map(link => source === "affiliate" && link.from === "landing" && link.to === "signup" ? {...link,label:"Sign-up & referral ID"} : link).filter(({from,to}) => visibility.has(from) && visibility.has(to));
  const related = new Set(visibleLinks.filter(({from,to}) => from === active || to === active).flatMap(({from,to}) => [from,to]));
  return `<section class="acquisition-view" aria-label="Acquisition paths diagram">
    <div class="acquisition-heading">
      <h2>Player acquisition paths</h2>
    </div>

    <div class="acquisition-map">
      <svg class="acquisition-lines" viewBox="0 ${mapTop} 600 ${mapHeight}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <marker id="acq-player-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#a26729"/></marker>
          <marker id="acq-data-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#397780"/></marker>
          <marker id="acq-payment-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#8c2851"/></marker>
        </defs>
        ${visibleLinks.map(link => {
          const kind = link.payment ? "payment" : link.data ? "data" : "player";
          const mute = active && ![link.from,link.to].includes(active);
          return `<path class="acquisition-edge ${kind}${mute ? " muted" : ""}${link.supporting ? " supporting" : ""}" data-from="${link.from}" data-to="${link.to}" data-route="${link.d}" d="${link.d}" marker-end="url(#acq-${kind}-arrow)"><title>${link.label}</title></path>`;
        }).join("")}
      </svg>
      ${Object.entries(acquisitionNodes).filter(([id]) => visibility.has(id)).map(([id,node]) =>
        `<button type="button" class="acquisition-node ${active && id !== active && !related.has(id) ? " muted" : ""}"
          data-kind="${node.kind}" style="--x:${node.x/6}%;--y:${100*(node.y-mapTop)/mapHeight}%" data-acquisition="${id}" aria-pressed="${id === active}">${node.title}</button>`
      ).join("")}
      <div class="acquisition-line-labels" aria-label="Selected connections">
        ${visibleLinks.filter(link => active && [link.from,link.to].includes(active)).map(link => {
          const [x,y,side] = link.annotation;
          return `<span class="acquisition-line-label ${side}${link.payment ? " payment" : link.data ? " data" : ""}"
            style="--x:${x/6}%;--y:${100*(y-mapTop)/mapHeight}%">${link.label}</span>`;
        }).join("")}
      </div>
    </div>
    <div class="acquisition-key">
      <ul class="acquisition-legend" aria-label="Diagram item types">
        ${Object.entries(acquisitionKinds).map(([kind,label]) => `<li data-kind="${kind}">${label}</li>`).join("")}
      </ul>
      <ul class="acquisition-legend" aria-label="Connections">
        <li class="player-key">Player and account path</li><li class="data-key">Attribution and reporting</li>${source === "affiliate" ? '<li class="payment-key">Affiliate commission</li>' : ""}
      </ul>
    </div>
  </section>`;
}

function acquisitionExplanation(source, visibility, active) {
  const route = acquisitionSources[source];
  if (!active) return `<h2>${route.title}</h2>
    <p>${route.text}</p>
    <div class="handoff"><h3>Explore the path</h3><p>Select an element to highlight its connections and explore what it does. Tracking, reporting and settlement relationships remain visible alongside the player journey.</p></div>`;
  const node = acquisitionNodes[active];
  let paragraphs = Array.isArray(node.description) ? [...node.description] : [node.description];
  if (active === "visitor") {
    const context = {
      affiliate:"They visit an affiliate’s review, comparison page, or other content and follow a link to the casino. That link can carry a referral identifier, allowing the operator to associate a later registration or deposit with the affiliate.",
      paid:"They encounter a paid search or social advertisement and follow its link to the casino. Campaign tags or click identifiers can help the operator associate a later registration or deposit with the advertisement.",
      organic:"They find the casino through an unpaid search result and follow the link to its website. Where source information is available, the operator can associate their visit and later activity with organic search.",
      direct:"They open the casino website or app without a recorded source. They may have typed the address, used a bookmark, or followed a link whose tracking information was lost."
    };
    paragraphs.push(context[source]);
  }
  if (source === "affiliate") {
    const details = {
      affiliate:"The platform provides tracking links to the affiliate as part of setting up the referral arrangement. This is separate from the player journey: a visitor encounters a link on the affiliate’s website or content, then follows it to the casino. A link may redirect through a tracking service before reaching the website. Finance’s return connection represents approved commission payments under the partner agreement, rather than an immediate payment for every visit or deposit.",
      landing:"The tracked referral link carries available affiliate or click identifiers. The casino captures these and associates them with the account at registration. For native apps, install and in-app attribution may require a mobile attribution integration; a web tracking link alone does not establish every app conversion.",
      signup:"Where attribution is available, registration associates the new account with its referral identifiers. The operator’s backend reports the registration and relevant identifiers to the affiliate management platform. The arrow represents this integration, rather than the registration screen itself sending data in every implementation.",
      deposit:"The operator reports the first-deposit event to the affiliate management platform where integrated. CPA qualification follows the partner agreement and can require more than a deposit. Revenue share additionally depends on later revenue and the agreed deductions.",
      reconcile:"The commission statement comes from the affiliate management platform and is checked against agreements and internal records. The payment arrow represents Finance’s approval and settlement responsibility; funds may be transferred through platform payment integrations or separate payment systems. Revenue-share amounts depend on subsequent revenue data, which is outside this first-deposit path."
    };
    if (details[active]) paragraphs.push(details[active]);
  }
  if (source === "paid") {
    const paidDescriptions = {"landing": ["The casino’s website or app is the destination a visitor reaches after following an advertisement. It presents the games, offers, account services and registration journey, and connects to the operator’s account, payment and gaming systems.", "Where available, the landing visit carries campaign tags or a click identifier. The operator’s measurement setup captures relevant source and visit information so later events can be associated with the campaign. For app journeys, an app store or mobile attribution integration may sit between the ad click and activity in the app.", "The visitor can browse or start registration. Source information may be lost or unavailable, so arriving from an ad does not guarantee that every later action can be attributed to it."], "signup": ["Registration creates a casino account for the visitor, with the required account information, credentials and acceptance of the operator’s terms. The platform assigns a unique player identifier and the account proceeds through the applicable onboarding checks.", "Where possible, available campaign or click information is associated with that account. The configured measurement integration reports a registration event to the operator’s analytics and attribution tools. This is an exchange of data; the player does not leave the casino to visit an analytics service.", "A registration is a conversion milestone, but it is not yet a first deposit or evidence of a profitable customer. Acquisition reporting compares registrations with visits and subsequent deposit outcomes to understand campaign performance."], "deposit": ["The first successful payment the registered player makes into their casino account. The cashier and payment systems process the transaction and the operator credits the player’s wallet at the required processing status. This establishes the first-time depositor milestone.", "The configured integration can send the first-deposit event to analytics and attribution, allowing marketing credit to be associated with the campaign where the required information is available. The diagram’s data arrow represents this reporting connection, not a transfer of the player’s money to an analytics tool.", "The acquisition team compares first-time depositors and advertising spend to assess cost per acquired depositor. Deposit value is not casino revenue or profit; assessing longer-term campaign value also requires subsequent player activity, revenue and costs."], "reporting": ["The process of combining campaign spend, visits, registrations and first deposits to understand how paid advertising acquires players. Analytics and attribution contribute marketing credit and available cost data; the operator’s account and payment records provide the underlying account and transaction outcomes.", "The team compares campaigns using measures such as visit-to-registration conversion, registration-to-first-deposit conversion, cost per registration and cost per first-time depositor. Revenue and profitability analysis additionally require later player activity and the relevant operating costs.", "The reports support budget decisions and investigations into changes in performance. Differences between ad-platform figures and operator figures need reconciliation: attribution rules, reporting periods, missing identifiers and data restrictions can affect which outcomes each system reports. Unknown or unattributed outcomes remain part of the overall funnel."], "reconcile": ["The operator’s finance team records and reconciles advertising expenditure against invoices, payment records and the relevant advertising accounts. It checks the costs recognised for each period and arranges settlement according to the supplier agreement.", "Acquisition reporting helps the business compare spend with registrations and first-time depositors. Campaign dashboards can use different reporting dates or cost definitions, so Finance reconciles the financial amounts rather than treating every dashboard total as the final accounting record.", "This expenditure buys advertising under the agreed pricing model; it is distinct from affiliate CPA or revenue-share commission. Assessing the commercial return requires player revenue and other costs as well as the acquisition spend."]};
    if (paidDescriptions[active]) paragraphs = paidDescriptions[active];
  }
  return `<h2>${node.title}</h2>${paragraphs.map(text => `<p>${text}</p>`).join("")}`;

}

function acquisitionVisibility(source) {
  return new Set(routeLinks(source).flatMap(({from,to}) => [from,to]));
}

// Recalculate only the terminal segments, preserving the routing lanes.
function spaceAcquisitionConnectors(map, nodeAttribute = "data-acquisition") {
  const rect = map.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const scaleX = rect.width / 600;
  const scaleY = rect.height / mapHeight;
  const gap = 8;

  function endpoint(id, position, direction, start) {
    const box = map.querySelector(`[${nodeAttribute}="${id}"]`).getBoundingClientRect();
    const outward = start ? 1 : -1;
    const horizontal = direction[0] !== 0;
    const positive = (horizontal ? direction[0] : direction[1]) * outward > 0;
    return horizontal
      ? [((positive ? box.right : box.left) - rect.left + (positive ? gap : -gap)) / scaleX, position[1]]
      : [position[0], ((positive ? box.bottom : box.top) - rect.top + (positive ? gap : -gap)) / scaleY + mapTop];
  }

  map.querySelectorAll(".acquisition-edge").forEach(path => {
    const tokens = path.dataset.route.match(/[MLHV]|-?\d+(?:\.\d+)?/g);
    const points = [];
    for (let i = 0; i < tokens.length;) {
      const command = tokens[i++];
      const last = points.at(-1);
      if (command === "M" || command === "L") points.push([Number(tokens[i++]),Number(tokens[i++])]);
      if (command === "H") points.push([Number(tokens[i++]),last[1]]);
      if (command === "V") points.push([last[0],Number(tokens[i++])]);
    }
    const first = points[0];
    const second = points[1];
    const last = points.at(-1);
    const before = points.at(-2);
    const end = endpoint(path.dataset.to,last,[last[0]-before[0],last[1]-before[1]],false);
    points[0] = endpoint(path.dataset.from,first,[second[0]-first[0],second[1]-first[1]],true);
    points[points.length-1] = end;
    path.setAttribute("d",points.map(([x,y],index) => `${index ? "L" : "M"}${x} ${y}`).join(" "));
  });
  placeConnectionLabels(map,nodeAttribute);
}

function connectionLabelPosition(width,height,preferred,obstacles,bounds){
 const gap=6;
 const clear=(x,y)=>x>=gap&&y>=gap&&x+width<=bounds.width-gap&&y+height<=bounds.height-gap&&!obstacles.some(b=>x<b.right+gap&&x+width>b.left-gap&&y<b.bottom+gap&&y+height>b.top-gap);
 if(clear(preferred.x,preferred.y))return {x:preferred.x,y:preferred.y,score:0};
 const xs=[gap,bounds.width-width-gap,preferred.x];
 const ys=[gap,bounds.height-height-gap,preferred.y];
 for(const b of obstacles){xs.push(b.left-width-gap,b.right+gap);ys.push(b.top-height-gap,b.bottom+gap);}
 let best=null;
 for(const x of xs)for(const y of ys){
  if(!clear(x,y))continue;
  const score=Math.hypot(x-preferred.x,y-preferred.y);
  if(!best||score<best.score)best={x,y,score};
 }
 return best;
}
function placeConnectionLabels(map,nodeAttribute){
 const frame=map.getBoundingClientRect();if(!frame.width||!frame.height)return;
 const local=r=>({left:r.left-frame.left,right:r.right-frame.left,top:r.top-frame.top,bottom:r.bottom-frame.top});
 const occupied=[...map.querySelectorAll(`[${nodeAttribute}]`)].map(n=>local(n.getBoundingClientRect()));
 let tray=map.nextElementSibling;
 if(!tray?.classList.contains('connection-label-tray')){
  tray=document.createElement('div');tray.className='connection-label-tray';tray.setAttribute('aria-label','Connection labels');map.insertAdjacentElement('afterend',tray);
 }
 tray.replaceChildren();tray.hidden=true;
 for(const label of map.querySelectorAll('.acquisition-line-label')){
  label.hidden=false;
  for(const prop of ['left','top','transform','width','max-width'])label.style.removeProperty(prop);
  const initial=local(label.getBoundingClientRect());
  const originalWidth=initial.right-initial.left;
  let best=null;
  const widths=[originalWidth,Math.min(150,frame.width*.24),Math.min(108,frame.width*.18),Math.min(78,frame.width*.13)];
  for(const width of [...new Set(widths)].filter(w=>w>=35)){
   label.style.width=width+'px';label.style.maxWidth=width+'px';
   const measured=label.getBoundingClientRect(),height=measured.height;
   // Keep the label centred on its original connection anchor as wrapping changes.
   const preferred={x:(initial.left+initial.right-width)/2,y:(initial.top+initial.bottom-height)/2};
   const candidate=connectionLabelPosition(width,height,preferred,occupied,frame);
   if(!candidate)continue;
   const score=candidate.score+Math.abs(width-originalWidth)*.12;
   if(!best||score<best.score)best={...candidate,width,height,score};
  }
  // At very narrow sizes, keep an unplaceable label outside the diagram rather than over a box.
  if(!best||best.score>Math.max(85,frame.width*.22)){
   label.hidden=true;
   const caption=document.createElement('span');caption.className='connection-caption '+(['data','payment','player'].find(k=>label.classList.contains(k))||'player');caption.textContent=label.textContent;tray.append(caption);tray.hidden=false;continue;
  }
  label.style.width=best.width+'px';label.style.maxWidth=best.width+'px';label.style.left=best.x+'px';label.style.top=best.y+'px';label.style.transform='none';
  occupied.push({left:best.x,top:best.y,right:best.x+best.width,bottom:best.y+best.height});
 }
}

// Fixed teaching layout; its reel probabilities are deliberately not inferred.
const slotLines = [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],[2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],[2,0,2,0,2],[0,2,1,2,0]];
const slotBoard = [['crown','gem','A'],['crown','gem','K'],['gem','wild','scatter'],['K','gem','ring'],['A','gem','crown']];
const slotIdleBoard = [['crown','gem','A'],['ring','K','gem'],['sapphire','wild','scatter'],['K','ring','Q'],['A','gem','crown']];
const slotPays = {gem:[10,25,100],crown:[15,50,150],sapphire:[8,20,60],ring:[5,12,40],A:[2,5,12],K:[2,4,10],Q:[1,3,8]};
const slotSymbolNames={gem:'Jade diamond',crown:'Crown',sapphire:'Sapphire',ring:'Gold ring',A:'Ace',K:'King',Q:'Queen',wild:'Wild',scatter:'Scatter'};
const slotMoney = n => Number(n.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2});
function slotLineResults() {
 return slotLines.map((rows,index)=>{
  const symbols=rows.map((row,reel)=>slotBoard[reel][row]);
  const symbol=symbols.find(s=>s!=='wild');let count=0;
  for(const s of symbols){if(s!==symbol&&s!=='wild')break;count++;}
  const multiplier=count>=3&&slotPays[symbol]?slotPays[symbol][count-3]:0;
  return {line:index+1,symbol,count,multiplier,payout:multiplier*.05};
 });
}
const slotWinners=slotLineResults().filter(r=>r.payout>0);
const slotRoundPayout=Number(slotWinners.reduce((sum,r)=>sum+r.payout,0).toFixed(2));
// Independent, fully specified distribution for explaining the maths, not a reel simulation.
const slotMathDistribution=[{p:.70,x:0},{p:.20,x:.5},{p:.08,x:2},{p:.01,x:10},{p:.009,x:50,bonus:true},{p:.001,x:150,bonus:true}];
function slotMathSummary(){
 const rtp=slotMathDistribution.reduce((a,o)=>a+o.p*o.x,0);
 return {rtp,edge:1-rtp,hit:slotMathDistribution.filter(o=>o.x>0).reduce((a,o)=>a+o.p,0),net:slotMathDistribution.filter(o=>o.x>1).reduce((a,o)=>a+o.p,0),bonus:.01,sd:Math.sqrt(slotMathDistribution.reduce((a,o)=>a+o.p*o.x**2,0)-rtp**2),max:150};
}
const slotMetricData={
 rtp:{"label": "Theoretical RTP", "value": "96%", "title": "RTP is a weighted average", "body": ["Theoretical return to player is the expected payout divided by the amount staked. It is based on the game’s rules and probabilities. At 96% RTP, players can expect payouts of 96 units for every 100 units wagered over the long run. It does not promise that a player will receive 96 units from a 100-unit deposit.", "In our separate distribution example, multiply each possible payout by its probability. Then add the results: 20% × 0.5 + 8% × 2 + 1% × 10 + 0.9% × 50 + 0.1% × 150 = 0.96 per unit staked. The visual reel walkthrough does not generate these probabilities."]},
 edge:{"label": "Theoretical house edge", "value": "4%", "title": "House Edge Relates to Turnover", "body": ["In this model, the theoretical house edge is 4%, calculated as 100% minus the RTP. If we look at a constant stake of 1 unit over 1,000 paid rounds, the turnover reaches 1,000 units, leading to an expected gross result of 40 units for the operator. However, the actual outcome can vary quite a bit.", "It’s important to note that turnover includes the repeated wagering of returned funds, meaning a deposit is not the same as turnover. Additionally, the house edge should not be seen as the operator’s profit margin, as we still need to consider supplier charges, bonuses, taxes, and other expenses."]},
 volatility:{"label": "Volatility · SD", "value": "6.74×", "title": "Volatility describes the spread", "body": ["Volatility concerns how widely payouts vary. Standard deviation is one numerical measure. Here, the payout per 1-unit round has a standard deviation of about 6.74 units. This comes from the full probability distribution, not from the reel animation.", "A few large outcomes account for much of this model’s return. Two games can have the same RTP and markedly different distributions. Labels such as low, medium and high reflect supplier ratings. They do not use one universal numerical scale. Hit rate alone does not determine volatility."]},
 hit:{"label": "Hit rate · any payout", "value": "30%", "title": "A Paying Round Can Still Result in a Loss", "body": ["Here, we define a hit as a paid round that offers any positive payout, even if it's less than the stake. In this distribution, 30% of rounds provide some payout, while 70% return nothing. Additionally, twenty percentage points are 0.5× payouts, which only return half of the stake.", "It's important to remember that this is a probability, not a fixed schedule. While 30% suggests that in ten rounds there should be three hits, this isn’t guaranteed. Definitions can vary between providers, especially when it comes to free spins, cascades, and complete bonus sequences. Therefore, reports should clearly state their denominator."]},
 net:{"label": "Net-winning rounds", "value": "10%", "title": "Understanding Payouts and Net Wins", "body": ["A net-winning round gives back more than what you staked. In this model, the outcomes of 2×, 10×, 50×, and 150× happen together with a 10% chance, which is lower than the 30% hit rate.", "A 0.5× payout counts as a hit, but it still means a net loss of 0.5 units on a 1-unit stake. A 1× payout means you break even. For multi-line slots, it's helpful to look at the total payout from all lines and features compared to the total stake for that round."]},
 average:{"label": "Average payout on a hit", "value": "3.2×", "title": "Average Size of a Paying Outcome", "body": ["When we look at the positive payouts, the average payout is 3.2 times the stake, calculated by 0.96 ÷ 0.30. However, this figure includes some rare large outcomes and does not reflect the typical result.", "The most common positive payout is actually just 0.5 times the stake. This means that while averages may seem generous, many of the paying rounds return less than the stake. It’s important to consider RTP, frequency, and payout size together for a clearer picture."]},
 bonus:{"label": "Feature frequency", "value": "1%", "title": "Understanding Feature Frequency", "body": ["In this toy distribution, the 50× and 150× outcomes are known as feature outcomes. Together, they have a probability of 1%, which means, on average, you can expect one trigger for every 100 paid rounds. Individual players may experience longer waits or see triggers happening close together.", "For a real slot, it's important to define the trigger rules, retriggers, feature payouts, and how free spins are accounted for. The model’s feature outcomes account for 60 percentage points of the 96% RTP, while the other outcomes make up 36. If a feature buy is available, we will need to conduct a separate cost and return analysis."]},
 maximum:{"label": "Maximum model payout", "value": "150×", "title": "Maximum Payout and What It Means", "body": ["The largest payout in this distribution is 150 times the round stake. This happens with a probability of just 0.1% in our simple model. Please remember, this probability is for illustration only and shouldn't be used for a commercial slot.", "A published maximum win represents the highest possible result based on specific conditions; it doesn’t guarantee what you can expect to win. Be sure to check if it relates to the total stake, line stake, or feature-buy price, and whether it applies to each spin, each feature, or the entire round. Also, keep in mind that a progressive jackpot requires a different consideration."]},
 actual:{"label": "Actual / observed RTP", "value": "Payouts ÷ stakes", "title": "Observed RTP", "body": ["The Actual RTP is calculated by dividing total payouts by total stakes over a specific period of play. This can vary significantly from the designed RTP, particularly with smaller samples or unpredictable outcomes. Our fixed winning walkthrough does not serve as a sample from the toy distribution.", "To monitor effectively, you need to record the sample size, game version, total stakes, payouts, and any relevant adjustments. When evaluating deviations, use the game’s variance and an appropriate statistical method. Remember, a short run does not indicate that the maths or random generator is faulty."]},
 stakes:{"label": "Round vs line stake", "value": "1 ÷ 20 = 0.05", "title": "Keep the Stake Denominator Consistent", "body": ["In the visual example, we use a total round stake of 1 unit, shared equally across 20 fixed lines, which means 0.05 units per line. The paytable then multiplies this line stake. So, a 100× line award pays 5 units, not 100 units.", "In this example, only the highest eligible match pays out on each line, and different winning lines are added together. If a maximum or bonus multiplier is displayed, it may use the total stake instead. These are different denominators, so it’s important to check the rules before making any comparisons."]}
};
let slotSvgSequence=0;
function slotSymbol(type,small=false){
 const id='slot-g-'+(++slotSvgSequence);
 const base={gem:'<path d="M32 5 55 23 32 59 9 23Z" fill="url(#ID-j)" stroke="#79d5bc"/><path d="m9 23 23 6 23-6M32 5v24m-13-14 13 44 13-44" fill="none" stroke="#d8fff0" stroke-opacity=".65"/>',sapphire:'<path d="m18 10 28 0 12 22-26 25L6 32Z" fill="url(#ID-b)" stroke="#adccff"/><path d="m18 10 14 22 14-22M6 32h52M32 32v25" fill="none" stroke="#dfecff" opacity=".6"/>',crown:'<path d="m10 20 12 11 10-18 10 18 12-11-6 30H16Z" fill="url(#ID-a)" stroke="#f2d79c"/><path d="M17 44h30M22 31l3 13m17-13-3 13" stroke="#805b2f" fill="none"/>',ring:'<circle cx="32" cy="32" r="19" fill="none" stroke="url(#ID-a)" stroke-width="9"/><circle cx="32" cy="32" r="24" fill="none" stroke="#fff3cb"/>',wild:'<rect x="5" y="12" width="54" height="40" rx="8" fill="url(#ID-a)" stroke="#fff2c6"/><text x="32" y="37" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#473b24">WILD</text>',scatter:'<path d="m32 5 8 16 18 3-13 13 3 19-16-9-16 9 3-19L6 24l18-3Z" fill="url(#ID-r)" stroke="#f5c8d9"/><text x="32" y="36" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#fff">BONUS</text>'};
 const shape=base[type]??`<text x="32" y="49" text-anchor="middle" font-family="Georgia,serif" font-size="48" font-weight="700" fill="url(#ID-${type==='A'?'a':type==='K'?'b':'r'})" stroke="#ffffff38" stroke-width=".5">${type}</text>`;
 return `<svg class="slot-symbol${small?' small':''}" viewBox="0 0 64 64" aria-hidden="true"><defs>${Object.entries({j:['#c5ffe5','#2d8e76','#073e3c'],a:['#fff0bc','#c6994e','#71532b'],b:['#d4e9ff','#6e9bc2','#314d81'],r:['#f8d9e1','#b96585','#71324f']}).map(([key,c])=>`<linearGradient id="${id}-${key}" x2="1" y2="1"><stop stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`).join('')}</defs>${shape.replaceAll('ID-',id+'-')}</svg>`;
}
function slotCatalogueEntry(){return `<button type="button" class="catalogue-example" data-game-sample="slots"><span class="sample-icon">${slotSymbol('gem',true)}</span><span><strong>Slots</strong></span></button>`;}
function slotSpinStrip(col) {
 const symbols=Object.keys(slotSymbolNames);
 const down=col%2===0;
 const filler=Array.from({length:21},(_,i)=>symbols[(i*5+col*2)%symbols.length]);
 const strip=down?[...slotBoard[col],...filler,...slotIdleBoard[col]]:[...slotIdleBoard[col],...filler,...slotBoard[col]];
 return `<div class="slot-spin-track" style="--spin-from:${down?'-88.8888889%':'0%'};--spin-to:${down?'0%':'-88.8888889%'}" ${col===4?'data-slot-spin-end="true"':''} aria-hidden="true">${strip.map(symbol=>`<div class="modern-symbol">${slotSymbol(symbol)}</div>`).join('')}</div>`;
}
function slotMachine(step,tab,line,spinning=false){
 const reveal=step>=2||tab==='lines',board=reveal?slotBoard:slotIdleBoard;
 const selected=slotLines[line];
 return `<div class="modern-slot ${reveal?'revealed':''}${spinning?' spinning':''}" aria-busy="${spinning}"><div class="modern-slot-name"><div><span>Jade</span><strong>Prism</strong></div><small>5 reels · 20 fixed paylines</small></div><div class="modern-reels" role="img" aria-label="Five reels with three symbols each; ${spinning?'reels spinning':reveal?'the fixed teaching result':'a preview symbol layout'}">${board.map((reel,col)=>`<div class="modern-reel" style="--reel:${col}">${reel.map((symbol,row)=>`<div class="modern-symbol ${reveal&&selected[col]===row?'on-line':''}">${slotSymbol(symbol)}</div>`).join('')}${spinning?slotSpinStrip(col):''}</div>`).join('')}<svg class="modern-paylines" viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true">${tab==='lines'?slotLines.map((rows,i)=>`<polyline points="${rows.map((r,c)=>`${50+c*100},${50+r*100}`).join(' ')}" class="${i===line?'chosen':'ghost'}"/>`).join(''):reveal?`<polyline class="chosen" points="${selected.map((r,c)=>`${50+c*100},${50+r*100}`).join(' ')}"/>`:''}</svg></div><div class="modern-slot-footer"><span>Total bet <b>1 unit</b></span><span>Bet per line <b>0.05 units</b></span><span>Paylines <b>20</b></span></div></div>`;
}
function slotExampleViewer(step=0,tab='round',line=0,metric='rtp',spinning=false){
 spinning=spinning&&step===2&&tab==='round';
 const balance=step===0?100:step<3?99:99+slotRoundPayout;
 const captions=[['A modern multi-line slot','Five reels, three rows and 20 fixed paylines. This is one format; ways-to-win and cluster slots use different rules.'],['01 · Accept the total stake','The wallet debits 1 unit. That funds all 20 lines at 0.05 units per line. The balance becomes 99.'],['02 · Evaluate every line',`${slotWinners.length} lines pay in this fixed result. Each line award uses its line stake; the awards total ${slotMoney(slotRoundPayout)} units.`],['03 · Credit the total payout',`100 − 1 + ${slotMoney(slotRoundPayout)} = ${slotMoney(balance)} units. The total payout includes all returned value; do not add the stake again.`]][step];
 const top=`<div class="sample-heading"><button type="button" class="sample-back" data-sample-close>← Back to games lobby</button><button type="button" class="sample-close" data-sample-close aria-label="Close slot example">×</button></div><div class="sample-title"><h2>Slots</h2></div><div class="slot-view-tabs" role="group" aria-label="Slot learning views">${Object.entries({round:'Round walkthrough',lines:'Paylines & symbols',metrics:'Slot metrics'}).map(([id,title])=>`<button type="button" data-slot-tab="${id}" aria-pressed="${id===tab}">${title}</button>`).join('')}</div>`;
 let body='';
 if(tab==='metrics'){
 body=`<div class="slot-metrics-intro"><h3>Illustrative Math Lab</h3></div><div class="slot-metric-grid">${Object.entries(slotMetricData).map(([id,m])=>`<button type="button" data-slot-metric="${id}" aria-pressed="${id===metric}"><span>${m.label}</span><strong>${m.value}</strong></button>`).join('')}</div><details class="slot-distribution"><summary>See the model’s complete payout distribution</summary><table><thead><tr><th>Payout / stake</th><th>Probability</th><th>RTP contribution</th></tr></thead><tbody>${slotMathDistribution.map(o=>`<tr><td>${o.x}×${o.bonus?' · feature':''}</td><td>${slotMoney(o.p*100)}%</td><td>${slotMoney(o.p*o.x*100)} pp</td></tr>`).join('')}</tbody><tfoot><tr><th>Total</th><td>100%</td><td>96%</td></tr></tfoot></table><p>pp = percentage points. A feature outcome represents its complete payout sequence for the initial paid round.</p></details>`;
 }else{
 body=slotMachine(step,tab,line,spinning);
 if(tab==='lines'){
 const result=slotLineResults()[line];
 body+=`<div class="slot-line-inspector"><div><strong>Line ${line+1}</strong><span>${result.payout?`${result.count} ${slotSymbolNames[result.symbol].toLowerCase()} symbols, counting wilds · ${result.multiplier}× line stake = ${slotMoney(result.payout)} units`:'No qualifying left-to-right match on this line'}</span></div><div class="slot-line-picker" role="group" aria-label="Choose a payline">${slotLines.map((_,i)=>`<button type="button" data-slot-line="${i}" aria-pressed="${i===line}">${i+1}</button>`).join('')}</div></div><details class="slot-symbol-key" open><summary>Symbols & example paytable</summary><div>${Object.entries(slotSymbolNames).map(([id,title])=>`<span>${slotSymbol(id,true)}<b>${title}</b></span>`).join('')}</div><table><thead><tr><th>Symbol</th><th>3 in a row</th><th>4</th><th>5</th></tr></thead><tbody>${Object.entries(slotPays).map(([id,p])=>`<tr><td>${slotSymbolNames[id]}</td>${p.map(v=>`<td>${v}×</td>`).join('')}</tr>`).join('')}</tbody></table><p>All awards multiply the 0.05-unit line stake. Wild substitutes for regular symbols. Scatter is a feature symbol; no scatter feature triggers in this chosen round.</p></details>`;
 }else{
 body+=`<div class="slot-figures"><div><span>Wallet balance</span><strong>${slotMoney(balance)}<small> units</small></strong></div><div><span>Stake debited</span><strong>${step?'−1':'—'}</strong></div><div><span>Payout credited</span><strong>${step===3?'+'+slotMoney(slotRoundPayout):'—'}</strong></div></div>${step>=2&&!spinning?`<div class="slot-win-lines" role="group" aria-label="Winning paylines">${slotWinners.map(r=>`<button type="button" data-slot-line="${r.line-1}" aria-pressed="${line===r.line-1}">Line ${r.line} <b>${slotMoney(r.payout)}</b></button>`).join('')}</div>`:''}<div class="slot-caption" aria-live="polite"><strong>${captions[0]}</strong><p>${spinning?'The reels are spinning. Winning paylines appear once all five reels have stopped.':captions[1]}</p></div><div class="slot-controls"><div class="slot-progress">${[0,1,2,3].map(i=>`<span class="${i===step?'current':i<step?'done':''}"></span>`).join('')}</div><div>${step?'<button type="button" class="slot-secondary" data-slot-previous>Back</button>':''}<button type="button" class="slot-primary" data-slot-next ${spinning?'disabled':''}>${step===0?'Show a round →':step===3?'Replay example':'Next step →'}</button></div></div>`;
 }
 }
 return `<section class="slot-example modern-example" aria-label="Slots teaching example">${top}${body}<p class="slot-example-note">Educational models · Fixed reel result · Illustrative units</p></section>`;
}
function slotExampleExplanation(step=0,tab='round',line=0,metric='rtp',spinning=false){

 if(tab==='metrics'){
 const m=slotMetricData[metric]??slotMetricData.rtp;
 return `<h2>${m.title}</h2>${m.body.map(p=>`<p>${p}</p>`).join('')}<div class="handoff"><h3>Looking at the Numbers Together</h3><p>RTP shows the average return; volatility indicates the range of outcomes; and hit rate tells you how often a payout happens. Each of these factors contributes to the player experience, but none of them alone tells the full story.</p></div><details class="slot-source-notes"><summary>Definitions & sources</summary><p>The payout distribution and derived numbers are original teaching examples. Definitions follow the <a href="https://www.gamblingcommission.gov.uk/authorities/codes-of-practice/guide/page/key-terms-relating-to-live-return-to-player-performance-monitoring-of-games" target="_blank" rel="noopener">Gambling Commission’s RTP monitoring guidance</a>. Hit and feature frequencies are explicitly defined for this model.</p></details>`;
 }
 if(tab==='lines')return `<h2>More Lines, One Total Stake</h2><p>Each payline picks one position on each of the five reels. You can choose straight or angled lines. Select a line to see its exact route through the result. The other 19 lines remain faintly visible.</p><p>In this example, you earn rewards by matching symbols on the leftmost reel. The symbols must match across at least three consecutive reels. Wild symbols can stand in for regular ones. For each line, we count only the highest eligible award. Then we add the awards from all the lines together.</p><p>The total stake of 1 unit is divided across 20 fixed lines. The paytable then multiplies the 0.05-unit line stake. So, a 100× line award gives you 5 units, not 100 units.</p><div class="handoff"><h3>Other Modern Formats</h3><p>Ways-to-win games count matching symbol combinations across the reels. Cluster games reward groups of adjacent symbols. Cascades can replace winning symbols and keep the sequence going. Wilds, scatters, multipliers, and free spins come with specific rules for each game. Remember, having more lines does not automatically mean a better RTP.</p></div>`;
 const copy=[
 ["Inside a Modern Slot", "Each spin costs one unit. The five vertical columns are the reels. When they stop, each reel displays three symbols, forming a grid with 15 visible positions. The animation shows the result. In this guide, we will use the same example for clarity.", "A payline is a path through the grid, taking one position from each reel. It can run straight across or bend between rows. This game checks 20 fixed paylines with every spin. In our example, a line pays out when at least three matching symbols appear consecutively from the leftmost reel. The paytable outlines the rewards.", "The total bet is 1 unit, spread across all 20 lines at 0.05 units per line. Multiple lines can win in one spin, and their awards are combined into a single payout. Remember, a payout must exceed the total 1-unit bet for the player to finish that round with a profit.", "The symbols have different roles. Gems, crowns, rings, and card ranks have various values on the paytable. A wild symbol can substitute for a regular symbol to complete a match. Scatter symbols often trigger special features according to the game’s rules, but no scatter features are activated in this example.", "Watch the round as the stake is deducted, the reels stop, the winning lines are evaluated, and the payout is credited. The \"Paylines & Symbols\" section lets you explore the paths and paytable; \"Slot Metrics\" provides insights into longer-run statistics. Other modern slots may use ways-to-win or clusters instead of fixed paylines."],
 ["The Whole Round Costs 1 Unit", "The operator accepts a total stake of 1 unit and records a single round debit. Each of the 20 fixed lines is funded equally at 0.05 units. As a result, the wallet decreases from 100 to 99 units.", "It's important to note that line stakes and total stakes use different denominators. In this visual example, the paytable awards are based on the line stake, while most game-level metrics compare total round payouts with the total paid stake."],
 ["Several Lines Can Pay Together", "In this chosen result, 3 of the 20 lines qualify, leading to a combined payout of 10.75 units. You can click on a winning-line label to see the line's path. The centre line shows five diamonds, including the Wild, giving a total of 100 × 0.05 = 5 units.", "To win, a line must show matching symbols in a row, starting on the leftmost reel. Wild symbols can substitute where allowed. The system calculates awards for each line and then adds them together. This selected win does not show a hit rate or RTP; those details need a probability model or a clearly defined sample."],
 ["Payout is not the same as profit", "The wallet credits 10.75 units once, leaving a total of 109.75 units. After the 1-unit stake, the player's net result is +9.75 units. Please note that the stake is not credited again.", "In this single round, the operator’s stakes minus payouts total -9.75 units. This figure does not include other costs. Slot metrics help to clarify how a designed return can vary from the results of a single round or a short session."]
 ][step];
 return `<h2>${copy[0]}</h2>${step===2?`<h3>How the Spin Works</h3><p>The five reels stop one by one to show the fixed result. Once they stop, take a moment to look at the winning paylines and see how their awards combine.</p><p>The animation simply shows the result; it does not affect the game’s probabilities or determine its RTP.</p>`:''}${copy.slice(1).map(paragraph=>`<p>${paragraph}</p>`).join('')}`;
}

// European single-zero practice table. No deposits, prizes or real-money play.
const rouletteWheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const rouletteReds=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const rMoney=n=>Number(n.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2});
const rColour=n=>n===0?'green':rouletteReds.has(n)?'red':'black';
const rouletteBets={};
function rRegister(id,label,numbers,odds){rouletteBets[id]={id,label,numbers,odds};}
for(let n=0;n<=36;n++)rRegister('n'+n,'Straight up · '+n,[n],35);
for(let n=1;n<=36;n++){
 if(n<=33)rRegister('h'+n,`Split · ${n}/${n+3}`,[n,n+3],17);
 if(n%3)rRegister('v'+n,`Split · ${n}/${n+1}`,[n,n+1],17);
 if(n<=32&&n%3)rRegister('c'+n,`Corner · ${n}/${n+1}/${n+3}/${n+4}`,[n,n+1,n+3,n+4],8);
}
for(let c=0;c<12;c++){
 const a=3*c+1;rRegister('street'+c,`Street · ${a}–${a+2}`,[a,a+1,a+2],11);
 if(c<11)rRegister('six'+c,`Six line · ${a}–${a+5}`,Array.from({length:6},(_,i)=>a+i),5);
}
for(let n=1;n<=3;n++)rRegister('z'+n,`Split · 0/${n}`,[0,n],17);
rRegister('trio1','Trio · 0/1/2',[0,1,2],11);rRegister('trio2','Trio · 0/2/3',[0,2,3],11);rRegister('first4','First four · 0/1/2/3',[0,1,2,3],8);
for(let c=0;c<3;c++){
 rRegister('col'+c,`Column ${c+1}`,Array.from({length:12},(_,i)=>c+1+i*3),2);
 rRegister('dozen'+c,`${['1st','2nd','3rd'][c]} dozen`,Array.from({length:12},(_,i)=>c*12+i+1),2);
}
for(const [id,label,predicate] of [['red','Red',n=>rouletteReds.has(n)],['black','Black',n=>!rouletteReds.has(n)],['even','Even',n=>n%2===0],['odd','Odd',n=>n%2===1],['low','1–18',n=>n<=18],['high','19–36',n=>n>=19]])rRegister(id,label,Array.from({length:36},(_,i)=>i+1).filter(predicate),1);
function rouletteState(){return {balance:100,chip:1,bets:{},undo:[],previous:{},history:[],phase:'betting',last:null,selected:null,message:'Select a chip, then place your bets.',guided:false,wheelAngle:0,ballAngle:0};}
const rTotal=bets=>Object.values(bets).reduce((a,b)=>a+b,0);
function rouletteSettle(bets,number){
 if(!Number.isInteger(number)||number<0||number>36)throw Error('Invalid roulette number');
 const wins=Object.entries(bets).filter(([id])=>rouletteBets[id].numbers.includes(number)).map(([id,stake])=>({...rouletteBets[id],stake,returned:stake*(rouletteBets[id].odds+1)}));
 const stake=rTotal(bets),returned=wins.reduce((sum,b)=>sum+b.returned,0);return {number,stake,returned,net:returned-stake,wins};
}
function rouletteRandom(){let value;const limit=0x100000000-0x100000000%37;do{value=crypto.getRandomValues(new Uint32Array(1))[0];}while(value>=limit);return value%37;}
function rouletteAction(s,action,value){
 if(s.phase==='spinning')return false;
 const total=rTotal(s.bets);s.message='';
 if(action==='chip'){s.chip=Number(value);return true;}
 if(action==='bet'){
  if(!rouletteBets[value])return false;s.selected=value;
  if(total+s.chip>s.balance){s.message='Not enough available practice credits.';return true;}
  if(total+s.chip>100){s.message='Table maximum: 100 credits per round.';return true;}
  s.undo.push({...s.bets});s.bets[value]=(s.bets[value]||0)+s.chip;s.phase='betting';s.guided=false;
 }else if(action==='undo'){if(s.undo.length)s.bets=s.undo.pop();s.guided=false;s.phase='betting';}
 else if(action==='clear'){s.undo.push({...s.bets});s.bets={};s.guided=false;s.phase='betting';}
 else if(action==='double'||action==='repeat'){
  const target=action==='double'?Object.fromEntries(Object.entries(s.bets).map(([k,v])=>[k,v*2])):{...s.previous};
  if(rTotal(target)>Math.min(s.balance,100)){s.message='That bet exceeds your balance or the 100-credit table maximum.';return true;}
  s.undo.push({...s.bets});s.bets=target;s.guided=false;s.phase='betting';
 }else if(action==='guide'){
  if(s.balance<3){s.message='The guided round needs 3 practice credits.';return true;}
  s.undo.push({...s.bets});s.bets={n17:1,black:2};s.guided=true;s.selected=null;s.phase='betting';
  return rouletteAction(s,'spin');
 }else if(action==='spin'){
  if(total<.5||total>s.balance||total>100){s.message='Place at least 0.5 credits before spinning.';return true;}
  s.result=s.guided?17:rouletteRandom();s.previous={...s.bets};s.balance-=total;s.phase='spinning';
  s.wheelFrom=s.wheelAngle;s.wheelAngle=(Math.floor(s.wheelAngle/360)+5)*360-rouletteWheel.indexOf(s.result)*360/37;
  s.ballFrom=s.ballAngle;s.ballAngle-=2160;s.message='No more bets';
 }else return false;
 return true;
}
function rouletteFinish(s){if(s.phase!=='spinning')return false;s.last=rouletteSettle(s.bets,s.result);s.balance+=s.last.returned;s.history.unshift(s.result);s.history=s.history.slice(0,12);s.bets={};s.undo=[];s.phase='settled';s.message=`${s.result} ${rColour(s.result)} · ${s.last.returned?'Return '+rMoney(s.last.returned):'No winning bets'}`;return true;}
function rPoint(r,a){const rad=a*Math.PI/180;return [200+r*Math.sin(rad),200-r*Math.cos(rad)];}
function rWheelSVG(){
 const step=360/37;const sectors=rouletteWheel.map((n,i)=>{const a=i*step-step/2,b=a+step,p=rPoint(174,a),q=rPoint(174,b),u=rPoint(103,b),v=rPoint(103,a);return `<path d="M${p} A174 174 0 0 1 ${q} L${u} A103 103 0 0 0 ${v}Z" fill="${n===0?'#1e7756':rouletteReds.has(n)?'#a73439':'#172524'}" stroke="#d2b877" stroke-width=".65"/><text transform="translate(${rPoint(157,i*step)}) rotate(${i*step})" text-anchor="middle" dominant-baseline="middle" fill="#fff7e5" font-family="Poppins,sans-serif" font-weight="600" font-size="11">${n}</text><path d="M${rPoint(140,a)}L${rPoint(103,a)}" stroke="#f6dba0" stroke-width="1.7"/>`;}).join('');
 return `<svg viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="r-wood"><stop stop-color="#86583b"/><stop offset=".7" stop-color="#432b20"/><stop offset="1" stop-color="#241d17"/></radialGradient><radialGradient id="r-metal"><stop stop-color="#fff2cf"/><stop offset=".4" stop-color="#c6a76b"/><stop offset=".75" stop-color="#735a32"/><stop offset="1" stop-color="#e2c591"/></radialGradient></defs><circle cx="200" cy="200" r="197" fill="url(#r-wood)" stroke="#b79559" stroke-width="3"/><circle cx="200" cy="200" r="184" fill="none" stroke="#c4a574" stroke-width="2"/>${sectors}<circle cx="200" cy="200" r="101" fill="url(#r-metal)"/><circle cx="200" cy="200" r="88" fill="url(#r-wood)" stroke="#c1a16b"/><circle cx="200" cy="200" r="30" fill="url(#r-metal)"/><path d="M158 200h84M200 158v84" stroke="url(#r-metal)" stroke-width="8" stroke-linecap="round"/><circle cx="200" cy="200" r="12" fill="#ead6ac"/></svg>`;
}
function rChip(amount){return amount?`<i class="r-placed-chip">${rMoney(amount)}</i>`:'';}
function rBetButton(s,id,label,classes='',style=''){
 const b=rouletteBets[id];const won=s.phase==='settled'&&s.last?.wins.some(w=>w.id===id);
 return `<button type="button" class="r-bet ${classes}${won?' r-won':''}" data-roulette="bet" data-rvalue="${id}" style="${style}" aria-label="${b.label}, pays ${b.odds} to 1${s.bets[id]?', '+rMoney(s.bets[id])+' credits placed':''}" title="${b.label} · ${b.odds}:1" ${s.phase==='spinning'?'disabled':''}>${label}${rChip(s.bets[id])}</button>`;
}
function rTable(s){
 let spots='';for(let n=1;n<=36;n++){
 const col=Math.floor((n-1)/3),row=2-(n-1)%3;
 spots+=rBetButton(s,'n'+n,n,'r-number '+rColour(n),`grid-column:${col+1};grid-row:${row+1}`);
 if(n<=33)spots+=rBetButton(s,'h'+n,'','r-spot',`left:${(col+1)/12*100}%;top:${(row+.5)/3*100}%`);
 if(n%3)spots+=rBetButton(s,'v'+n,'','r-spot',`left:${(col+.5)/12*100}%;top:${(3-n%3)/3*100}%`);
 if(n<=32&&n%3)spots+=rBetButton(s,'c'+n,'','r-spot r-corner',`left:${(col+1)/12*100}%;top:${(3-n%3)/3*100}%`);
 }
 for(let c=0;c<12;c++){
 spots+=rBetButton(s,'street'+c,'','r-spot',`left:${(c+.5)/12*100}%;top:100%`);
 if(c<11)spots+=rBetButton(s,'six'+c,'','r-spot r-corner',`left:${(c+1)/12*100}%;top:100%`);
 }
 for(let n=1;n<=3;n++)spots+=rBetButton(s,'z'+n,'','r-spot',`left:0%;top:${(3-n+.5)/3*100}%`);
 spots+=rBetButton(s,'trio1','','r-spot r-corner','left:0;top:66.6667%')+rBetButton(s,'trio2','','r-spot r-corner','left:0;top:33.3333%')+rBetButton(s,'first4','','r-spot r-corner','left:0;top:100%');
 return `<div class="r-table-scroll"><div class="r-table"><div class="r-table-core">${rBetButton(s,'n0','0','r-zero')}<div class="r-number-field">${spots}</div><div class="r-columns">${[2,1,0].map(c=>rBetButton(s,'col'+c,'2:1')).join('')}</div></div><div class="r-outside"><div class="r-dozens">${[0,1,2].map(c=>rBetButton(s,'dozen'+c,['1st 12','2nd 12','3rd 12'][c])).join('')}</div><div class="r-evenmoney">${[['low','1–18'],['even','EVEN'],['red','◆'],['black','◆'],['odd','ODD'],['high','19–36']].map(([id,title])=>rBetButton(s,id,title,id==='red'?'r-red-mark':id==='black'?'r-black-mark':'')).join('')}</div></div></div></div>`;
}
function rouletteCatalogueEntry(){return `<button type="button" class="catalogue-example" data-game-sample="roulette"><span class="r-catalogue-icon" aria-hidden="true">◉</span><span><strong>Roulette</strong></span></button>`;}
function rouletteViewer(s){
 const total=rTotal(s.bets),busy=s.phase==='spinning';
 return `<section class="slot-example roulette-example" aria-label="European roulette practice example"><div class="sample-heading"><button type="button" class="sample-back" data-sample-close>← Back to games lobby</button><button type="button" class="sample-close" data-sample-close aria-label="Close roulette example">×</button></div><div class="sample-title"><h2>Roulette</h2></div><div class="r-game${busy?' r-spinning':''}" aria-busy="${busy}"><div class="r-game-heading"><strong>European Roulette</strong><span>Single zero · Practice credits</span></div><div class="r-wheel-stage"><div class="r-wheel" style="--r-from:${s.wheelFrom||0}deg;--r-to:${s.wheelAngle}deg;transform:rotate(${s.wheelAngle}deg)">${rWheelSVG()}</div><div class="r-ball-orbit" style="--r-from:${s.ballFrom||0}deg;--r-to:${s.ballAngle}deg;transform:rotate(${s.ballAngle}deg)"><i class="r-ball"></i></div>${s.phase==='settled'?`<div class="r-result ${rColour(s.last.number)}">${s.last.number}<small>${rColour(s.last.number)}</small></div>`:''}</div><div class="r-status" role="status">${s.message||'Place your bets'}</div>${rTable(s)}<div class="r-chip-picker" role="group" aria-label="Chip value">${[.5,1,2,5,10].map(n=>`<button type="button" class="r-chip" data-roulette="chip" data-rvalue="${n}" aria-label="${n} credit chip" aria-pressed="${s.chip===n}" ${busy?'disabled':''}>${n}</button>`).join('')}</div><div class="r-toolbar">${[['undo','Undo'],['clear','Clear'],['double','2×'],['repeat','Repeat bet']].map(([id,title])=>`<button type="button" data-roulette="${id}" ${busy?'disabled':''}>${title}</button>`).join('')}<button type="button" class="r-spin-button" data-roulette="spin" ${busy||total<.5?'disabled':''}>${busy?'Spinning…':'SPIN'}</button></div><div class="r-bank"><div><span>Balance</span><strong>${rMoney(s.balance)}</strong></div><div><span>Total bet</span><strong>${rMoney(total)}</strong></div><div><span>Last return</span><strong>${s.last?rMoney(s.last.returned):'—'}</strong></div></div><div class="r-history" aria-label="Recent results">${s.history.length?s.history.map(n=>`<span class="${rColour(n)}">${n}</span>`).join(''):'No completed rounds'}</div></div><button type="button" class="r-guide-button" data-roulette="guide" ${busy?'disabled':''}>Load guided round · 17 & black</button><p class="slot-example-note">European single zero · 0.5–100 credits per round · No real money</p></section>`;
}
function rouletteExplanation(s){
 if(s.guided&&s.phase==='spinning')return '';
 const selected=rouletteBets[s.selected];
 if(s.phase==='settled')return `<h2>${s.last.number} · ${rColour(s.last.number)[0].toUpperCase()+rColour(s.last.number).slice(1)}</h2><p>You placed a stake of ${rMoney(s.last.stake)} credits on this round. Winning bets return ${rMoney(s.last.returned)} credits, which includes your original stakes. ${s.last.net>0?`This means you gain a total of +${rMoney(s.last.net)} credits.`:s.last.net<0?`This means you lose a total of ${rMoney(-s.last.net)} credits.`:`This means you break even.`}</p>${s.last.wins.length?`<ul>${s.last.wins.map(b=>`<li>${b.label}: ${rMoney(b.stake)} × ${b.odds+1} = ${rMoney(b.returned)} returned (${b.odds}:1 profit plus stake).</li>`).join('')}</ul>`:'<p>None of the placed bets covered the winning number.</p>'}<p>Your balance changes once for the accepted stake and again for any returns. If you want to repeat your bet, it will restore the previous layout for another round; however, it won't automatically place a new paid spin.</p>${rSpinExplanation(s)}${rRules()}`;
 if(!selected&&s.phase==='betting')return `<h2>Inside European Roulette</h2><p>The wheel has 37 pockets: numbers 1–36 in red or black, plus one green zero. You can place your bets on where you think the ball will land. Each round has one result that determines every bet made.</p><p>Select a chip and place it on a number, between two numbers, or at an intersection to cover a small group. Outside bets allow you to cover larger groups, like red, black, or a dozen. Betting on more numbers increases your chances of winning, but it also lowers the payout.</p><p>When you’re ready, press Spin to lock in your bets and debit your stake. A 1-credit win on a straight-up bet returns 36 credits, while a 1-credit win on red or black returns 2 credits, including your original stake. Unfortunately, losing bets do not return anything. If the ball lands on zero, all standard outside bets lose, which gives the house its edge.</p>${rRules()}`;
 return `<h2>${s.phase==='spinning'?'No more bets':selected?selected.label:'Inside European roulette'}</h2>${selected?`<p>This position covers ${selected.numbers.join(', ')}. A winning stake pays ${selected.odds}:1 in profit, plus the original stake back: ${selected.odds+1} credits returned per credit placed.</p>`:'<p>Select a chip value and place chips directly on the table. Click again to add to a position. Numbers, dividing lines and intersections represent different bets; the outside areas cover larger groups.</p>'}<p>Spin locks the bets and debits the total stake. The wheel and ball move in opposite directions, then the ball settles into one of 37 pockets. All bets are settled against that one winning number.</p><p>${s.guided?'In this round, the ball deliberately lands on black 17. A stake of 1 credit on 17 returns 36 credits, while 2 credits on black return 4 credits. So, with a total stake of 3 credits, you receive 40 credits back, resulting in a net gain of 37 credits.':'Practice results are selected uniformly using the browser’s cryptographic random generator. The animation displays the selected result; it is not a physical simulation or a certified casino game.'}</p>${rRules()}`;
}
function rRules(){return `<details class="slot-source-notes"><summary>Rules, payouts & house edge</summary><p>Single-zero European roulette. Zero loses all dozen, column and even-money outside bets. No la partage, en prison or multiplier rules.</p><table class="r-paytable"><thead><tr><th>Bet</th><th>Profit odds</th></tr></thead><tbody>${[['Straight up','35:1'],['Split','17:1'],['Street / trio','11:1'],['Corner / first four','8:1'],['Six line','5:1'],['Dozen / column','2:1'],['Even-money outside','1:1']].map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table><p>For these standard bets, theoretical RTP is 36/37 ≈ 97.30%; house edge is 1/37 ≈ 2.70%. Each practice spin is independent. History does not make a number more or less likely.</p><p>Standard betting and settlement rules: <a href="https://help.danskespil.dk/en/casino-help/table-games/netenteuropeanroulette" target="_blank" rel="noopener">NetEnt European Roulette rules</a> and <a href="https://www.pokerstars.pt/en/casino/how-to-play/roulette/rules/" target="_blank" rel="noopener">PokerStars roulette rules</a>. Racetrack and neighbour call-bet shortcuts are not included in this example.</p></details>`;}

function rSpinExplanation(s){return `<section class="game-round-recap"><h3>How the Spin Works</h3><p>When you spin, it locks in your bets and deducts the total stake. The wheel and ball move in opposite directions, and then the ball settles in one of the 37 pockets. All bets are settled based on that one winning number.</p><p>${s.guided?'In this round, the ball deliberately lands on black 17. A stake of 1 credit on 17 returns 36 credits, while 2 credits on black return 4 credits. So, with a total stake of 3 credits, you receive 40 credits back, resulting in a net gain of 37 credits.':'Practice results are selected uniformly using the browser’s cryptographic random generator. The animation displays the selected result; it is not a physical simulation or a certified casino game.'}</p></section>`;}

// Six-deck single-seat teaching game. Fresh shuffle each round; practice credits only.
const bjRanks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const bjSuits=['♠','♥','♦','♣'];
const bjMoney=n=>Number(n.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2});
function blackjackTotal(cards){let total=0,aces=0;for(const c of cards){if(c.rank==='A'){total+=11;aces++;}else total+=Math.min(10,Number(c.rank)||10);}while(total>21&&aces){total-=10;aces--;}return {total,soft:aces>0};}
const bjNatural=hand=>!hand.split&&hand.cards.length===2&&blackjackTotal(hand.cards).total===21;
function bjRand(max){const limit=0x100000000-0x100000000%max;let n;do{n=crypto.getRandomValues(new Uint32Array(1))[0];}while(n>=limit);return n%max;}
function blackjackShoe(guide=null){
 const cards=[];for(let d=0;d<6;d++)for(const suit of bjSuits)for(const rank of bjRanks)cards.push({rank,suit,id:`${d}-${rank}-${suit}`});
 for(let i=cards.length-1;i>0;i--){const j=bjRand(i+1);[cards[i],cards[j]]=[cards[j],cards[i]];}
 if(guide){const prefix=guide==='split'?[['8','♠'],['6','♥'],['8','♦'],['10','♣'],['3','♥'],['2','♣'],['10','♦'],['9','♠'],['10','♥']]:[['5','♠'],['6','♥'],['6','♦'],['10','♣'],['10','♦'],['10','♥']];const opening=prefix.map(([rank,suit])=>cards.splice(cards.findIndex(c=>c.rank===rank&&c.suit===suit),1)[0]);cards.unshift(...opening);}
 return cards;
}
function blackjackState(){return {balance:100,bet:10,chip:5,phase:'betting',hands:[],dealer:[],active:0,shoe:[],busy:false,kind:null,newCards:[],message:'Place your bet, then deal.',guide:null,last:null,previous:10,debited:0};}
function bjDraw(s){if(!s.shoe.length)throw Error('Blackjack shoe exhausted');const c=s.shoe.shift();s.newCards.push(c.id);return c;}
function blackjackAllowed(s){const h=s.hands[s.active];const play=s.phase==='player'&&!s.busy&&h&&!h.done;return {hit:!!play,stand:!!play,double:!!(play&&h.cards.length===2&&!h.aceSplit&&s.balance>=h.bet),split:!!(play&&s.hands.length===1&&h.cards.length===2&&h.cards[0].rank===h.cards[1].rank&&s.balance>=h.bet)};}
function bjDealer(s){s.phase='dealer';s.busy=true;s.kind='dealer';s.newCards=[];
 const naturalDealer=s.dealer.length===2&&blackjackTotal(s.dealer).total===21;
 if(!naturalDealer&&s.hands.some(h=>blackjackTotal(h.cards).total<=21&&!bjNatural(h)))while(blackjackTotal(s.dealer).total<17)s.dealer.push(bjDraw(s));
 s.message='Dealer reveals the hole card.';
}
function bjAdvance(s){while(s.active<s.hands.length&&(s.hands[s.active].done||blackjackTotal(s.hands[s.active].cards).total>=21)){s.hands[s.active].done=true;s.active++;}if(s.active>=s.hands.length)bjDealer(s);else{s.phase='player';s.message=`Your decision${s.hands.length>1?' · hand '+(s.active+1):''}`;}}
function blackjackPayout(hand,dealer){
 const p=blackjackTotal(hand.cards).total,d=blackjackTotal(dealer).total,dNatural=dealer.length===2&&d===21;
 if(p>21)return {label:'Bust',returned:0};
 if(dNatural)return bjNatural(hand)?{label:'Push · both blackjack',returned:hand.bet}:{label:'Dealer blackjack',returned:0};
 if(bjNatural(hand))return {label:'Blackjack · 3:2',returned:hand.bet*2.5};
 if(d>21||p>d)return {label:d>21?'Win · dealer bust':'Win',returned:hand.bet*2};
 if(p===d)return {label:'Push',returned:hand.bet};
 return {label:'Dealer wins',returned:0};
}
function bjSettle(s){if(s.phase!=='dealer')return false;const results=s.hands.map(h=>({...blackjackPayout(h,s.dealer),bet:h.bet,total:blackjackTotal(h.cards).total}));const returned=results.reduce((a,b)=>a+b.returned,0);s.balance+=returned;s.last={results,stake:s.debited,returned,net:returned-s.debited};s.phase='settled';s.busy=false;s.kind=null;s.newCards=[];s.message=results.map((r,i)=>(results.length>1?`Hand ${i+1}: `:'')+r.label).join(' · ');return true;}
function blackjackComplete(s){if(!s.busy)return false;const kind=s.kind;s.busy=false;s.newCards=[];
 if(kind==='dealer')return bjSettle(s);
 if(kind==='deal'&&(bjNatural(s.hands[0])||blackjackTotal(s.dealer).total===21)){bjDealer(s);return true;}
 if(kind==='split'&&s.hands[0].aceSplit){s.hands.forEach(h=>h.done=true);}
 bjAdvance(s);return true;
}
function blackjackAction(s,action,value){
 if(s.busy)return false;
 const betting=s.phase==='betting'||s.phase==='settled',allowed=blackjackAllowed(s);s.message='';
 if(action==='new'&&s.phase==='settled'){s.phase='betting';s.hands=[];s.dealer=[];s.guide=null;s.bet=Math.min(s.previous,s.balance,100);s.message='Place your bet, then deal.';return true;}
 if(action==='chip'&&betting){s.chip=Number(value);return true;}
 if(action==='bet'&&s.phase==='betting'){if(s.bet+s.chip>Math.min(s.balance,100)){s.message='Bet exceeds the balance or 100-credit limit.';return true;}s.bet+=s.chip;return true;}
 if(action==='clear'&&s.phase==='betting'){s.bet=0;return true;}
 if(action==='repeat'&&betting){if(s.previous>s.balance){s.message='Not enough practice credits to repeat the bet.';return true;}s.bet=s.previous;s.phase='betting';s.hands=[];s.dealer=[];s.guide=null;return true;}
 if(action==='guide'&&betting){if(s.balance<10){s.message='The guided hand needs at least 10 practice credits.';return true;}s.bet=10;s.guide=value==='split'?'split':'double';s.phase='betting';s.hands=[];s.dealer=[];return blackjackAction(s,'deal');}
 if(action==='deal'&&s.phase==='betting'){
  if(s.bet<1||s.bet>Math.min(100,s.balance)){s.message='Choose a bet between 1 and 100 within your balance.';return true;}
  s.shoe=blackjackShoe(s.guide);s.newCards=[];s.balance-=s.bet;s.debited=s.bet;s.previous=s.bet;s.last=null;s.active=0;
  const first=bjDraw(s),up=bjDraw(s),second=bjDraw(s),hole=bjDraw(s);
  s.hands=[{cards:[first,second],bet:s.bet,split:false,aceSplit:false,done:false}];s.dealer=[up,hole];s.phase='player';s.busy=true;s.kind='deal';s.message='Dealing…';return true;
 }
 if(!allowed[action])return false;
 const h=s.hands[s.active];s.newCards=[];
 if(action==='stand'){h.done=true;bjAdvance(s);return true;}
 if(action==='split'){
  s.balance-=h.bet;s.debited+=h.bet;const ace=h.cards[0].rank==='A';
  s.hands=h.cards.map(c=>({cards:[c,bjDraw(s)],bet:h.bet,split:true,aceSplit:ace,done:false}));s.active=0;s.kind='split';
 }else{
  if(action==='double'){s.balance-=h.bet;s.debited+=h.bet;h.bet*=2;h.done=true;}
  h.cards.push(bjDraw(s));s.kind=action;
 }
 s.busy=true;s.message=action==='double'?'Double: one final card.':action==='split'?'Two hands, two equal bets.':'One more card.';return true;
}
function bjCard(c,hidden,index,s){
 const fresh=s.busy&&s.newCards.includes(c.id);const red=c.suit==='♥'||c.suit==='♦';
 return `<div class="bj-card ${red?'bj-red':''}${hidden?' bj-card-back':''}${fresh?' bj-new-card':''}" style="--deal-delay:${s.kind==='deal'?index*.13:Math.max(0,s.newCards.indexOf(c.id))*.16}s" aria-label="${hidden?'Dealer hole card, face down':c.rank+' '+c.suit}">${hidden?'<span class="bj-back-pattern">✦</span>':`<span class="bj-card-corner">${c.rank}<small>${c.suit}</small></span><b>${c.suit}</b><span class="bj-card-corner bj-inverted">${c.rank}<small>${c.suit}</small></span>`}</div>`;
}
function bjRules(){return `<details class="slot-source-notes"><summary>Table rules & payouts</summary><p>Usually six decks are used, and each round begins with a fresh shuffle. The dealer stands on all 17s, including soft 17. Before players make their choices, the dealer checks for blackjack if they show an ace or a ten-value card. In this situation, insurance and even money are not options.</p><p>In blackjack, your goal is to have an ace and a ten-value card in your first two-card hand. This combination gives you a 3:2 profit, or 2.5 times your stake back. Regular wins pay 1:1, and if there’s a push, you simply get your stake returned. If you bust, you lose, even if the dealer busts later.</p><p>You can split identical ranks into two hands, placing an equal bet on the second hand. Just a reminder: resplitting isn’t allowed. If you split aces, you will receive one extra card for each ace and then stand. A split-hand total of 21 is not considered a blackjack. You can double down on any two-card hand, even after a non-ace split, but you’ll only get one extra card. Surrender and side bets are not permitted. The initial bet ranges from 1 to 100 practice credits, and be aware that doubling and splitting can increase your overall exposure for the round.</p></details>`;}
function blackjackCatalogueEntry(){return `<button type="button" class="catalogue-example" data-game-sample="blackjack"><span class="bj-catalogue-icon" aria-hidden="true">A<span>♠</span></span><span><strong>Blackjack</strong></span></button>`;}
function blackjackViewer(s){
 const revealed=s.phase==='dealer'||s.phase==='settled',allowed=blackjackAllowed(s),betting=s.phase==='betting';
 const totalLabel=cards=>{const t=blackjackTotal(cards);return (t.soft?'Soft ':'')+t.total;};
 return `<section class="slot-example bj-example" aria-label="Blackjack practice example"><div class="sample-heading"><button type="button" class="sample-back" data-sample-close>← Back to games lobby</button><button type="button" class="sample-close" data-sample-close aria-label="Close blackjack example">×</button></div><div class="sample-title"><h2>Blackjack</h2></div><div class="bj-game" aria-busy="${s.busy}"><div class="r-game-heading"><strong>Classic Blackjack</strong><span>6 decks · Practice credits</span></div><div class="bj-table"><div class="bj-shoe" aria-hidden="true"></div><div class="bj-dealer"><div class="bj-hand-label">Dealer${s.dealer.length?` <b>${revealed?totalLabel(s.dealer):'Shows '+(s.dealer[0].rank==='A'?'A':Math.min(10,Number(s.dealer[0].rank)||10))}</b>`:''}</div><div class="bj-cards">${s.dealer.length?s.dealer.map((c,i)=>bjCard(c,i===1&&!revealed,i===0?1:3,s)).join(''):'<span class="bj-card-placeholder"></span><span class="bj-card-placeholder"></span>'}</div></div><div class="bj-felt-copy"><strong>BLACKJACK PAYS 3:2</strong><span>Dealer stands on all 17s</span></div><div class="bj-hands">${s.hands.length?s.hands.map((h,i)=>`<div class="bj-player-hand${s.phase==='player'&&s.active===i?' bj-active-hand':''}"><div class="bj-hand-label">${s.hands.length>1?'Hand '+(i+1):'Your hand'} <b>${totalLabel(h.cards)}</b></div><div class="bj-cards">${h.cards.map((c,j)=>bjCard(c,false,j===0?0:j===1?2:j,s)).join('')}</div><div class="bj-hand-stake">${bjMoney(h.bet)} credits${s.phase==='settled'?' · '+s.last.results[i].label:''}</div></div>`).join(''):`<button type="button" class="bj-bet-circle" data-blackjack="bet" aria-label="Add selected chip to bet"><span>${s.bet?bjMoney(s.bet):'Place bet'}</span><small>credits</small></button>`}</div></div><div class="bj-status" role="status">${s.message||'Your decision'}</div>${betting?`<div class="r-chip-picker" role="group" aria-label="Blackjack chip value">${[1,5,10,25].map(n=>`<button type="button" class="r-chip" data-blackjack="chip" data-bjvalue="${n}" aria-pressed="${s.chip===n}" aria-label="${n} credit chip">${n}</button>`).join('')}</div><div class="bj-controls"><button type="button" data-blackjack="clear">Clear</button><button type="button" data-blackjack="repeat">Repeat bet</button><button type="button" class="bj-primary" data-blackjack="deal" ${s.bet<1||s.bet>s.balance?'disabled':''}>Deal</button></div>`:s.phase==='settled'?`<div class="bj-controls"><button type="button" data-blackjack="repeat">Repeat bet</button><button type="button" class="bj-primary" data-blackjack="new">New hand</button></div>`:`<div class="bj-controls">${[['hit','Hit'],['stand','Stand'],['double','Double'],['split','Split']].map(([id,label])=>`<button type="button" data-blackjack="${id}" ${!allowed[id]?'disabled':''}>${label}</button>`).join('')}</div>`}<div class="r-bank"><div><span>Balance</span><strong>${bjMoney(s.balance)}</strong></div><div><span>${betting?'Current bet':'Round stake'}</span><strong>${bjMoney(betting?s.bet:s.debited)}</strong></div><div><span>Last return</span><strong>${s.last?bjMoney(s.last.returned):'—'}</strong></div></div>${s.busy?`<span class="bj-animation-gate" style="--bj-duration:${s.kind==='deal'?.85:s.kind==='dealer'?Math.max(.6,s.newCards.length*.18+.45):.6}s" aria-hidden="true"></span>`:''}</div><div class="bj-guides"><span>Guided hands:</span><button type="button" data-blackjack="guide" data-bjvalue="double" ${!betting&&s.phase!=='settled'?'disabled':''}>Double on 11</button><button type="button" data-blackjack="guide" data-bjvalue="split" ${!betting&&s.phase!=='settled'?'disabled':''}>Split eights</button></div><p class="slot-example-note">${s.guide?'Guided opening & scripted initial draw order':'Freshly shuffled practice shoe'} · No real money</p></section>`;
}
function blackjackExplanation(s){
 // Animation frames do not introduce explanation steps. Keep the current panel.
 if(s.busy||s.phase==='dealer')return null;
 if(s.guide==='double'&&s.phase==='settled'&&s.last.results.length===1&&s.last.results[0].label==='Win · dealer bust')return `<h2>Win · Dealer Bust</h2><p>You doubled your original ${bjMoney(s.last.stake/2)}-credit bet to ${bjMoney(s.last.stake)} credits. Your final card was a ten, taking your hand from 11 to ${s.last.results[0].total}. Doubling ended your turn, so you received no more cards.</p><p>The dealer revealed a total of 16 and had to draw, because the dealer must hit on 16 or less. A ten took the dealer to ${blackjackTotal(s.dealer).total} — a bust. Your hand stayed within 21, so you won.</p><p>This is a regular win paying 1:1. Your ${bjMoney(s.last.stake)}-credit stake returned ${bjMoney(s.last.returned)} credits: ${bjMoney(s.last.stake)} back from your bet plus ${bjMoney(s.last.net)} in profit. Your net gain for the round is <strong>+${bjMoney(s.last.net)} credits</strong>.</p>${bjRules()}`;
 if(s.phase==='settled'&&s.hands.length===2&&s.last.results.every(r=>r.label==='Win · dealer bust'))return `<h2>Both Hands Win · Dealer Bust</h2><p>You split your pair into two separate hands. Hand 1 finished on ${s.last.results[0].total} with a ${bjMoney(s.last.results[0].bet)}-credit stake, and hand 2 finished on ${s.last.results[1].total} with a ${bjMoney(s.last.results[1].bet)}-credit stake.</p><p>The dealer drew to ${blackjackTotal(s.dealer).total} and busted. Neither of your hands went over 21, so both won. When the dealer busts, any player hand that has not busted wins, regardless of its total.</p><p>Both hands pay 1:1. Your combined stake of ${bjMoney(s.last.stake)} credits returned ${bjMoney(s.last.returned)} credits: ${bjMoney(s.last.stake)} back from your bets plus ${bjMoney(s.last.net)} in profit. Your net gain for the round is <strong>+${bjMoney(s.last.net)} credits</strong>.</p>${bjRules()}`;
 if(s.phase==='settled')return `<h2>${s.message}</h2><p>The round staked ${bjMoney(s.last.stake)} credits in total and returned ${bjMoney(s.last.returned)}, including any winning or pushed stakes. The net result is ${s.last.net>0?'+':''}${bjMoney(s.last.net)} credits.</p><p>${s.last.results.map((r,i)=>`Hand ${i+1}: ${r.total>21?'bust':r.total}, ${r.label.toLowerCase()}. Its ${bjMoney(r.bet)}-credit stake returned ${bjMoney(r.returned)}.`).join(' ')}</p><p>Blackjack pays more than an ordinary 21. A two-card 21 after splitting is an ordinary hand, while a push returns the stake without profit.</p>${bjDealerRecap()}${bjRules()}`;

 if(s.phase==='player'){
 const h=s.hands[s.active],t=blackjackTotal(h.cards),up=s.dealer[0];
 if(s.guide==='split'&&s.hands.length===1&&h.cards.length===2)return `<h2>16 against 6</h2><p>Your aim is to beat the dealer without going over 21. The number cards hold their face value, while J, Q, and K are worth 10. An ace can count as 11 if it helps your total, but will drop to 1 if it keeps you from exceeding 21.</p><p>When you choose to Hit, you will receive another card. If you Stand, you keep your current total. Doubling means you add an equal stake, take just one card, and then finish that hand. If you Split, you can turn a pair into two separate hands, which you will play one after the other.</p><p>In this situation, you have two eights against a dealer’s 6. It might be a good idea to Split to create two hands from your 16. You will need to place another 10-credit stake for the second hand, and then you can play each hand separately. Enjoy the game!</p>${bjRules()}`;
 return `<h2>${s.hands.length>1?'Hand '+(s.active+1)+' · ':''}${(t.soft?'Soft ':'')+t.total+' against '+up.rank}</h2><p>Your goal is to beat the dealer without exceeding 21. Number cards are worth their face value, while J, Q, and K are valued at 10. An ace can count as 11 when it helps you, but it will drop to 1 if it keeps you from going over.${t.soft?' Your hand is soft because an ace still counts as 11.':''}</p><p>When you choose to Hit, you take another card. If you Stand, you keep your current total. Doubling means you add an equal stake, take exactly one card, and finish that hand. If you Split, you turn a pair into two separate hands, which you play one after the other.</p><p>${s.guide==='double'&&h.cards.length===2?'In this situation, you have 11 against a dealer showing a 6. Consider choosing to Double: the next card is a ten, bringing your total to 21. Just remember, the extra 10-credit stake will be taken before that card is dealt. Good luck!':s.guide==='split'&&s.hands.length===1?'This guided opening gives you two eights against a dealer 6. Try Split to separate the 16 into two hands. Another 10-credit stake funds the second hand; then play each hand separately.':s.hands.length>1?'You are playing hand '+(s.active+1)+' of '+s.hands.length+'. Each hand has its own stake and is settled separately against the dealer. Choose an available action for the current hand.':'Only the dealer’s upcard is visible while you decide. Disabled actions are unavailable under the stated rules or your remaining practice balance.'}</p>${bjRules()}`;
 }
 return `<h2>Inside Blackjack</h2><p>In blackjack, you play against the dealer rather than the other players. Your goal is to achieve a higher total than the dealer without exceeding 21. If you go over, it's called a bust, and you lose the hand right away.</p><p>To start, place your bet and receive two cards. If you get an ace and a ten-value card in your initial hand, that’s blackjack, which pays 3:2 if the dealer does not also have blackjack. If the dealer has blackjack, you lose unless you also have blackjack, in which case it’s a push and your stake is returned. If neither side has blackjack, you decide whether to hit, stand, double, or split when those options are available.</p><p>Remember, your choices can impact both the outcome and your long-term returns. The dealer has specific rules they must follow for drawing cards. Begin with a guided hand to explore how doubling or splitting can change both your cards and the amount of money you are risking.</p>${bjRules()}`;
}

function bjDealerRecap(){return `<section class="game-round-recap"><h3>The Dealer’s Turn</h3><p>Once it's the dealer's turn, the hole card is revealed. The dealer will draw on 16 or less and will stand on all 17s. These rules are fixed and do not depend on your hand.</p><p>Next, we compare each surviving hand with the dealer's hand. Any player hands that have busted are already considered lost. A winning ordinary hand will return twice its stake, while a push will only return the stake.</p></section>`;}

// Standard eight-deck commission baccarat; practice credits, fresh shuffle each round.
const baMoney=n=>Number(n.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2});
const baRound=n=>Number(n.toFixed(2));
const baccaratValue=c=>c.rank==='A'?1:['10','J','Q','K'].includes(c.rank)?0:Number(c.rank);
const baccaratTotal=cards=>cards.reduce((sum,c)=>sum+baccaratValue(c),0)%10;
function baccaratBankerDraw(total,third=null){if(third===null)return total<=5;if(total<=2)return true;if(total===3)return third!==8;if(total===4)return third>=2&&third<=7;if(total===5)return third>=4&&third<=7;if(total===6)return third===6||third===7;return false;}
function baccaratShoe(guide=null){
 const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],suits=['♠','♥','♦','♣'],shoe=[];
 for(let d=0;d<8;d++)for(const suit of suits)for(const rank of ranks)shoe.push({rank,suit,id:`ba-${d}-${rank}-${suit}`});
 const rand=max=>{let n;const limit=0x100000000-0x100000000%max;do{n=crypto.getRandomValues(new Uint32Array(1))[0];}while(n>=limit);return n%max;};
 for(let i=shoe.length-1;i>0;i--){const j=rand(i+1);[shoe[i],shoe[j]]=[shoe[j],shoe[i]];}
 if(guide){const order=guide==='tie'?[['3','♠'],['2','♥'],['3','♦'],['4','♣']]:[['2','♠'],['A','♥'],['2','♦'],['2','♣'],['8','♥']];const prefix=order.map(([rank,suit])=>shoe.splice(shoe.findIndex(c=>c.rank===rank&&c.suit===suit),1)[0]);shoe.unshift(...prefix);}
 return shoe;
}
function baccaratPlan(shoe){
 const draw=()=>{const c=shoe.shift();if(!c)throw Error('Baccarat shoe exhausted');return c;};
 const p1=draw(),b1=draw(),p2=draw(),b2=draw(),player=[p1,p2],banker=[b1,b2],frames=[];
 const snapshot=(title,text,fresh=[])=>frames.push({title,text,player:[...player],banker:[...banker],fresh});
 let p=baccaratTotal(player),b=baccaratTotal(banker);
 snapshot('The opening deal',`Player totals ${p}; Banker totals ${b}. Aces count as 1, tens and face cards as 0. Only the final digit of each hand’s sum counts.`,[p1.id,b1.id,p2.id,b2.id]);
 if(p>=8||b>=8)snapshot('Natural · no third cards',`An opening total of 8 or 9 is a natural. Both hands stop immediately; ${p===b?'equal totals tie':(p>b?'Player':'Banker')+' has the higher total'}.`);
 else {
  let third=null;
  if(p<=5){const c=draw();player.push(c);third=baccaratValue(c);snapshot('Player draws',`Player’s opening ${p} requires one more card. The ${c.rank} counts as ${third}, bringing Player to ${baccaratTotal(player)}.`,[c.id]);}
  else snapshot('Player stands',`Player’s opening ${p} stands. With no Player third card, Banker draws on 0–5 and stands on 6–7.`);
  const mustDraw=baccaratBankerDraw(b,third);
  const reason=third===null?`Player stood, so Banker ${b} ${mustDraw?'must draw':'must stand'}.`:`With Banker ${b} and Player’s third-card value ${third}, the drawing table requires Banker to ${mustDraw?'draw':'stand'}.`;
  if(mustDraw){const c=draw();banker.push(c);snapshot('Banker draws',`${reason} The ${c.rank} counts as ${baccaratValue(c)}, bringing Banker to ${baccaratTotal(banker)}.`,[c.id]);}
  else snapshot('Banker stands',`${reason} Banker stays on ${b}.`);
 }
 p=baccaratTotal(player);b=baccaratTotal(banker);return {frames:frames.filter((f,i)=>i===0||f.fresh.length),player,banker,p,b,winner:p===b?'tie':p>b?'player':'banker'};
}
function baccaratSettle(bets,winner){
 if(!['player','banker','tie'].includes(winner))throw Error('Invalid baccarat outcome');
 const stake=Object.values(bets).reduce((a,b)=>a+b,0),commission=winner==='banker'?baRound((bets.banker||0)*.05):0;
 const lines=Object.entries(bets).map(([id,amount])=>{const push=winner==='tie'&&id!=='tie';const returned=push?amount:id===winner?baRound(amount*(id==='banker'?1.95:id==='tie'?9:2)):0;return {id,stake:amount,returned,push,commission:id==='banker'?commission:0};});
 const returned=baRound(lines.reduce((a,b)=>a+b.returned,0));return {winner,stake,returned,commission,net:baRound(returned-stake),lines};
}
function baccaratState(){return {balance:100,chip:5,bets:{},previous:{},undo:[],phase:'betting',busy:false,frame:0,plan:null,last:null,guide:null,history:[],message:'Place chips on Player, Banker or Tie.'};}
const baTotal=s=>Object.values(s.bets).reduce((a,b)=>a+b,0);
function baccaratAction(s,action,value){
 if(s.busy)return false;s.message='';
 if(action==='chip'){s.chip=Number(value);return true;}
 if(action==='bet'){
  if(!['player','banker','tie'].includes(value))return false;
  if(baTotal(s)+s.chip>Math.min(s.balance,100)){s.message='Bet exceeds your available balance or the 100-credit limit.';return true;}
  s.undo.push({...s.bets});s.bets[value]=(s.bets[value]||0)+s.chip;s.guide=null;s.phase='betting';
 }else if(action==='clear'){s.undo.push({...s.bets});s.bets={};s.guide=null;s.phase='betting';}
 else if(action==='undo'){if(s.undo.length)s.bets=s.undo.pop();s.guide=null;s.phase='betting';}
 else if(action==='repeat'){
  if(Object.values(s.previous).reduce((a,b)=>a+b,0)>s.balance){s.message='Not enough credits to repeat that bet.';return true;}
  s.undo.push({...s.bets});s.bets={...s.previous};s.guide=null;s.phase='betting';
 }else if(action==='guide'){
  const bets=value==='tie'?{player:5,tie:1}:{banker:10},total=Object.values(bets).reduce((a,b)=>a+b,0);
  if(total>s.balance){s.message='Not enough credits for that guided round.';return true;}
  s.undo.push({...s.bets});s.bets=bets;s.guide=value==='tie'?'tie':'third';s.phase='betting';return baccaratAction(s,'deal');
 }else if(action==='deal'){
  const total=baTotal(s);if(total<1||total>Math.min(100,s.balance)){s.message='Place 1–100 credits within your available balance.';return true;}
  s.plan=baccaratPlan(baccaratShoe(s.guide));s.balance=baRound(s.balance-total);s.previous={...s.bets};s.phase='dealing';s.busy=true;s.frame=0;s.last=null;s.undo=[];
 }else return false;
 return true;
}
function baccaratAdvance(s){
 if(!s.busy)return false;
 if(s.frame<s.plan.frames.length-1){s.frame++;return true;}
 s.last=baccaratSettle(s.bets,s.plan.winner);s.balance=baRound(s.balance+s.last.returned);s.phase='settled';s.busy=false;s.history.unshift(s.plan.winner);s.history=s.history.slice(0,18);s.bets={};s.message=s.plan.winner==='tie'?'Tie':s.plan.winner==='player'?'Player wins':'Banker wins';return true;
}
function baCard(c,side,index,s){const frame=s.plan?.frames[s.frame],fresh=s.busy&&frame?.fresh.includes(c.id);return `<div class="bj-card${['♥','♦'].includes(c.suit)?' bj-red':''}${fresh?' bj-new-card':''}" style="--deal-delay:${s.frame===0?(index*2+(side==='banker'?1:0))*.15:0}s" aria-label="${c.rank} ${c.suit}, value ${baccaratValue(c)}"><span class="bj-card-corner">${c.rank}<small>${c.suit}</small></span><b>${c.suit}</b><span class="bj-card-corner bj-inverted">${c.rank}<small>${c.suit}</small></span></div>`;}
function baccaratCatalogueEntry(){return `<button type="button" class="catalogue-example" data-game-sample="baccarat"><span class="ba-catalogue-icon" aria-hidden="true">9<span>♦</span></span><span><strong>Baccarat</strong></span></button>`;}
function baccaratViewer(s){
 const f=s.plan?.frames[s.frame],hands=s.phase==='betting'?null:s.phase==='settled'?s.plan:f;
 return `<section class="slot-example ba-example" aria-label="Baccarat practice example"><div class="sample-heading"><button type="button" class="sample-back" data-sample-close>← Back to games lobby</button><button type="button" class="sample-close" data-sample-close aria-label="Close baccarat example">×</button></div><div class="sample-title"><h2>Baccarat</h2></div><div class="ba-game" aria-busy="${s.busy}"><div class="r-game-heading"><strong>Classic Baccarat</strong><span>8 decks · 5% Banker commission</span></div><div class="ba-table"><div class="bj-shoe" aria-hidden="true"></div><div class="ba-card-hands">${['player','banker'].map(id=>`<div class="ba-card-hand ${id}"><div class="bj-hand-label">${id==='player'?'Player':'Banker'} ${hands?`<b>${baccaratTotal(hands[id])}</b>`:''}</div><div class="bj-cards">${hands?hands[id].map((c,i)=>baCard(c,id,i,s)).join(''):'<span class="bj-card-placeholder"></span><span class="bj-card-placeholder"></span>'}</div>${hands?`<div class="ba-score-sum">${hands[id].map(baccaratValue).join(' + ')} = ${hands[id].reduce((a,c)=>a+baccaratValue(c),0)} → <b>${baccaratTotal(hands[id])}</b></div>`:''}</div>`).join('')}</div><div class="ba-felt-copy">Closest to 9 wins</div><div class="ba-bet-areas">${[['player','Player','1:1'],['tie','Tie','8:1'],['banker','Banker','0.95:1']].map(([id,name,odds])=>`<button type="button" class="ba-bet ${id}${s.phase==='settled'&&s.plan.winner===id?' ba-winner':''}" data-baccarat="bet" data-bavalue="${id}" aria-label="Bet on ${name}, pays ${odds} profit" ${s.busy?'disabled':''}><strong>${name}</strong><span>${odds}</span>${s.bets[id]?`<i class="r-placed-chip">${baMoney(s.bets[id])}</i>`:''}</button>`).join('')}</div></div><div class="ba-status" role="status">${s.busy?'Dealing…':s.message||'Place your bets'}${s.guide?' · Guided round':''}</div><div class="r-chip-picker" role="group" aria-label="Baccarat chip value">${[1,5,10,25].map(n=>`<button type="button" class="r-chip" data-baccarat="chip" data-bavalue="${n}" aria-pressed="${n===s.chip}" aria-label="${n} credit chip" ${s.busy?'disabled':''}>${n}</button>`).join('')}</div><div class="bj-controls"><button type="button" data-baccarat="undo" ${s.busy?'disabled':''}>Undo</button><button type="button" data-baccarat="clear" ${s.busy?'disabled':''}>Clear</button><button type="button" data-baccarat="repeat" ${s.busy?'disabled':''}>Repeat bet</button><button type="button" class="bj-primary" data-baccarat="deal" ${s.busy||baTotal(s)<1?'disabled':''}>${s.busy?'Dealing…':'Deal'}</button></div><div class="r-bank"><div><span>Balance</span><strong>${baMoney(s.balance)}</strong></div><div><span>${s.busy?'Round stake':'Total bet'}</span><strong>${baMoney(baTotal(s))}</strong></div><div><span>Last return</span><strong>${s.last?baMoney(s.last.returned):'—'}</strong></div></div><div class="r-history" aria-label="Recent baccarat results">${s.history.length?s.history.map(id=>`<span class="ba-history-${id}" title="${id}">${id==='player'?'P':id==='banker'?'B':'T'}</span>`).join(''):'No completed rounds'}</div>${s.busy?`<span class="ba-animation-gate" style="--ba-duration:${s.frame===0?1.35:1.65}s" aria-hidden="true"></span>`:''}</div><div class="bj-guides"><span>Guided rounds:</span><button type="button" data-baccarat="guide" data-bavalue="third" ${s.busy?'disabled':''}>Third-card rule</button><button type="button" data-baccarat="guide" data-bavalue="tie" ${s.busy?'disabled':''}>Tie & pushes</button></div><p class="slot-example-note">${s.guide?'Fixed teaching deal':'Fresh eight-deck practice shoe'} · 1–100 credits per round · No real money</p></section>`;
}
function baRules(){return `<details class="slot-source-notes"><summary>Drawing rules, payouts & house edge</summary><p>We will use eight freshly shuffled decks for each practice round. Here’s how the scoring works: A = 1, cards 2–9 hold their face value, and 10/J/Q/K = 0. To find the hand total, simply add the values and take the result modulo 10. If either side has an opening total of 8 or 9, both hands will stop.</p><p>If neither hand has a natural 8 or 9, the Player will draw on totals of 0–5 and stand on 6–7. If the Player stands, the Banker will draw on 0–5 and stand on 6–7. These are fixed rules, not choices made by the player. Should the Player draw a card, please refer to the following table:</p><table class="r-paytable"><thead><tr><th>Banker total</th><th>Draw if Player’s third-card value is</th></tr></thead><tbody>${[['0–2','Any (always draw)'],['3','Any except 8'],['4','2–7'],['5','4–7'],['6','6 or 7'],['7','Never']].map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table><p>When it comes to payouts, the Player receives a 1:1 profit. The Banker also pays 1:1, but there’s a 5% commission on the winning profit. For example, a winning 10-credit Banker bet returns 19.50 credits, including your stake. A winning Tie bet pays an 8:1 profit, returning nine times your stake in total, and a tie also results in a push on both Player and Banker bets. Please note that pair bets and no-commission variants are not included in this game.</p><p>For standard eight-deck play, the approximate house edges are: Banker 1.06%, Player 1.24%, and Tie 14.36%. While the Tie payout may seem larger, it doesn’t make up for its lower chances of winning. Remember, past results do not predict future outcomes!</p></details>`;}
function baccaratExplanation(s){
 if(s.busy)return null;
 if(s.phase==='settled'){
  const r=s.last,plan=s.plan,name=id=>({player:'Player',banker:'Banker',tie:'Tie'}[id]);
  const story=baDealStory(plan);
  const bets=r.lines.map(l=>`${baMoney(l.stake)} credits on ${name(l.id)}`).join(' and ');
  const payouts=r.lines.map(l=>l.push?`Your ${baMoney(l.stake)}-credit ${name(l.id)} stake was returned unchanged: a push earns no profit.`:l.returned?l.id==='banker'?`Your Banker bet won. Its ${baMoney(l.stake)}-credit profit was reduced by the 5% commission (${baMoney(l.commission)} credits), leaving ${baMoney(l.returned-l.stake)} in profit plus your stake back.`:`Your ${name(l.id)} bet paid ${l.id==='tie'?'8:1':'1:1'}: ${baMoney(l.returned-l.stake)} credits in profit plus your ${baMoney(l.stake)}-credit stake back.`:`Your ${name(l.id)} bet lost its ${baMoney(l.stake)}-credit stake.`).join(' ');
  const net=r.net>0?`a net gain of <strong>+${baMoney(r.net)} credits</strong>`:r.net<0?`a net loss of <strong>${baMoney(-r.net)} credits</strong>`:'no net gain or loss';
  return `<h2>${r.winner==='tie'?'Tie · '+plan.p+' Each':name(r.winner)+' Wins'}</h2><p>You bet ${bets}. ${story[0]}</p><p>${story[1]}</p><p>${payouts}</p><p>In total, you staked ${baMoney(r.stake)} credits and received ${baMoney(r.returned)} back, giving you ${net}.</p>${baRules()}`;
 }
 return `<h2>Inside Baccarat</h2><p>In baccarat, two hands, the Player and the Banker, compete to get as close to 9 as possible. You can place your bet on which hand will win or even on a Tie. Although the hands are named, you can still bet on the Banker while being the Player.</p><p>Aces are worth 1 point, while tens and face cards count as 0. To find the score, simply add the card values and keep only the last digit. For example, if you have 7 and 8, the total is 15, which means the score is 5. If either hand has a natural 8 or 9, the game ends there. If not, specific rules will determine if either hand gets a third card.</p><p>If you bet on the Player, you win at 1:1. For the Banker, the payout is also 1:1, but there's a 5% commission on your winnings. A Tie pays 8:1, but it’s important to note that it has a higher house edge. Consider trying a guided round to better understand the drawing rules or see how each bet performs in a tie situation.</p>${baRules()}`;
}

function baDealStory(plan){
 const p0=baccaratTotal(plan.player.slice(0,2)),b0=baccaratTotal(plan.banker.slice(0,2));
 const opening=`The opening cards gave Player ${p0} and Banker ${b0}.`;
 if(p0>=8||b0>=8)return [opening,`An opening 8 or 9 is a natural, so neither hand received a third card. ${plan.winner==='tie'?'Both hands finished level.':(plan.winner==='player'?'Player':'Banker')+' had the higher score and won.'}`];
 let player=plan.player.length===3?`Player had to draw on ${p0}. The third card, ${plan.player[2].rank}, counted as ${baccaratValue(plan.player[2])}, taking Player to ${plan.p}${p0+baccaratValue(plan.player[2])>=10?' because only the last digit counts':''}.`:`Player stood on ${p0}.`;
 let banker=plan.banker.length===3?`Banker’s drawing rule required another card. The ${plan.banker[2].rank} took Banker to ${plan.b}${b0+baccaratValue(plan.banker[2])>=10?' after keeping only the last digit':''}.`:b0===3&&plan.player.length===3&&baccaratValue(plan.player[2])===8?'Banker stood on 3 because Player’s third card was an 8.':`Banker’s drawing rule required standing on ${b0}.`;
 return [opening,`${player} ${banker} ${plan.winner==='tie'?`Both hands finished on ${plan.p}, so the result was a tie.`:`${plan.winner==='player'?'Player':'Banker'} finished closer to 9 and won, ${Math.max(plan.p,plan.b)} against ${Math.min(plan.p,plan.b)}.`}`];
}

// Original crash teaching model. Timing and settlement are independent of rendering.
const crMoney=n=>Number(n.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2});
const crRound=n=>Math.round((n+Number.EPSILON)*100)/100;
const crDisplay=n=>(Math.floor(n*100)/100).toFixed(2)+'×';
function crashState(){return {balance:100,bet:10,auto:2,phase:'ready',multiplier:1,crashPoint:null,started:0,stake:0,last:null,history:[],guide:null,message:'Choose your stake, then start a round.'};}
function crashRandom(){const u=(crypto.getRandomValues(new Uint32Array(1))[0]+.5)/0x100000000;return Math.max(1,.99/u);}
function crashFinish(s,cashout=null){
 if(s.phase!=='running')return false;
 const returned=cashout===null?0:crRound(s.stake*cashout);
 s.multiplier=cashout===null?s.crashPoint:cashout;s.balance=crRound(s.balance+returned);
 s.last={stake:s.stake,returned,net:crRound(returned-s.stake),cashout,crashPoint:s.crashPoint,guide:s.guide};
 s.phase='settled';s.history.unshift({won:cashout!==null,multiplier:s.multiplier});s.history=s.history.slice(0,10);
 s.message=cashout===null?'Crashed · stake lost':'Cashed out · '+crMoney(returned)+' credits returned';return true;
}
function crashAdvance(s,now){
 if(s.phase!=='running')return false;
 const value=Math.exp(Math.max(0,now-s.started)/4500);
 // Resolve the first event on the timeline, even when a frame is delayed.
 if(s.auto>1&&s.auto<s.crashPoint&&value>=s.auto)return crashFinish(s,s.auto);
 if(value>=s.crashPoint)return crashFinish(s);
 s.multiplier=value;return false;
}
function crashAction(s,action,value,now){
 if(action==='cashout'){
  if(s.phase!=='running')return false;
  if(crashAdvance(s,now))return true;
  return crashFinish(s,Math.floor(s.multiplier*100)/100);
 }
 if(s.phase==='running')return false;
 if(action==='stake'){s.bet=Number(value);s.guide=null;s.message='';return true;}
 if(action==='auto'){s.auto=Number(value);s.guide=null;s.message='';return true;}
 if(action==='guide'){
  if(s.balance<10){s.message='This guided round needs 10 practice credits.';return true;}
  s.bet=10;s.auto=2;s.guide=value==='crash'?'crash':'cashout';
 }else if(action!=='start')return false;
 else s.guide=null;
 if(!Number.isFinite(s.bet)||s.bet<1||s.bet>100||s.bet>s.balance){s.message='Choose a stake from 1 to 100 credits within your balance.';return true;}
 if(![0,1.5,2,3,5,10].includes(s.auto)){s.message='Choose one of the available auto cash-out settings.';return true;}
 s.stake=s.bet;s.balance=crRound(s.balance-s.stake);s.crashPoint=s.guide==='cashout'?3.4:s.guide==='crash'?1.65:crashRandom();
 s.multiplier=1;s.started=now;s.phase='running';s.last=null;s.message='Round live · cash out before the crash';return true;
}
function crashCatalogueEntry(){return `<button type="button" class="catalogue-example" data-game-sample="crash"><span class="cr-catalogue-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><g transform="translate(24 24) rotate(35)"><path d="M-7-7Q-6-16 0-21Q6-16 7-7L6 12H-6Z" fill="#f6f3de" stroke="#37684d" stroke-width="1.5"/><path d="M-7 2L-14 13-5 10M7 2l7 11-9-3" fill="#37684d"/><circle cy="-5" r="3.2" fill="#37684d"/><path d="M-3 14L0 23l3-9" fill="#b58d4d"/></g></svg></span><span><strong>Crash</strong></span></button>`;}
function crashRules(){return `<details class="slot-source-notes"><summary>Rules, payouts & practice model</summary><p>To start, please place between 1 and 100 practice credits. The multiplier begins at 1.00× and increases until it reaches a hidden crash point. Make sure to cash out before that point to receive your stake multiplied by the cash-out multiplier, including your original stake. If the crash happens first, you will lose your stake. If both the crash and cash-out occur at the same time, the crash takes priority and the stake is lost.</p><p>When you use Auto cash-out, it will try to stop at your chosen multiplier. It will only succeed if that multiplier is reached before the crash. If Auto is off, you will need to cash out manually. Reaching 2.00× in one round does not make it more likely for the next round to reach the same multiplier.</p><p>This is an original illustrative model and not a copy of any well-known commercial game. Each unguided crash point is chosen independently using the browser’s cryptographic random generator. The model sets the crash point to the higher value of 1 or 0.99 divided by a uniform random value between 0 and 1. There is also a 1% chance of an immediate crash at 1.00×. Other games may use different distributions and fairness systems.</p><p>The multiplier display and manual cash-out show two decimal places. Returns are rounded to the nearest 0.01 practice credit. Guided outcomes are fixed teaching examples. If you leave this view, a running round will continue, and the auto cash-out setting will still apply.</p></details>`;}
function crashExplanation(s){
 if(s.phase==='running')return null;
 if(s.last){const r=s.last;
  if(r.cashout!==null)return `<h2>Cashed Out · ${crDisplay(r.cashout)}</h2><p>You staked ${crMoney(r.stake)} credits.${r.guide==='cashout'?' In this guided round, auto cash-out was set to 2.00×.':''} The multiplier reached ${crDisplay(r.cashout)} before the crash, so your cash-out succeeded.</p><p>Your payout is your stake multiplied by the cash-out multiplier: ${crMoney(r.stake)} × ${r.cashout.toFixed(2)} = ${crMoney(r.returned)} credits. This includes your original ${crMoney(r.stake)}-credit stake, giving you a net ${r.net>0?'gain of <strong>+'+crMoney(r.net)+' credits</strong>':r.net<0?'loss of '+crMoney(-r.net)+' credits':'result of zero'}.</p><p>Once you cash out, your return is secured. Waiting for a higher multiplier could increase the payout, but you would lose your stake if the crash happened first.</p>${crashRules()}`;
  return `<h2>Crashed · ${crDisplay(r.crashPoint)}</h2><p>You staked ${crMoney(r.stake)} credits.${r.guide==='crash'?' Auto cash-out was set to 2.00×, but the round crashed at 1.65× before reaching it.':` The round crashed at ${crDisplay(r.crashPoint)} before you cashed out.`}</p><p>The displayed multiplier was a potential payout, not money already won. Because the crash happened first, this round returned 0 credits and your net loss is <strong>${crMoney(r.stake)} credits</strong>.</p><p>Auto cash-out sets a target; it cannot guarantee the round will reach it. Each new round has its own independent crash point.</p>${crashRules()}`;
 }
 return `<h2>Inside Crash</h2><p>Crash is an exciting game about timing your cash-out. You start by placing a stake and watching a multiplier rise from 1.00×. If you cash out before the hidden crash point, your stake gets multiplied by the value you reached. If the round crashes first, you lose your stake.</p><p>For example, if you place a 10-credit stake and cash out at 2.00×, you’ll get back 20 credits: your original 10-credit stake plus 10 credits in profit. Remember, the rising number is just a potential return until you actually cash out.</p><p>You can choose to cash out manually or set an automatic target. We recommend trying the guided rounds to see how a successful cash-out works and what happens if the crash comes before reaching your target. Enjoy the game!</p>${crashRules()}`;
}
function crFlightPose(s){
 const progress=1-Math.exp(-Math.log(Math.max(1,s.multiplier))/1.2);
 return {x:110+330*progress,y:224-147*progress,angle:s.phase==='ready'?0:24+progress*15};
}
function crFlightTransform(s){const p=crFlightPose(s);return `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.angle.toFixed(2)})`;}
function crFlightScene(s){
 const running=s.phase==='running',lost=s.phase==='settled'&&s.last.cashout===null,safe=s.phase==='settled'&&!lost;
 const stars=Array.from({length:38},(_,i)=>`<circle cx="${18+(i*113)%526}" cy="${16+(i*47)%212}" r="${i%5===0?1.4:.7}" opacity="${.22+(i%4)*.12}"/>`).join('');
 return `<div class="cr-flight ${running?'cr-flight-running':lost?'cr-flight-crashed':safe?'cr-flight-safe':'cr-flight-ready'}"><svg viewBox="0 0 560 330" role="img" aria-label="${lost?'The rocket has broken apart after the crash':safe?'Rocket flight stopped after a successful cash-out':running?'Rocket climbing during the live round':'Rocket ready on the launch pad'}"><defs><radialGradient id="cr-space" cx=".7" cy=".6" r=".9"><stop stop-color="#244c49"/><stop offset=".7" stop-color="#102b2b"/><stop offset="1" stop-color="#0c2025"/></radialGradient><radialGradient id="cr-atmosphere"><stop stop-color="#639c81" stop-opacity=".35"/><stop offset="1" stop-color="#639c81" stop-opacity="0"/></radialGradient><linearGradient id="cr-hull"><stop stop-color="#a2b9b0"/><stop offset=".28" stop-color="#f6f3de"/><stop offset=".52" stop-color="#fffdef"/><stop offset="1" stop-color="#91a99e"/></linearGradient><linearGradient id="cr-nose"><stop stop-color="#8dc4a5"/><stop offset=".5" stop-color="#457e67"/><stop offset="1" stop-color="#264b42"/></linearGradient><linearGradient id="cr-flame" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffce5"/><stop offset=".28" stop-color="#f7df91"/><stop offset=".65" stop-color="#df9d56"/><stop offset="1" stop-color="#cc6d3d" stop-opacity="0"/></linearGradient><radialGradient id="cr-burst"><stop stop-color="#fffce8"/><stop offset=".25" stop-color="#f7dc91"/><stop offset=".6" stop-color="#e69558" stop-opacity=".9"/><stop offset="1" stop-color="#c5724c" stop-opacity="0"/></radialGradient><clipPath id="cr-flight-clip"><rect width="560" height="330" rx="12"/></clipPath></defs><g clip-path="url(#cr-flight-clip)"><path d="M0 0H560V330H0Z" fill="url(#cr-space)"/><g fill="#f0e7c8">${stars}</g><ellipse cx="390" cy="270" rx="255" ry="180" fill="url(#cr-atmosphere)"/><ellipse cx="270" cy="522" rx="560" ry="260" fill="#234b3d" stroke="#77a087" stroke-opacity=".4" stroke-width="2"/><path d="M0 294Q220 248 560 297V330H0Z" fill="#183b32" opacity=".65"/><g class="cr-launch-pad" opacity="${s.phase==='ready'?1:.35}"><path d="M67 278h87l17 8H53Z" fill="#81998a"/><path d="M72 286h78v7H72Z" fill="#3f5d50"/><path d="M87 276v-58h5v58M87 225h12M87 244h14" stroke="#789582" stroke-width="3" fill="none"/></g><g id="cr-flight-craft" transform="${crFlightTransform(s)}"><g class="cr-intact"><g class="cr-exhaust"><path d="M-10 31Q-16 62 0 109Q16 62 10 31Z" fill="url(#cr-flame)"/><path d="M-5 33Q-9 54 0 76Q9 54 5 33Z" fill="#fff9d9" opacity=".9"/></g><g class="cr-speed-lines" fill="none" stroke="#9bbdae" stroke-width="1.2" opacity=".35"><path d="M-32 25v32M32 38v29M-24 70v21"/></g><path d="M-13 5Q-33 20-31 40L-9 28Z" fill="#56836b" stroke="#8caa85" stroke-width="1"/><path d="M13 5Q33 20 31 40L9 28Z" fill="#315a4b" stroke="#789781" stroke-width="1"/><path d="M-12-22Q-16 2-11 31H11Q16 2 12-22Z" fill="url(#cr-hull)" stroke="#e0e1c4" stroke-opacity=".6"/><path d="M-12-22Q-8-43 0-51Q8-43 12-22Z" fill="url(#cr-nose)" stroke="#86b09a" stroke-width=".7"/><path d="M-11 26H11L8 36H-8Z" fill="#243c36" stroke="#a4b39b" stroke-width="1"/><path d="M-12 18H12" stroke="#b8a46b" stroke-width="4"/><circle cy="-9" r="8" fill="#afbfad" stroke="#657c6b" stroke-width="1.5"/><circle cy="-9" r="5.7" fill="#173d48"/><path d="M-3-12Q0-15 4-11" fill="none" stroke="#80b5b5" stroke-width="1.2" stroke-linecap="round"/><path d="M-5-26L-7 7" stroke="#fffdeb" stroke-width="2" opacity=".55"/><path d="M0 11V37" stroke="#587d67" stroke-width="3" stroke-linecap="round"/></g><g class="cr-cashout-halo"><circle r="57" fill="none" stroke="#9dce9f" stroke-width="1.5" opacity=".6"/><path d="M-10-5l8 8 17-18" fill="none" stroke="#d4e8bd" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(51 -42) rotate(-35)"/></g><g class="cr-wreck"><g class="cr-debris"><path d="M-12-22Q-8-43 0-51L7-29-3-18Z" fill="url(#cr-nose)" transform="translate(14 -22) rotate(25)"/><path d="M-13-6L3-15 8 6-4 13-14 5Z" fill="url(#cr-hull)" transform="translate(-25 10) rotate(-20)"/><path d="M13 5L31 40 9 28Z" fill="#56836b" transform="translate(20 20) rotate(35)"/><path d="M-8 26H10L5 36H-8Z" fill="#81998a" transform="translate(-10 39) rotate(-35)"/><circle cx="27" cy="-25" r="2.5" fill="#e6ca88"/><circle cx="-38" cy="-16" r="2" fill="#c8bc92"/><circle cx="40" cy="29" r="1.7" fill="#e6ca88"/></g><g class="cr-explosion"><circle r="70" fill="url(#cr-burst)"/><path d="M0-45l8 23 23-12-10 24 30 9-28 9 10 24-25-11-9 29-9-29-25 10 12-24-27-10 29-8-12-22 24 10Z" fill="#f7d48b" opacity=".85"/><circle r="16" fill="#fff8d4"/></g><circle class="cr-blast-ring" r="35" fill="none" stroke="#e5bc82" stroke-width="2" opacity=".5"/></g></g><text x="533" y="310" text-anchor="end" fill="#9cb6a4" font-family="Poppins,sans-serif" font-size="9" letter-spacing="2">${lost?'FLIGHT LOST':safe?'PAYOUT SECURED':running?'ASCENDING':'LAUNCH READY'}</text></g></svg><div class="cr-multiplier"><span>${running?'LIVE MULTIPLIER':s.phase==='ready'?'READY TO LAUNCH':lost?'CRASHED':'CASHED OUT'}</span><strong id="cr-multiplier">${crDisplay(s.multiplier)}</strong><small id="cr-potential">${s.phase==='settled'?crMoney(s.last.returned)+' credits returned':running?crMoney(crRound(Math.floor(s.multiplier*100)/100*s.stake))+' credits if you cash out':'Cash out before the crash'}</small></div></div>`;
}

function crashViewer(s){
 const running=s.phase==='running',lost=s.phase==='settled'&&s.last.cashout===null;
 return `<section class="slot-example cr-example" aria-label="Crash practice example"><div class="sample-heading"><button type="button" class="sample-back" data-sample-close>← Back to games lobby</button><button type="button" class="sample-close" data-sample-close aria-label="Close Crash example">×</button></div><div class="sample-title"><h2>Crash</h2></div><div class="cr-game ${lost?'cr-lost':''}"><div class="r-game-heading"><strong>Crash</strong><span>Practice credits · Single-player example</span></div>${crFlightScene(s)}<div class="cr-status" role="status">${s.message}</div><div class="cr-settings"><label>Stake <span><input id="cr-stake" type="number" min="1" max="100" step="1" value="${s.bet}" ${running?'disabled':''} aria-label="Crash stake in practice credits"/> credits</span></label><label>Auto cash-out <select id="cr-auto" ${running?'disabled':''}>${[[0,'Off · manual'],[1.5,'1.50×'],[2,'2.00×'],[3,'3.00×'],[5,'5.00×'],[10,'10.00×']].map(([v,t])=>`<option value="${v}" ${s.auto===v?'selected':''}>${t}</option>`).join('')}</select></label></div><div class="cr-actions"><button type="button" class="cr-start" data-crash="start" ${running?'disabled':''}>${s.phase==='settled'?'Start another round':'Start round'}</button><button type="button" class="cr-cashout" data-crash="cashout" ${!running?'disabled':''}>Cash out <span id="cr-cashout-value">${running?crMoney(Math.floor(s.multiplier*100)/100*s.stake):'—'}</span></button></div><div class="r-bank"><div><span>Balance</span><strong>${crMoney(s.balance)}</strong></div><div><span>Round stake</span><strong>${s.phase==='ready'?'—':crMoney(s.stake)}</strong></div><div><span>Last return</span><strong>${s.last?crMoney(s.last.returned):'—'}</strong></div></div><div class="r-history" aria-label="Recent practice results">${s.history.length?s.history.map(h=>`<span class="${h.won?'cr-history-win':'cr-history-loss'}">${crDisplay(h.multiplier)}</span>`).join(''):'No completed rounds'}</div></div><div class="bj-guides"><span>Guided rounds:</span><button type="button" data-crash="guide" data-crvalue="cashout" ${running?'disabled':''}>Cash out at 2.00×</button><button type="button" data-crash="guide" data-crvalue="crash" ${running?'disabled':''}>Crash before 2.00×</button></div><p class="slot-example-note">${s.guide?'Fixed teaching outcome':'Independent practice rounds'} · No real money</p></section>`;
}
let crashFrame=null;
function crashAnimate(now){
 crashFrame=null;const ended=crashAdvance(crash,now);
 if(state.gameSample==='crash'){
  if(ended)render();
  else if(crash.phase==='running'){
   const value=crMoney(crRound(Math.floor(crash.multiplier*100)/100*crash.stake));
   const set=(id,text)=>{const e=byId(id);if(e)e.textContent=text;};
   set('cr-multiplier',crDisplay(crash.multiplier));set('cr-potential',value+' credits if you cash out');set('cr-cashout-value',value);
   byId('cr-flight-craft')?.setAttribute('transform',crFlightTransform(crash));
  }
 }
 if(crash.phase==='running')crashFrame=requestAnimationFrame(crashAnimate);
}
function crashSchedule(){if(crash.phase==='running'&&crashFrame===null)crashFrame=requestAnimationFrame(crashAnimate);}

const gameParts = {"provider": {"title": "Game provider", "kind": "external", "x": 100, "y": 112, "description": ["A game provider is an external studio or supplier. It develops and delivers casino games. Its portfolio can include slots, software-based table games, instant games, and live-dealer content. The operator selects which approved titles to offer; it does not create every game in its lobby.", "The provider’s game systems run the relevant game logic and supply outcomes. Software-based games follow their set rules and use random-number generation. Live-dealer games stream a table or event and use supporting systems. These are different delivery models. So not every game is a slot that uses random-number generation.", "Content can reach the operator through an aggregator or a direct integration. Commercial agreements and market availability determine which titles and game versions companies offer. The operator cannot choose the outcome of an individual round.", "In the commercial example, an aggregator manages the arrangement. The provider receives settlement from the aggregator. The operator does not pay the provider directly. This does not rule out contracting the operator directly. For example, you could collaborate on promotions or exclusive releases. Other arrangements let the operator and studio contract and bill each other directly. The aggregator still provides the technical connection."]}, "aggregator": {"title": "Game aggregator", "kind": "external", "x": 300, "y": 112, "description": ["It is an external integration service connecting the operator to many game providers. Its common interface means the operator maintains fewer separate provider integrations.", "The catalogue connection supplies game information to the operator’s configured catalogue. The operator chooses what to enable and display in its lobby. This is a content-management relationship rather than a player’s game-launch path.", "The aggregator also participates in the documented launch-URL pattern. After a player selects a title, the operator’s backend contacts the aggregator to request a launch. The aggregator communicates to the supplier to get the game URL. It sends the URL to the operator, which opens the game for the player.", "During play, the aggregator can also send transactions from providers to the operator’s wallet. It is not necessarily the developer or outcome engine of the games. Several aggregators and direct integrations can coexist in one casino.", "In this commercial example, the operator pays the aggregator for access to the content. The aggregator then settles separately with the game providers under its own agreements. This payment arrangement is distinct from the technical integration. An operator can also have a direct agreement with a studio. It can still use an aggregator to deliver that studio’s games."]}, "lobby": {"title": "Games lobby", "kind": "casino", "x": 500, "y": 211, "description": ["The operator’s customer-facing games area, where players browse, search and select titles. It presents the enabled game catalogue through categories, provider filters, placements and recommendations.", "The player starts in the casino lobby, where clicking a title initiates the operator’s game launch and session setup process. The backend can then exchange a launch request and URL with an aggregator or directly with the provider.", "The operator opens the resulting game client for the player. The lobby helps users discover and access games. It does not determine their outcomes or replace the provider integration."]}, "catalogue": {"title": "Game Catalogue", "kind": "casino", "x": 500, "y": 112, "description": ["The operator’s inventory includes game identifiers, titles, assets, categories, and supplier details. In the aggregator route, the aggregator provides game information for the operator to import or synchronise. In the direct route, this information comes from the provider integration.", "The casino team determines what is enabled and suitable for the player, currency, device, and market. This enabled inventory feeds the games lobby, where players find and select titles. Catalogue preparation and player launch are separate processes.", "The system uses the selected game’s identifier and configuration during launch. However, the catalogue is not a game host or launch endpoint. The operator’s backend separately requests a launch URL via the relevant supplier integration.", "This system belongs to the operator, even if supplied by a platform vendor. Availability depends on commercial access, required approvals, and supplier support."]}, "launch": {"title": "Game launch & session setup", "kind": "process", "x": 300, "y": 211, "description": ["The operator-side process that opens the game chosen in the lobby. The operator checks the relevant account and game eligibility, establishes session context and identifies the selected title using its configured catalogue information.", "In the aggregator route, the operator’s backend sends a launch request to the aggregator. The aggregator communicates with the supplier and returns the resulting launch URL to the operator. The request and response arrows are data exchanges; the player is not browsing an aggregator lobby.", "The operator then opens the returned URL for the player, for example in an embedded game window or a redirect. With a direct provider integration, the operator requests the URL from the provider instead. The catalogue supplies identifiers and availability information; it is not the service that opens the game.", "This diagram represents a documented launch-URL pattern, not every possible supplier architecture. Session-token handling and the timing of initial balance checks depend on the integration. Launch itself is separate from placing a bet."]}, "session": {"title": "Game session & rounds", "kind": "process", "x": 100, "y": 211, "description": ["The player interacts with the launched game, chooses permitted stakes and participates in rounds. The supplier’s game systems apply the game rules and provide outcomes; the operator’s account and wallet systems remain responsible for the player’s casino balance in this seamless-wallet example.", "Gameplay generates stake and payout transactions. In an aggregator integration, provider requests can be relayed through the aggregator to the operator. A direct integration delivers the equivalent exchanges through the provider connection.", "A game session can contain many rounds. A round can include several related transactions, and not every transaction is a win or a completed round. Round references and transaction identifiers help reconstruct what happened and resolve interrupted play."]}, "wallet": {"title": "Platform & wallet", "kind": "casino", "x": 100, "y": 347, "description": ["The operator’s player-account and balance systems authorise and record gameplay transactions. In this view’s seamless-wallet model, the operator maintains the player balance and responds to the supplier integration’s balance and transaction requests.", "An accepted stake reduces the relevant available balance; an accepted payout credits it. The response confirms the transaction result and resulting balance. Eligibility, funds and applicable restrictions can prevent a request from being accepted.", "Retries must not debit or credit the same transaction twice. Refunds or rollbacks reverse referenced activity when required. Other integrations use a transfer wallet, so this diagram is an illustrative seamless-wallet arrangement rather than the only casino architecture."]}, "reporting": {"title": "Game reporting", "kind": "process", "x": 300, "y": 347, "description": ["The process of bringing together game activity and accepted wallet transactions to understand play, performance and exceptions. Reports can include stakes, payouts, rounds, active players and results by game or supplier.", "Round and transaction references allow teams to investigate interrupted games, mismatches and player questions. Reports should distinguish attempted activity, accepted transactions, reversals and settled results.", "Stakes minus payouts gives a basic gross gaming result over the reporting period, subject to defined treatment of reversals and other adjustments. It is not the same as profit or player deposits. Observed returns over a sample can differ from a game’s theoretical long-run return."]}, "finance": {"title": "Finance", "kind": "casino", "x": 500, "y": 347, "description": ["The operator’s finance team reconciles gaming results and supplier statements against internal records. It checks the amounts due under provider and aggregator agreements and arranges approved settlement.", "In this view’s aggregator-managed commercial example, Finance pays content fees to the aggregator. The aggregator then settles with each game provider under its separate supplier agreement. These are business-to-business fees, not transfers of player wallet balances.", "A technical connection through an aggregator does not require this billing model. An operator can have a direct studio agreement, with content fees paid directly to the studio and a separate aggregator service fee; invoicing and settlement responsibilities depend on the contracts. In the direct-integration example shown here, Finance pays the provider directly.", "Commercial terms can include revenue-based charges, fixed fees, minimums and other agreed costs. The calculation basis and deductions depend on the contract. Supplier settlement is separate from crediting a player’s win to their casino wallet; reports and supplier records support reconciliation."]}};
const gameBaseLinks = [{"from": "catalogue", "to": "lobby", "label": "Provides enabled games", "d": "M500 144 V179", "annotation": [485, 163, "left"], "data": true}, {"from": "lobby", "to": "launch", "label": "Player selects game", "d": "M438 211 H362", "annotation": [400, 207, "gap"]}, {"from": "launch", "to": "session", "label": "Operator opens game", "d": "M238 211 H162", "annotation": [200, 207, "gap"]}, {"from": "session", "to": "wallet", "label": "Debit / credit requests", "d": "M100 243 V315", "annotation": [114, 278, "right"], "data": true}, {"from": "wallet", "to": "session", "label": "Result & balance", "d": "M75 315 V243", "annotation": [62, 278, "left"], "data": true, "supporting": true}, {"from": "wallet", "to": "reporting", "label": "Recorded transactions", "d": "M162 347 H238", "annotation": [200, 343, "gap"], "data": true}, {"from": "reporting", "to": "finance", "label": "Results & reconciliation", "d": "M362 347 H438", "annotation": [400, 343, "gap"], "data": true}];
const gameRoutes = {"aggregator": [{"from": "provider", "to": "aggregator", "label": "Provider integration", "d": "M162 112 H238", "annotation": [200, 108, "gap"], "data": true}, {"from": "aggregator", "to": "catalogue", "label": "Supplies game information", "d": "M362 112 H438", "annotation": [400, 108, "gap"], "data": true}, {"from": "launch", "to": "aggregator", "label": "Requests launch", "d": "M280 179 V144", "annotation": [268, 163, "left"], "data": true, "supporting": true, "showFor": ["launch"]}, {"from": "aggregator", "to": "launch", "label": "Returns launch URL", "d": "M320 144 V179", "annotation": [332, 163, "right"], "data": true, "supporting": true, "showFor": ["launch"]}, {"from": "finance", "to": "aggregator", "label": "Content fees", "d": "M500 315 V280 H588 V52 H300 V80", "annotation": [440, 47, "above"], "supporting": true, "payment": true}, {"from": "aggregator", "to": "provider", "label": "Provider settlement", "d": "M275 80 V66 H100 V80", "annotation": [180, 62, "above"], "supporting": true, "payment": true, "showFor": ["finance", "aggregator", "provider"]}], "direct": [{"from": "provider", "to": "catalogue", "label": "Supplies game information", "d": "M162 112 H438", "annotation": [300, 108, "above"], "data": true}, {"from": "launch", "to": "provider", "label": "Requests launch", "d": "M280 179 V170 H100 V144", "annotation": [178, 170, "left"], "data": true, "supporting": true, "showFor": ["launch"]}, {"from": "provider", "to": "launch", "label": "Returns launch URL", "d": "M130 144 V152 H320 V179", "annotation": [240, 153, "right"], "data": true, "supporting": true, "showFor": ["launch"]}, {"from": "finance", "to": "provider", "label": "Supplier settlement", "d": "M500 379 V394 H12 V112 H38", "annotation": [300, 389, "above"], "supporting": true, "payment": true}]};

const gameRouteLabels = {aggregator:"Via aggregator",direct:"Direct integration"};
function gameLinks(route) { return [...gameBaseLinks,...gameRoutes[route]]; }
function gamesVisibility(route) { return new Set(gameLinks(route).flatMap(l => [l.from,l.to])); }
function gamesViewer(route,visible,active) {
  if(!visible.has(active)) active=null;
  const focused=l=>[l.from,l.to].includes(active)||l.showFor?.includes(active);
  const links=gameLinks(route).filter(l=>visible.has(l.from)&&visible.has(l.to));
  const related=new Set(links.filter(focused).flatMap(l=>[l.from,l.to]));
  const kind=l=>l.payment?"payment":l.data?"data":"player";
  return `<section class="acquisition-view games-view" aria-label="Casino games diagram">
    <div class="acquisition-heading"><h2>Casino games</h2></div>

    <div class="acquisition-map">
      <svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${Object.entries({player:"#a26729",data:"#397780",payment:"#8c2851"}).map(([k,c])=>`<marker id="games-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="${c}"/></marker>`).join("")}</defs>
      ${links.map(l=>`<path class="acquisition-edge ${kind(l)}${active&&!focused(l)?' muted':''}${l.supporting?' supporting':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#games-${kind(l)}-arrow)"><title>${l.label}</title></path>`).join("")}</svg>
      ${Object.entries(gameParts).filter(([id])=>visible.has(id)).map(([id,n])=>`<button type="button" class="acquisition-node${active&&active!==id&&!related.has(id)?' muted':''}" data-kind="${n.kind}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" data-game="${id}" aria-pressed="${active===id}">${n.title}</button>`).join("")}
      <div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(l=>active&&focused(l)).map(l=>`<span class="acquisition-line-label ${l.annotation[2]} ${kind(l)}" style="--x:${l.annotation[0]/6}%;--y:${100*(l.annotation[1]-38)/362}%">${l.label}</span>`).join("")}</div>
    </div>
    <div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the casino</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="player-key">Selection & launch</li><li class="data-key">Game & wallet data</li><li class="payment-key">Supplier settlement</li></ul></div>
    <p class="games-model-note">Illustrative real-money flow · Seamless wallet · ${route==='aggregator'?'Aggregator-managed settlement':'Direct provider settlement'}</p>
  </section>`;
}
function gamesExplanation(route,active) {
  const n=gameParts[active];
  if(n) return `<h2>${n.title}</h2>${n.description.map(p=>`<p>${p}</p>`).join("")}${active==='lobby'?`<section class="catalogue-examples" aria-label="Explore game types"><h3>Explore game types</h3><div class="game-types-grid">${slotCatalogueEntry()+rouletteCatalogueEntry()+blackjackCatalogueEntry()+baccaratCatalogueEntry()+crashCatalogueEntry()}</div></section>`:''}`;
  return `<h2>From lobby to settled play</h2><p>Supplier game information feeds the operator’s catalogue and then the lobby. A player’s selection triggers the operator’s launch process, which obtains a game URL through the configured integration and opens it for the player. The wallet records accepted stakes and payouts; reporting supports reconciliation.</p><p>${route==='aggregator'?'This route connects providers through an external game aggregator. The commercial example uses aggregator-managed settlement: the operator pays the aggregator, which separately settles with the studios. Direct studio agreements can also coexist with aggregator delivery.':'This route connects the operator directly to a game provider; an aggregator is not required for that integration.'} A casino can use both routes across its portfolio.</p><div class="handoff"><h3>Explore the game flow</h3><p>Select an element to highlight its connections and explanation. Select Game launch &amp; session setup to trace the separate launch request and URL response. Use EXPLORE to compare the two integration routes.</p></div>`;
}


// Sportsbook anatomy and a fictional, fixed-outcome single-bet teaching example.
// Keep the practice bet available for later, with all entry points hidden for now.
const sbPracticeEnabled=false;
const sbParts={
 feed:{title:'Sports Data & Odds Feeds',kind:'external',x:100,y:112,body:["External suppliers provide fixtures, market definitions, prices, and event updates. An odds feed is a data service; it is not the player's betslip or wallet.", "Updates can alter prices or suspend a market. The operator's sportsbook must manage these statuses and cease accepting bets when the market is unavailable."]},
 trading:{title:'Trading & Risk',kind:'casino',x:300,y:112,body:["The trading function determines which markets to offer, the prices to publish, and the level of exposure it will accept. Supplier prices can serve as a reference rather than a directive to accept every bet.", "Limits and risk assessments may vary based on the event, market, player, and current exposure. Trading may adjust prices or suspend markets as new information arises. An accepted ticket logs its own agreed price."]},
 markets:{title:'Markets & Prices',kind:'casino',x:500,y:112,body:["An event refers to the match. A market poses a question about that match, such as who will win in normal time. The selections are the possible answers: Home, Draw, and Away.", "Each selection has a price and an availability status. A decimal price of 2.00 will return twice the stake if that selection wins, including the original stake. Changing a displayed price does not affect an already accepted ticket."]},
 front:{title:'Website & Betslip',kind:'casino',x:500,y:211,body:["The sportsbook displays events, markets, and prices for the player. When a selection is made, it is added to a betslip, where the player can enter a stake and view the potential return.", "A selection in the betslip does not constitute an accepted bet yet, as the sportsbook must still validate the request. If the price changes, the interface will adhere to its established price-change policy; in this case, the player will be prompted to confirm."]},
 acceptance:{title:'Bet Acceptance',kind:'process',x:300,y:211,body:["Acceptance involves checking the market status, current price, player eligibility, limits, and available funds. A request may be rejected or require a revised price; clicking \"Place Bet\" does not guarantee acceptance.", "Once accepted, the sportsbook records the selection, stake, accepted odds, rules, and ticket reference, and debits or reserves the stake through its wallet integration. The ticket remains open until settlement."]},
 wallet:{title:'Platform & Wallet',kind:'casino',x:100,y:211,body:["The player account and wallet offer eligibility and balance services. Both the acceptance and the wallet must confirm that the stake was funded before the ticket is considered accepted.", "A winning return or a void refund will credit the account at settlement. A losing bet does not result in any return. Reattempts must not generate duplicate tickets, stake debits, or payouts. Specific reservation and debit sequences are determined by the platform."]},
 results:{title:'Results Feed',kind:'external',x:100,y:347,body:["A results source provides the necessary information to grade a market. This may encompass scores, official results, or the statistics required for a specific market.", "A live score update may not always be adequate to settle every bet. The settlement system relies on the market’s rules and the relevant result status. Corrections might necessitate a settlement reversal and a new settlement."]},
 settlement:{title:'Ticket Settlement',kind:'process',x:300,y:347,body:["Settlement involves comparing an accepted selection with the outcome according to the market’s rules. A normal-time football result market may differ from one that decides which team qualifies. The latter may include extra time or penalties.", "A winning single pays out the stake multiplied by the accepted decimal odds. A losing single results in zero return. A fully void single will refund the stake. Settlement instructions will credit the wallet and update the ticket. If results are corrected, controlled reconciliation will be needed."]},
 reporting:{title:'Finance & Reporting',kind:'casino',x:500,y:347,body:["Reporting links accepted tickets, stakes, returns, and wallet entries. It is important to differentiate between open exposure and settled results: an unsettled ticket remains a potential liability.", "Finance reconciles ticket settlements, player balances, and supplier statements. The difference between stakes and returns represents a gaming result, which is not equivalent to profit. Data, trading, and platform costs are classified as separate commercial expenses."]}
};
const sbLinks=[
 {from:'feed',to:'trading',d:'M162 112H238',label:'Fixtures & odds',at:[200,107,'gap']},
 {from:'trading',to:'markets',d:'M362 112H438',label:'Prices & limits',at:[400,107,'gap']},
 {from:'markets',to:'front',d:'M500 144V179',label:'Available markets',at:[515,160,'right']},
 {from:'front',to:'acceptance',d:'M438 211H362',label:'Bet request',at:[400,207,'gap'],player:true},
 {from:'acceptance',to:'wallet',d:'M238 211H162',label:'Fund the stake',at:[200,207,'gap']},
 {from:'trading',to:'acceptance',d:'M300 144V179',label:'Risk checks',at:[315,160,'right'],supporting:true},
 {from:'wallet',to:'acceptance',d:'M162 232H238',label:'Funding response',at:[200,242,'above'],supporting:true},
 {from:'acceptance',to:'settlement',d:'M300 243V315',label:'Accepted ticket',at:[315,275,'right']},
 {from:'results',to:'settlement',d:'M162 347H238',label:'Verified outcome',at:[200,343,'gap']},
 {from:'settlement',to:'reporting',d:'M362 347H438',label:'Settled tickets',at:[400,343,'gap']},
 {from:'settlement',to:'wallet',d:'M280 315V280H100V243',label:'Return or refund',at:[150,278,'above'],supporting:true,payment:true}
];
function sportsbookViewer(route,active){
 const focused=l=>l.from===active||l.to===active,links=sbLinks,related=new Set(links.filter(focused).flatMap(l=>[l.from,l.to]));
 const kind=l=>l.payment?'payment':l.player?'player':'data';
 return `<section class="acquisition-view sb-anatomy" aria-label="Sportsbook operator diagram"><div class="acquisition-heading"><h2>Sportsbook</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="sb-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${kind(l)}${l.supporting?' supporting':''}${active&&!focused(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#sb-${kind(l)}-arrow)"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(sbParts).map(([id,n])=>`<button type="button" class="acquisition-node${active&&active!==id&&!related.has(id)?' muted':''}" data-kind="${id==='trading'&&route==='managed'?'external':n.kind}" data-sbnode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${id==='trading'&&route==='managed'?'Managed trading partner':n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(l=>active&&focused(l)).map(l=>`<span class="acquisition-line-label ${l.at[2]} ${kind(l)}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="player-key">Player request</li><li class="data-key">Data & checks</li><li class="payment-key">Wallet return</li></ul></div>${sbPracticeEnabled?'<button type="button" class="slot-primary sb-example-open" data-sbaction="open">Explore a practice bet →</button>':''}</section>`;
}
function sbSources(){return `<details class="slot-source-notes"><summary>Scope & sources</summary><p>This diagram shows one illustrative fixed-odds model. Services can be supplied together or split across vendors. Managed trading changes who performs the work; the operator still needs to govern the customer offer and its integrations.</p></details>`;}
function sportsbookExplanation(route,active){
 if(sbParts[active]){const n=sbParts[active],managed=active==='trading'&&route==='managed';return `<h2>${managed?'Managed trading partner':n.title}</h2>${(managed?['An external partner performs the agreed trading and risk services, rather than the operator staffing the entire function internally. The scope can include prices, market management and exposure decisions.','Its prices and risk responses still connect to the operator’s customer interface, acceptance and wallet services. The exact ownership of ticket acceptance and settlement depends on the contract and platform.']:n.body).map(p=>`<p>${p}</p>`).join('')}${sbPracticeEnabled&&['front','markets','acceptance','settlement'].includes(active)?'<button type="button" class="slot-primary" data-sbaction="open">Explore a practice bet →</button>':''}${sbSources()}`;}
 return `<h2>From Market to Settled Ticket</h2><p>A sportsbook sets prices for bets on sporting events. It accepts bets and settles the resulting tickets. Unlike casino games, the outcome is determined by a sporting event beyond the operator’s control.</p><p>Feeds provide event and market information. Trading manages the offers and exposure. Acceptance checks that the bet and funding meet the requirements. It then records a ticket. Settlement later applies the result and market rules.</p><p>Select an element to explore its connections. Switch between in-house and managed trading to identify which functions are handled externally. ${sbPracticeEnabled?'Open the practice bet to track a ticket from selection to payout. ':''}Please note that no real money is involved.</p>${sbSources()}`;
}
const sbSelections={home:{label:'Northbridge',odds:2},draw:{label:'Draw',odds:3.4},away:{label:'Riverside',odds:3.8}};
const sbMoney=n=>Number(n.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2});
const sbRound=n=>Math.round((n+Number.EPSILON)*100)/100;
function sbState(){return {balance:100,stake:10,selection:null,quote:null,odds:{home:2,draw:3.4,away:3.8},updated:false,suspended:false,reviewOdds:null,phase:'select',ticket:null,last:null,guide:null,count:0,message:'Choose a selection to add it to your betslip.'};}
function sbSettle(s,voided=false){
 if(s.phase!=='accepted')return false;
 const t=s.ticket,won=t.selection==='home',returned=voided?t.stake:won?sbRound(t.stake*t.odds):0;
 s.last={voided,won:!voided&&won,returned,net:sbRound(returned-t.stake)};s.balance=sbRound(s.balance+returned);s.phase='settled';s.message=voided?'Event cancelled · ticket void':won?'Northbridge wins 2–1 · winning ticket':'Northbridge wins 2–1 · losing ticket';return true;
}
function sbAction(s,action,value){
 if(action==='new'){if(s.phase==='accepted')return false;const balance=s.balance,count=s.count;Object.assign(s,sbState(),{balance,count});return true;}
 if(action==='result')return sbSettle(s,s.guide==='void');
 if(action==='prices'){
  if(s.phase==='settled')return false;
  s.updated=!s.updated;s.odds=s.updated?{home:1.85,draw:3.6,away:4.2}:{home:2,draw:3.4,away:3.8};
  s.message=s.phase==='accepted'?'Market prices changed. Your ticket keeps its accepted odds.':'Prices updated. A bet is only locked in when it is accepted.';return true;
 }
 if(action==='suspend'){
  if(s.phase==='settled')return false;s.suspended=!s.suspended;s.message=s.suspended?'Market suspended · no new bets can be accepted.':'Market reopened · bets can be requested again.';return true;
 }
 if(s.phase==='accepted'||s.phase==='settled')return false;
 if(action==='select'&&sbSelections[value]){s.selection=value;s.quote=s.odds[value];s.reviewOdds=null;s.guide=null;s.message='Selection added. Enter a stake, then place your practice bet.';return true;}
 if(action==='stake'){s.stake=Number(value);s.reviewOdds=null;return true;}
 if(action==='guide'){
  if(s.balance<10){s.message='The guided bet needs 10 practice credits.';return true;}
  s.selection='home';s.stake=10;s.odds={home:2,draw:3.4,away:3.8};s.quote=2;s.reviewOdds=null;s.updated=false;s.suspended=false;s.guide=value==='void'?'void':'win';return sbAction(s,'place');
 }
 if(action!=='place'&&action!=='confirm')return false;
 if(s.suspended){s.message='The market is suspended. Your balance has not changed.';return true;}
 if(!s.selection){s.message='Choose Home, Draw or Away first.';return true;}
 if(!Number.isFinite(s.stake)||s.stake<1||s.stake>100||s.stake>s.balance){s.message='Enter 1–100 credits within your available balance.';return true;}
 const current=s.odds[s.selection];
 if((action==='confirm'?s.reviewOdds:s.quote)!==current){s.reviewOdds=current;s.message=`Odds changed from ${s.quote.toFixed(2)} to ${current.toFixed(2)}. Confirm the new odds to place the bet. No stake has been taken.`;return true;}
 s.count++;s.ticket={id:'SB-'+String(s.count).padStart(3,'0'),selection:s.selection,label:sbSelections[s.selection].label,odds:current,stake:s.stake};s.balance=sbRound(s.balance-s.stake);s.phase='accepted';s.last=null;s.reviewOdds=null;s.message='Bet accepted · stake debited · ticket open';return true;
}
function sbPracticeRules(){return `<details class="slot-source-notes"><summary>Market rules & practice example</summary><p>Fictional football fixture: Northbridge v Riverside. One single bet per example, 1–100 practice credits. The Home / Draw / Away market uses the score after 90 minutes plus stoppage time; extra time and penalties are excluded. The fixed teaching result is Northbridge 2–1 Riverside.</p><p>Winning return = stake × accepted decimal odds, including stake. A losing single returns zero. The cancelled-event guide fully voids this single and refunds its stake under this example’s rules. Actual cancellation, postponement, cash-out and correction policies depend on the operator and market. No accumulators, live betting or early cash-out are included.</p><p>Update prices and Suspend market are teaching controls, not live feeds. Price changes before acceptance require confirmation here. Accepted tickets retain their recorded price under the example’s rules. Offered odds are not guaranteed probabilities or a prediction of the result. No real money is involved.</p></details>`;}
function sbPracticeExplanation(s){
 if(s.phase==='accepted')return `<h2>Bet Accepted · ${s.ticket.id}</h2><p>You backed ${s.ticket.label} with ${sbMoney(s.ticket.stake)} credits at ${s.ticket.odds.toFixed(2)}. The sportsbook checked the request, funded the stake and recorded an accepted ticket. Your available balance is now ${sbMoney(s.balance)} credits.</p><p>The ticket is still open. A winning return would be ${sbMoney(s.ticket.stake)} × ${s.ticket.odds.toFixed(2)} = ${sbMoney(s.ticket.stake*s.ticket.odds)} credits, including your stake. Nothing has been paid out yet.</p><p>Try Update prices: the market price can change while your ticket keeps its accepted odds. Then choose ${s.guide==='void'?'Show cancellation':'Show match result'} to settle the ticket.</p>${sbPracticeRules()}`;
 if(s.phase==='settled'){
  const t=s.ticket,r=s.last;
  if(r.voided)return `<h2>Ticket Voided · Stake Returned</h2><p>You backed ${t.label} with ${sbMoney(t.stake)} credits at ${t.odds.toFixed(2)}. The event was cancelled, and this example’s rules void the bet rather than treating it as a win or a loss.</p><p>Your ${sbMoney(t.stake)}-credit stake was returned in full. Your net result is zero and your available balance is ${sbMoney(s.balance)} credits. The accepted odds do not multiply a void refund.</p>${sbPracticeRules()}`;
  return `<h2>${r.won?'Winning Ticket':'Losing Ticket'} · Northbridge 2–1</h2><p>You backed ${t.label} at ${t.odds.toFixed(2)}. The match finished Northbridge 2–1 Riverside after normal time. ${r.won?'Your selection won.':t.selection==='draw'?'The match was not a draw, so your selection lost.':'Riverside did not win, so your selection lost.'}</p><p>${r.won?`The sportsbook settled your accepted ticket at ${t.odds.toFixed(2)}, returning ${sbMoney(t.stake)} × ${t.odds.toFixed(2)} = ${sbMoney(r.returned)} credits. This includes your original ${sbMoney(t.stake)}-credit stake, giving you a net gain of <strong>+${sbMoney(r.net)} credits</strong>.`:`The ${sbMoney(t.stake)}-credit stake was already taken when the ticket was accepted. A losing bet returns zero, so your net loss is <strong>${sbMoney(t.stake)} credits</strong>.`}</p><p>Settlement credited ${sbMoney(r.returned)} credits to the wallet and closed the ticket. Your available balance is now ${sbMoney(s.balance)} credits.</p>${sbPracticeRules()}`;
 }
 if(s.reviewOdds!==null)return `<h2>Price Changed · Confirm Before Betting</h2><p>You selected ${sbSelections[s.selection].label} at ${s.quote.toFixed(2)}, but the current price is ${s.reviewOdds.toFixed(2)}. Your bet has not been accepted and no stake has been taken.</p><p>Review the new potential return, then confirm the new odds or choose another selection. This example does not silently accept a changed price.</p>${sbPracticeRules()}`;
 return `<h2>Inside a Sports Bet</h2><p>The event is Northbridge v Riverside. The market asks who wins in normal time, with three selections: Northbridge, Draw or Riverside. These are fictional teams and fixed teaching odds.</p><p>Choose a selection and enter a stake. At decimal odds of 2.00, a 10-credit winning bet returns 20 credits: 10 back from the stake and 10 in profit. The bet only exists once the sportsbook accepts it.</p><p>Use a guided bet to move directly to an accepted ticket, then reveal the result or cancellation. The operator diagram explains the services working behind these steps.</p>${sbPracticeRules()}`;
}
function sbPitch(s){const final=s.phase==='settled',cancelled=final&&s.last.voided;return `<svg class="sb-pitch" viewBox="0 0 560 210" role="img" aria-label="${cancelled?'Fictional football event cancelled':final?'Final score: Northbridge 2, Riverside 1':'Fictional Northbridge versus Riverside football fixture'}"><defs><linearGradient id="sb-stadium" x2="0" y2="1"><stop stop-color="#16372f"/><stop offset="1" stop-color="#0b221d"/></linearGradient><linearGradient id="sb-turf" x2="0" y2="1"><stop stop-color="#558567"/><stop offset="1" stop-color="#2a5743"/></linearGradient></defs><rect width="560" height="210" rx="12" fill="url(#sb-stadium)"/><g fill="#b8cbb5" opacity=".18">${Array.from({length:32},(_,i)=>`<circle cx="${18+i*17}" cy="${18+(i%3)*8}" r="2"/>`).join('')}</g><path d="M100 74H460L535 201H25Z" fill="url(#sb-turf)" stroke="#acc4a1" stroke-opacity=".35"/><g fill="none" stroke="#e5edcf" stroke-width="1.2" opacity=".65"><path d="M116 84H444L506 191H54ZM280 84V191"/><ellipse cx="280" cy="131" rx="37" ry="18"/><path d="M110 105H154L143 166H71M450 105H406L417 166H489"/><path d="M98 124H123L117 148H85M462 124H437L443 148H475"/></g><g>${[[180,110,0],[151,154,0],[249,171,0],[324,106,1],[368,145,1],[426,170,1]].map(([x,y,away])=>`<ellipse cx="${x+2}" cy="${y+5}" rx="10" ry="4" fill="#092d20" opacity=".35"/><circle cx="${x}" cy="${y}" r="7" fill="${away?'#d9b979':'#d7e9d2'}" stroke="${away?'#8c6e39':'#7ea18b'}" stroke-width="2"/>`).join('')}<circle cx="282" cy="136" r="3" fill="#fff8df"/></g><rect x="173" y="12" width="214" height="44" rx="8" fill="#102a22" stroke="#69836b" stroke-opacity=".5"/><text x="280" y="30" text-anchor="middle" fill="#b9cbb4" font-family="Poppins,sans-serif" font-size="8" letter-spacing="1.5">${cancelled?'CANCELLED':final?'FULL TIME':'FICTIONAL FIXTURE · PRE-MATCH'}</text><text x="280" y="48" text-anchor="middle" fill="#f4ecd4" font-family="Poppins,sans-serif" font-weight="600" font-size="17">${cancelled?'—':final?'2 : 1':'N : R'}</text></svg>`;}
function sbPracticeViewer(s){
 const open=s.phase==='accepted',final=s.phase==='settled',locked=open||final,current=s.selection?s.odds[s.selection]:null,price=s.reviewOdds??s.quote;
 return `<section class="slot-example sb-example" aria-label="Sportsbook practice bet"><div class="sample-heading"><button type="button" class="sample-back" data-sbaction="close">← Back to sportsbook</button><button type="button" class="sample-close" data-sbaction="close" aria-label="Close practice bet">×</button></div><div class="sample-title"><h2>A Sports Bet</h2></div><div class="sb-book"><div class="r-game-heading"><strong>Northbridge v Riverside</strong><span>Fictional football · Practice credits</span></div>${sbPitch(s)}<div class="sb-market-title"><strong>Match result · Normal time</strong><span>${final?'Closed':s.suspended?'Suspended':'Open'}</span></div><div class="sb-odds" role="group" aria-label="Choose a match result">${Object.entries(sbSelections).map(([id,n])=>`<button type="button" data-sbaction="select" data-sbvalue="${id}" aria-pressed="${s.selection===id}" ${locked||s.suspended?'disabled':''}><span>${id==='home'?'1 · ':id==='away'?'2 · ':'X · '}${n.label}</span><strong>${s.odds[id].toFixed(2)}</strong></button>`).join('')}</div><div class="sb-status" role="status">${s.message}</div>${locked?`<div class="sb-ticket"><div><span>${s.ticket.id} · ${final?'Settled':'Accepted'}</span><strong>${s.ticket.label}</strong></div><dl><div><dt>Accepted odds</dt><dd>${s.ticket.odds.toFixed(2)}</dd></div><div><dt>Stake</dt><dd>${sbMoney(s.ticket.stake)}</dd></div><div><dt>${final?'Return':'Potential return'}</dt><dd>${sbMoney(final?s.last.returned:s.ticket.stake*s.ticket.odds)}</dd></div></dl></div><div class="sb-submit"><button type="button" data-sbaction="${final?'new':'result'}">${final?'New practice bet':s.guide==='void'?'Show cancellation':'Show match result'}</button></div>`:`<div class="sb-betslip"><div><span>Betslip · Single</span><strong>${s.selection?sbSelections[s.selection].label:'Choose a selection'}</strong><small>${price!==null?'Decimal odds '+price.toFixed(2):'Home, Draw or Away'}</small></div><label>Stake<input id="sb-stake" type="number" min="1" max="100" step="1" value="${s.stake}" aria-label="Sportsbook stake in practice credits"/></label><div class="sb-potential"><span>Potential return</span><strong id="sb-potential">${price!==null&&Number.isFinite(s.stake)&&s.stake>=1?sbMoney(s.stake*price):'—'}</strong></div></div><div class="sb-submit"><button type="button" data-sbaction="${s.reviewOdds!==null?'confirm':'place'}" ${!s.selection||s.suspended?'disabled':''}>${s.reviewOdds!==null?'Accept '+s.reviewOdds.toFixed(2)+' & place bet':'Place practice bet'}</button></div>`}<div class="sb-controls"><span>Explore market changes:</span><button type="button" data-sbaction="prices" ${final?'disabled':''}>Update prices</button><button type="button" data-sbaction="suspend" ${final?'disabled':''}>${s.suspended?'Reopen market':'Suspend market'}</button></div><div class="r-bank"><div><span>Available balance</span><strong>${sbMoney(s.balance)}</strong></div><div><span>Ticket status</span><strong>${final?'Settled':open?'Open':'Not placed'}</strong></div><div><span>Last return</span><strong>${s.last?sbMoney(s.last.returned):'—'}</strong></div></div></div><div class="bj-guides"><span>Guided bets:</span><button type="button" data-sbaction="guide" data-sbvalue="win" ${locked?'disabled':''}>Win at 2.00</button><button type="button" data-sbaction="guide" data-sbvalue="void" ${locked?'disabled':''}>Voided bet</button></div><p class="slot-example-note">Fixed teaching fixture and result · No real money</p></section>`;
}

// Payments anatomy: payment instructions, status updates and funds are distinct flows.
function paymentModel(mode){
 const withdrawal=mode==='withdrawal';
 const nodes={
  player:{title:'Player',kind:'external',x:100,y:112,body:withdrawal?['The player requests a withdrawal from their available balance and chooses an eligible destination. A request is not the same as money arriving in their bank account or wallet.','The cashier shows the withdrawal’s progress. A pending payment must be tracked to its outcome before the player is told that it has completed.']:['The player chooses a deposit method and amount in the cashier. Depending on the method, they may need to approve the payment with their bank or payment app.','Submitting the request does not guarantee a successful deposit. It can be declined, cancelled or left pending while confirmation is awaited.']},
  cashier:{title:'Cashier',kind:'casino',x:300,y:112,body:withdrawal?['The cashier presents the withdrawal methods and destinations available to this player. It captures the amount and starts a withdrawal request with a reference that can be tracked.','It shows the player’s available and pending amounts. A request should not be presented as paid merely because it was submitted or approved internally.']:['The cashier is the operator’s customer-facing deposit area. It presents the methods available for the player, amount, currency and market, then passes the chosen payment to the payment system.','A browser redirect or a success page is not sufficient evidence to credit the account. The operator needs the appropriate payment status from its payment integration.']},
  routing:{title:'Payment routing',kind:'casino',x:500,y:112,body:withdrawal?['Payment routing sends an approved withdrawal to an appropriate payout provider and method. It uses the destination, currency, availability and agreed operating rules.','A provider timeout does not prove that nothing was sent. Before retrying or choosing another route, the system must establish the first request’s status to avoid paying twice.']:['Payment routing selects the provider and processing route for the deposit. Availability, method, currency, cost and configured rules can influence that choice.','An operator can use one provider or several, with routing built into its platform or supplied by a specialist. Retrying an uncertain request requires care: a timeout does not prove that the original payment failed.']},
  provider:{title:withdrawal?'Payout provider':'Payment provider',kind:'external',x:500,y:211,body:withdrawal?['The payout provider accepts the operator’s payment instruction and connects it to the relevant bank, card or payment network. Its processing balance may need to be funded before the payout can be sent.','Received, approved or sent can be intermediate states. The provider supplies further status updates, and a payout can fail or be returned. Provider terminology and available delivery confirmation vary by method.']:['The payment provider connects the operator to payment methods and their processing services. Depending on the arrangement, a supplier may combine gateway, processing and acquiring functions.','Card payments can pass through authorisation, capture and settlement. Other methods work differently. The provider reports the outcome so the operator can decide whether the deposit qualifies for a wallet credit.']},
  rails:{title:'Banks & payment rails',kind:'external',x:500,y:347,body:withdrawal?['Banks and payment networks carry funds towards the player’s destination. A card payout, bank transfer and e-wallet payout do not share one universal delivery process.','A payment can be delayed, rejected or returned after it was initially sent. The operator needs to distinguish provider acceptance from the best available evidence of delivery to the recipient.']:['Banks, card networks and other payment systems authorise or move the underlying funds. The institutions involved depend on the payment method and provider arrangement.','An approved payment and cash settled to the operator are different events. Real funds may pass through provider or acquirer balances before reaching the operator’s bank account.']},
  wallet:{title:'Platform & Wallet',kind:'casino',x:100,y:211,body:withdrawal?['The wallet checks the withdrawable balance and reserves or debits the requested amount so it cannot also be spent. The exact ledger sequence depends on the platform.','A confirmed failure or cancellation needs a controlled release or reversal. An uncertain payout should be investigated before reserved funds are released, so the player is not credited while the payment may still arrive.']:['The wallet records the player’s deposit when the payment meets the operator’s confirmation policy. This increases the balance available for play; it does not mean the same cash has already reached the operator’s bank.','Each accepted deposit must produce one wallet credit. Repeated notifications or retries must not add the money again. Refunds and payment reversals need their own linked accounting entries.']},
  status:{title:withdrawal?'Withdrawal checks':'Payment confirmation',kind:'process',x:300,y:211,body:withdrawal?['The withdrawal is checked against the account, destination, available funds and applicable risk and compliance requirements. Straightforward requests may pass automatically; others may need review.','An approved request can then proceed to the payout route. Internal approval is not a delivery confirmation. Provider status updates later determine whether the payment completed, failed or was returned.']:['The operator receives and validates the payment status, often through a server notification. It matches the reference, account, amount and currency before updating its own payment record.','A pending or uncertain request remains unresolved until the required confirmation arrives. Notifications can be repeated or arrive out of order, so the system must prevent duplicate or incorrect wallet updates.']},
  treasury:{title:'Treasury & settlement',kind:'casino',x:300,y:347,body:withdrawal?['Treasury ensures that the bank accounts or provider balances funding withdrawals have sufficient cash. The player’s wallet balance is an accounting record, not itself a bank transfer.','Outgoing funds, provider fees and returned payouts must be tracked separately. Moving money between the operator’s own accounts funds the payment operation; it is not another player withdrawal.']:['Treasury tracks the operator’s bank accounts, provider balances and cash awaiting settlement. The amount and timing received can reflect processing fees, reserves, refunds and disputes.','A player may already be playing with a credited deposit while the related cash is still awaiting settlement. Treasury manages that timing difference and the liquidity needed to support withdrawals.']},
  finance:{title:'Finance & reconciliation',kind:'casino',x:100,y:347,body:['Finance compares internal payment records and wallet entries with provider reports and bank statements. References, amounts, currencies, fees and statuses connect the records.','Unmatched deposits, missing credits, duplicate events, failed payouts and returned funds become exceptions to resolve. A deposit is money added to a player account, not gaming revenue; a withdrawal is not the same as a game payout.']}
 };
 const common=[
  {id:'request',from:'player',to:'cashier',d:'M162 112H238',label:withdrawal?'Withdrawal request':'Deposit request',at:[200,107,'gap'],kind:'player',body:withdrawal?'The player submits an amount and destination. The cashier creates a request; it has not yet sent funds.':'The player chooses a method and amount. The cashier starts the deposit request; the account has not yet been credited.'},
  {id:'route',from:'routing',to:'provider',d:'M500 144V179',label:withdrawal?'Payout instruction':'Payment instruction',at:[515,160,'right'],kind:'data',body:withdrawal?'The approved withdrawal is sent to the selected payout provider. A reference identifies the instruction and prevents retries from creating another payout.':'The payment system sends the chosen provider a request with the payment details and reference. This is an instruction, not proof that funds have arrived.'},
  {id:'processing',from:'provider',to:'rails',d:'M500 243V315',label:withdrawal?'Send payout':'Process payment',at:[515,278,'right'],kind:'data',body:withdrawal?'The payout provider instructs the appropriate bank or payment network. Processing and delivery follow the selected method’s lifecycle.':'The provider connects to the relevant payment method and financial institutions. Card authorisation, for example, is distinct from later capture and settlement.'},
  {id:'walletledger',from:'wallet',to:'finance',d:'M100 243V315',label:'Wallet entries',at:[85,278,'left'],kind:'data',body:'The wallet supplies the accounting entries linked to this payment. Finance compares them with payment records and external statements.'},
  {id:'statements',from:'treasury',to:'finance',d:'M238 347H162',label:'Statements & fees',at:[200,343,'gap'],kind:'data',body:withdrawal?'Payout statements identify amounts sent, fees and returned funds. Finance matches them to the original withdrawals and wallet records.':'Bank and provider balances, settlement statements and fees are compared with the operator’s ledger. The amount received can differ from a gross deposit because of fees or other adjustments.'}
 ];
 const deposit=[
  {id:'cashierroute',from:'cashier',to:'routing',d:'M362 112H438',label:'Chosen method',at:[400,107,'gap'],kind:'data',body:'The cashier passes the deposit request to the payment route configured for this method, player and currency.'},
  {id:'confirmation',from:'provider',to:'status',d:'M438 211H362',label:'Payment status',at:[400,207,'gap'],kind:'data',body:'The payment provider supplies its processing result. The operator validates the status and payment details rather than relying solely on the player’s browser.'},
  {id:'credit',from:'status',to:'wallet',d:'M238 211H162',label:'Credit balance',at:[200,207,'gap'],kind:'data',body:'Once the required payment confirmation is established, the wallet records one deposit credit. This updates the player balance; bank settlement is tracked separately.'},
  {id:'funds',from:'rails',to:'treasury',d:'M438 347H362',label:'Funds settlement',at:[400,343,'gap'],kind:'payment',body:'The underlying cash settles into operator bank or provider balances through the payment arrangement. That can happen after the player’s wallet has been credited.'},
  {id:'paymentrecords',from:'status',to:'finance',d:'M280 243V280H130V315',label:'Payment record',at:[205,278,'above'],kind:'data',supporting:true,body:'Finance receives the internal payment record and its reference, then reconciles it against the wallet credit and the provider’s settlement information.'}
 ];
 const payouts=[
  {id:'delivery',from:'rails',to:'player',d:'M562 347H588V52H100V80',label:'Funds delivered',at:[330,51,'above'],kind:'payment',supporting:true,body:'The player receives funds through their eligible bank account, card or payment wallet. Delivery status and timing depend on the method; provider acceptance alone is not the same as confirmed receipt.'},
  {id:'reserve',from:'cashier',to:'wallet',d:'M280 144V160H100V179',label:'Reserve funds',at:[185,159,'above'],kind:'data',body:'The withdrawal request checks and reserves or debits the withdrawable amount through the wallet. It must no longer be simultaneously available for play.'},
  {id:'review',from:'wallet',to:'status',d:'M162 211H238',label:'Funded request',at:[200,207,'gap'],kind:'data',body:'The wallet provides the funding result. The request proceeds through account, destination and applicable risk and compliance checks before release.'},
  {id:'approve',from:'status',to:'routing',d:'M320 179V160H500V144',label:'Approved request',at:[410,159,'above'],kind:'data',body:'An approved withdrawal is released to the payout route. Approval authorises sending it; it is not evidence that the player has received the money.'},
  {id:'funds',from:'treasury',to:'rails',d:'M362 347H438',label:'Payout funds',at:[400,343,'gap'],kind:'payment',body:'Funds are sent from the operator’s bank or provider balance towards the player’s payment destination. The exact path depends on the provider and method.'},
  {id:'payoutstatus',from:'provider',to:'status',d:'M438 211H362',label:'Payout status',at:[400,207,'gap'],kind:'data',supporting:true,body:'The provider reports progress, failure or return. The operator updates the withdrawal record and performs any required wallet correction once the outcome is established.'},
  {id:'release',from:'status',to:'wallet',d:'M238 232H162',label:'Complete or reverse',at:[200,242,'above'],kind:'data',supporting:true,body:'A completed withdrawal finalises the ledger entries. A confirmed cancellation or failure can release reserved funds or reverse a debit; an uncertain status needs investigation first.'},
  {id:'paymentrecords',from:'status',to:'finance',d:'M280 243V280H130V315',label:'Withdrawal record',at:[205,278,'above'],kind:'data',supporting:true,body:'The withdrawal record is reconciled with the wallet reservation or debit and the provider’s outgoing payment. Returns and fees are matched to their original references.'}
 ];
 return {nodes,links:[...common,...(withdrawal?payouts:deposit)]};
}
function paymentsViewer(mode,active,edge){
 const m=paymentModel(mode),focus=l=>active?l.from===active||l.to===active:edge?l.id===edge:false;
 const links=m.links;
 const related=new Set(links.filter(focus).flatMap(l=>[l.from,l.to]));if(active)related.add(active);
 const dim=!!(active||edge);
 return `<section class="acquisition-view pm-anatomy" aria-label="Payments operator diagram"><div class="acquisition-heading"><h2>Payments</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="pm-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${l.kind}${l.supporting?' supporting':''}${dim&&!focus(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#pm-${l.kind}-arrow)"><title>${l.label}</title></path>`).join('')}</svg><svg class="acquisition-lines pm-connection-targets" viewBox="0 38 600 362" preserveAspectRatio="none" aria-label="Payment connections">${links.map(l=>`<path class="acquisition-edge pm-hit" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" data-pmedge="${l.id}" role="button" tabindex="0" aria-label="${l.label}" aria-pressed="${edge===l.id}"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(m.nodes).map(([id,n])=>`<button type="button" class="acquisition-node${dim&&!related.has(id)?' muted':''}" data-kind="${n.kind}" data-pmnode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(focus).map(l=>`<span class="acquisition-line-label ${l.kind} ${l.at[2]}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="player-key">Player request</li><li class="data-key">Instructions & status</li><li class="payment-key">Movement of funds</li></ul></div></section>`;
}
function paymentsExplanation(mode,active,edge){
 const m=paymentModel(mode),l=m.links.find(l=>l.id===edge);
 if(l)return `<h2>${l.label}</h2><p>${l.body}</p><p>This connection runs from ${m.nodes[l.from].title} to ${m.nodes[l.to].title}. Select either element to explore its role in the payment.</p>`;
 const n=m.nodes[active];if(n)return `<h2>${n.title}</h2>${n.body.map(p=>`<p>${p}</p>`).join('')}`;
 return mode==='withdrawal'?`<h2>From Withdrawal Request to Paid Funds</h2><p>A withdrawal moves money from the operator back to the player. The request begins in the cashier, the wallet reserves or debits the amount, and the request passes the required checks before being sent to a payout provider.</p><p>Internal approval and provider acceptance do not necessarily mean that the player has received the money. The payment record must follow the provider’s progress, including failures and returned funds, while Finance reconciles the payout against the wallet and cash records.</p><p>Select an element or connection to explore its role. Switch to Deposits to follow money entering the player account.</p>`:`<h2>From Deposit to Available Balance</h2><p>A deposit starts in the cashier, where the player chooses a payment method and amount. The operator routes the request to a provider, validates the payment confirmation and credits the player’s wallet when its confirmation requirements are met.</p><p>The wallet balance and the operator’s cash are separate records. A deposit can become available for play before the related funds settle to the operator. Finance compares payment records, wallet entries and external statements to resolve the differences.</p><p>Select an element or connection to explore its role. Switch to Withdrawals to follow the process of returning money to the player.</p>`;
}

function platformModel(mode){
 const wallet=mode==='wallet';
 if(!wallet)return {nodes:{
  player:{title:'Player',kind:'external',x:100,y:112,body:['The player signs in through the operator’s website or app. Their account connects the session to a persistent player record rather than creating a new identity every time they visit.','Being able to sign in does not automatically mean every action is permitted. Depositing, playing, claiming a bonus and withdrawing can each require further checks.']},
  front:{title:'Website or app',kind:'casino',x:300,y:112,body:['The operator’s customer interface handles sign-in and presents the account, balances and available products. It asks the platform to perform actions and displays the response.','A hidden button is not enough to enforce a restriction. The systems handling the action must check permission too, so a blocked request cannot proceed through another route.']},
  account:{title:'Player account (PAM)',kind:'casino',x:500,y:112,body:['Player account management keeps the player’s account record, identifiers, contact details, preferences and relevant status information. It connects activity across the operator’s products and services.','Verification outcomes, account restrictions and other controls need to be available to the systems that use them. PAM coordinates these records; the underlying checks may be performed by other operator teams or suppliers.']},
  session:{title:'Authentication & sessions',kind:'process',x:500,y:211,body:['Authentication establishes which account is signing in. Session management keeps subsequent requests associated with that account and checks that the session is still valid.','A session can expire or be revoked. Product access still needs the current account and restriction checks; a valid sign-in alone is not permission for every transaction.']},
  permission:{title:'Access & permissions',kind:'process',x:300,y:211,body:['The platform decides whether the requested action is allowed for this account and context. It combines the account status, session and applicable product or account restrictions.','The decision may allow the action, block it or require another step. Permission to open a product is separate from accepting a particular wager or confirming a payment.']},
  products:{title:"Casino, Sports & Cashier",kind:'casino',x:100,y:211,body:["The casino, sportsbook, and cashier use shared account services. These services identify players and check which actions they can take. Integrations maintain the account and session context required by each product.", "Each product retains its specific responsibilities. Game systems determine outcomes. The sportsbook accepts tickets and settles them. Payment systems handle deposits and withdrawals. The platform links these services."]},
  controls:{title:"Account Controls",kind:'casino',x:500,y:347,body:["Account controls set restrictions and limits which must be followed when taking relevant actions. Examples include account blocks, product restrictions, or applicable deposit or spending limits.", "Compliance and responsible gambling processes may modify these controls. The platform must ensure that any effective changes are communicated to the systems enforcing them, including actions requested during an active session."]},
  history:{title:'Account activity & audit',kind:'casino',x:300,y:347,body:['The activity record connects sign-ins, account changes, permission decisions and product activity to the player account. References and timestamps help explain what happened and in what order.','Access to these records should be controlled. A support investigation needs an accurate history; it should not depend only on the current screen or the latest account status.']},
  operations:{title:'Support & back office',kind:'casino',x:100,y:347,body:['Authorised staff use the back office to review accounts, investigate activity and carry out actions within their assigned permissions. Support may need to explain a blocked action or refer a case to another team.','Changes need a record of who made them and why. Access to a back-office screen should not imply unlimited permission to change player details, restrictions or balances.']}
 },links:[
  {id:'signin',from:'player',to:'front',d:'M162 112H238',label:'Sign-in request',at:[200,107,'gap'],kind:'player',body:'The player supplies sign-in details through the website or app. The request must be authenticated before a session is issued.'},
  {id:'accountlookup',from:'front',to:'account',d:'M362 112H438',label:'Account lookup',at:[400,107,'gap'],kind:'data',body:'The interface uses account services to identify the relevant player record and obtain the context needed for the request.'},
  {id:'session',from:'account',to:'session',d:'M500 144V179',label:'Account context',at:[515,160,'right'],kind:'data',body:'Authentication and session services associate the sign-in with the player account. The implementation may combine these services or use a separate identity system.'},
  {id:'sessioncheck',from:'session',to:'permission',d:'M438 211H362',label:'Valid session',at:[400,207,'gap'],kind:'data',body:'The permission check receives the identity and session context. It must still evaluate the requested action against current account and product restrictions.'},
  {id:'permission',from:'permission',to:'products',d:'M238 211H162',label:'Allow or block',at:[200,207,'gap'],kind:'data',body:'The platform returns whether the action is permitted. A product must enforce the decision rather than relying only on what the interface displays.'},
  {id:'controls',from:'controls',to:'permission',d:'M500 315V280H300V243',label:'Restrictions & limits',at:[400,278,'above'],kind:'data',body:'Current account controls inform the permission decision. Changes must take effect in the relevant services, including requests made after a player has already signed in.'},
  {id:'activity',from:'products',to:'history',d:'M120 243V280H300V315',label:'Product activity',at:[205,278,'above'],kind:'data',body:'Product activity is connected back to the account so teams can trace the player’s actions across services. Product records and financial ledger entries retain their own references.'},
  {id:'sessionaudit',from:'session',to:'history',d:'M480 243V268H320V315',label:'Sign-in history',at:[400,266,'above'],kind:'data',supporting:true,body:'Authentication and session events contribute to the account history, including failed attempts, session creation or revocation where recorded.'},
  {id:'review',from:'history',to:'operations',d:'M238 347H162',label:'Case history',at:[200,343,'gap'],kind:'data',body:'Authorised staff review the history to investigate a player question or account issue, with access limited to what their role allows.'},
  {id:'changes',from:'operations',to:'account',d:'M38 347H12V52H500V80',label:'Authorised changes',at:[300,51,'above'],kind:'data',supporting:true,body:'Permitted back-office actions update the account through controlled processes. The operator records the staff identity, action and reason.'}
 ]};
 return {nodes:{
  products:{title:'Products & payments',kind:'casino',x:100,y:112,body:['Casino integrations, the sportsbook and payment services request balance changes for accepted activity. Deposits, wagers, returns and withdrawals represent different transaction types.','A request needs enough context to identify the player, currency, amount and original activity. The wallet records financial effects; it does not decide the sporting result or generate a game outcome.']},
  api:{title:'Wallet API',kind:'casino',x:300,y:112,body:['The wallet interface receives authorised balance queries and transaction requests from connected services. It validates the request and identifies whether the same operation has already been processed.','A repeated request must not debit or credit the account twice. A rejected request and an accepted transaction need clear responses so the caller can resolve a retry without guessing.']},
  checks:{title:'Balance & rules checks',kind:'process',x:500,y:112,body:['Before a new balance-changing transaction is accepted, the wallet checks the relevant account, currency, funds and applicable rules. A displayed total may include money that is reserved or restricted.','Concurrent requests must not spend the same available funds twice. Checks and the resulting financial update need to remain consistent even when several products act at the same time.']},
  ledger:{title:'Transaction ledger',kind:'casino',x:500,y:211,body:['The ledger records accepted debits, credits and related adjustments with their references. It connects a financial entry to the deposit, wager, ticket, withdrawal or correction that caused it.','Corrections need traceable entries linked to the original activity. Silently replacing a balance would make it difficult to reconstruct why the player has that amount.']},
  balances:{title:'Balances & reservations',kind:'casino',x:300,y:211,body:['The platform maintains the balance available for the requested action. Cash, bonus funds and reserved amounts may have different uses, so the total shown to a player is not necessarily fully spendable or withdrawable.','A reservation prevents the same amount being used elsewhere while an operation is pending. Completion, release and reversal must keep the balances consistent with the recorded transaction history.']},
  response:{title:'Transaction response',kind:'process',x:100,y:211,body:['The wallet tells the requesting service whether the operation was accepted or rejected and returns the appropriate reference and balance information. The product uses this response to continue or stop its own flow.','A lost response is not proof that no transaction occurred. The caller must resolve the original operation through the agreed retry or status process before creating a different financial effect.']},
  audit:{title:'Reconciliation & support',kind:'casino',x:100,y:347,body:['Reconciliation compares wallet entries with product transactions and payment records. Teams use the shared references to find missing returns, duplicate requests, unsettled activity and other mismatches.','Support can then explain the player’s balance using the actual entries. A confirmed discrepancy requires a controlled correction with an audit trail, rather than an unexplained manual balance change.']},
  recovery:{title:'Reversals & recovery',kind:'process',x:300,y:347,body:['Recovery resolves interrupted or corrected transactions. Depending on the operation, it may confirm the existing result, release a reservation or create a reversal linked to the original entry.','A rollback is not an ordinary new win or deposit. The system must recognise repeated recovery requests and already-reversed transactions so a correction does not credit or debit the account again.']},
  bonus:{title:'Bonus rules',kind:'casino',x:500,y:347,body:['Bonus rules determine how promotional funds may be used and how qualifying activity affects them. The wallet needs the applicable funding rules when a transaction can use both cash and bonus balances.','Promotional value is not automatically withdrawable cash. Restrictions, conversion and expiry depend on the offer’s terms, and any resulting balance changes need to be recorded.']}
 },links:[
  {id:'request',from:'products',to:'api',d:'M162 112H238',label:'Transaction request',at:[200,107,'gap'],kind:'data',body:'A connected service submits a balance query or financial operation with the player, currency, amount and transaction references needed to process it.'},
  {id:'validation',from:'api',to:'checks',d:'M362 112H438',label:'Validate request',at:[400,107,'gap'],kind:'data',body:'The wallet validates the request, recognises duplicates and applies the checks relevant to a new operation. Replays must not create another financial update.'},
  {id:'record',from:'checks',to:'ledger',d:'M500 144V179',label:'Record once',at:[515,160,'right'],kind:'data',body:'An accepted transaction is recorded with its reference. The checks and recording must prevent two concurrent requests from using the same funds.'},
  {id:'balances',from:'ledger',to:'balances',d:'M438 211H362',label:'Update balances',at:[400,207,'gap'],kind:'data',body:'Accepted entries update the relevant cash, bonus or reserved amounts. The resulting balance must remain consistent with the ledger.'},
  {id:'response',from:'balances',to:'response',d:'M238 211H162',label:'Result & balance',at:[200,207,'gap'],kind:'data',body:'The wallet returns the transaction result and the appropriate balance information. An accepted financial entry is distinct from a product’s game outcome or ticket result.'},
  {id:'return',from:'response',to:'products',d:'M100 179V144',label:'Accepted or rejected',at:[85,160,'left'],kind:'data',supporting:true,body:'The connected product receives the wallet result. A retry of the same operation must resolve to the recorded result rather than apply a second debit or credit.'},
  {id:'bonus',from:'bonus',to:'checks',d:'M562 347H588V112H562',label:'Funding rules',at:[585,268,'left'],kind:'data',supporting:true,body:'The transaction checks apply the offer’s rules to determine which balance can fund the action and how bonus-related activity should be recorded.'},
  {id:'original',from:'ledger',to:'recovery',d:'M480 243V280H300V315',label:'Original reference',at:[400,278,'above'],kind:'data',body:'Recovery locates the original financial entry and its status before deciding whether an adjustment is needed. A timeout alone is not evidence that the entry is missing.'},
  {id:'recovery',from:'recovery',to:'api',d:'M280 315V280H210V160H300V144',label:'Linked correction',at:[210,275,'left'],kind:'data',supporting:true,body:'A required correction is processed as a referenced operation through the wallet. Duplicate recovery requests must not apply the correction more than once.'},
  {id:'reservation',from:'balances',to:'recovery',d:'M300 243V315',label:'Resolve reservation',at:[315,278,'right'],kind:'data',supporting:true,body:'A pending reservation is completed or released once the operation’s status is established. An uncertain payment or wager needs investigation before funds are made available again.'},
  {id:'audit',from:'ledger',to:'audit',d:'M500 243V268H100V315',label:'Ledger entries',at:[210,266,'above'],kind:'data',supporting:true,body:'The ledger supplies a traceable history for reconciliation against product and payment records, using the original activity and transaction references.'},
  {id:'case',from:'recovery',to:'audit',d:'M238 347H162',label:'Correction history',at:[200,343,'gap'],kind:'data',body:'Reversals and resolved exceptions become part of the account’s financial history so Finance and Support can explain the final balance.'}
 ]};
}
function platformExplanation(mode,active,edge){
 const m=platformModel(mode),l=m.links.find(l=>l.id===edge),n=m.nodes[active];
 if(l)return `<h2>${l.label}</h2><p>${l.body}</p><p>This connection runs from ${m.nodes[l.from].title} to ${m.nodes[l.to].title}. Select either element to explore its role.</p>`;
 if(n)return `<h2>${n.title}</h2>${n.body.map(p=>`<p>${p}</p>`).join('')}`;
 return mode==='wallet'?`<h2>From Transaction Request to Recorded Balance</h2><p>The wallet tracks the financial impact of deposits, wagers, returns, and withdrawals. Connected products initiate an operation; the wallet verifies it, records it once, and provides the outcome.</p><p>The ledger clarifies the reasons behind balance changes. Reservations and bonus rules dictate which funds are accessible for an action. Retries, reversals, and reconciliation ensure that the history remains accurate when transactions are interrupted or amended.</p><p>Select an element or connection to delve deeper. Switch to Account &amp; Access to see how the platform identifies the player and manages the actions available to them.</p>`:`<h2>One Account Across the Operator</h2><p>Platform services link the player's account to the casino, sportsbook, and cashier. Player account management maintains the account record; authentication verifies the player, and permission checks establish which actions are permitted.</p><p>These services can either be integrated within a single platform or provided separately. It is essential that their decisions remain consistent across products: signing in does not equate to being authorised to place a wager, make a payment, or withdraw funds.</p><p>Select an element or connection to delve deeper. Switch to Wallet transactions to track how financial activities result in a recorded balance change.</p>`;
}

function platformViewer(mode,active,edge){
 const m=platformModel(mode),focus=l=>active?l.from===active||l.to===active:edge?l.id===edge:false;
 const links=m.links;
 const related=new Set(links.filter(focus).flatMap(l=>[l.from,l.to]));if(active)related.add(active);
 const dim=!!(active||edge);
 return `<section class="acquisition-view pf-anatomy" aria-label="Platform and wallet operator diagram"><div class="acquisition-heading"><h2>Platform &amp; Wallet</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="pf-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${l.kind}${l.supporting?' supporting':''}${dim&&!focus(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#pf-${l.kind}-arrow)"><title>${l.label}</title></path>`).join('')}</svg><svg class="acquisition-lines pm-connection-targets" viewBox="0 38 600 362" preserveAspectRatio="none" aria-label="Platform connections">${links.map(l=>`<path class="acquisition-edge pm-hit" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" data-pfedge="${l.id}" role="button" tabindex="0" aria-label="${l.label}" aria-pressed="${edge===l.id}"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(m.nodes).map(([id,n])=>`<button type="button" class="acquisition-node${dim&&!related.has(id)?' muted':''}" data-kind="${n.kind}" data-pfnode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(focus).map(l=>`<span class="acquisition-line-label ${l.kind} ${l.at[2]}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="player-key">Player request</li><li class="data-key">Account & transaction data</li></ul></div></section>`;
}

const legalDepartment={pin:'Legal & Licensing',description:'Legal supports market access, licensing, commercial agreements, player terms, privacy and disputes. It works with management and operating teams to turn legal requirements into documented decisions and obligations.',elements:['Licensing & market access','Contracts, privacy & disputes']};
function legalModel(mode){
 if(mode!=='commercial')return {nodes:{
  proposal:{title:"Market & Product Proposal",kind:"casino",x:100,y:112,body:["The business proposes a market, product, or operational arrangement. The proposal should clearly identify the target customers, activities, entities, and distribution channels.", "Legal requirements necessitate a specific scope to evaluate the position. A casino, sportsbook, supplier service, and white-label arrangement may present different considerations."]},
  legal:{title:'Legal function',kind:'casino',x:300,y:112,body:['Legal assesses the proposed activity, interprets the applicable requirements and coordinates specialist advice where needed. The work can be performed by an internal team, external lawyers or a combination.','Legal explains the available options, conditions and unresolved issues to management. It works with Compliance on implementation, but advice does not replace a required licence, approval or effective operational control.']},
  advisers:{title:'Local counsel & specialists',kind:'external',x:500,y:112,body:['External advisers provide expertise for the relevant market, activity or structure. They may help interpret local rules, prepare an application or assess a proposed change.','Their role is to advise within an agreed scope. An adviser’s opinion is not itself regulatory permission, and the operator still needs to make and implement its own decisions.']},
  assessment:{title:'Licensing assessment',kind:'process',x:500,y:211,body:['The assessment identifies the permissions, conditions and supporting arrangements relevant to the proposed offer. It considers the actual activity, operating entity, target customers and markets.','An existing licence should not be treated as permission for every country or product. The assessment identifies what must be obtained, changed or confirmed before the operator proceeds.']},
  decision:{title:'Management & launch decision',kind:'process',x:300,y:211,body:['Management decides whether and how to proceed, using the legal assessment, commercial case and evidence that the necessary conditions have been met.','Commercial approval cannot substitute for a required regulatory permission. Conditions and unresolved items need an owner, and the approved scope should be clear to the teams releasing the product.']},
  operations:{title:'Product & operations',kind:'casino',x:100,y:211,body:['Product and operating teams implement the approved offer. The relevant scope and conditions need to be reflected in product availability, supplier arrangements, customer information and operating processes.','Changes made after launch can alter the legal position. Teams need a route to raise a new market, product, entity or other material change before it is put into effect.']},
  changes:{title:'Change review',kind:'process',x:100,y:347,body:['Change review considers whether a planned change affects the operator’s legal position or existing permissions. Examples include entering a new market, adding a product or changing the operating structure.','Legal and Compliance identify any further assessment, notification, application or implementation work needed. The applicable requirements depend on the market and the nature of the change.']},
  compliance:{title:'Compliance & evidence',kind:'casino',x:300,y:347,body:['Compliance turns relevant obligations into operating controls, monitoring and evidence. It works with Legal to understand licence conditions and the changes that need to be reflected in daily operations.','Legal handles interpretation and legal matters; Compliance helps demonstrate that the required processes are working. The division of work varies, but responsibilities should remain explicit.']},
  authority:{title:'Licensing authorities',kind:'external',x:500,y:347,body:['The relevant authority assesses applications and oversees licensed activities within its remit. Permissions can have a defined scope and conditions that the operator must continue to meet.','An application is not the same as an issued permission. Decisions, conditions, notices and reporting obligations need to be tracked and communicated to the teams responsible for acting on them.']}
 },links:[
  {id:'proposal',from:'proposal',to:'legal',d:'M162 112H238',label:'Proposed scope',at:[200,107,'gap'],kind:'data',body:'The business describes what it wants to offer, through which entity and channels, and to which customers and markets. Legal uses that scope to assess the requirements.'},
  {id:'advice',from:'legal',to:'advisers',d:'M362 112H438',label:'Specialist advice',at:[400,107,'gap'],kind:'data',supporting:true,body:'Legal commissions advice for questions requiring local or specialist expertise and incorporates it into the operator’s assessment.'},
  {id:'assessment',from:'legal',to:'assessment',d:'M320 144V160H500V179',label:'Requirements review',at:[410,159,'above'],kind:'data',body:'The legal review identifies the permissions and conditions relevant to the defined proposal. It records what is established and what still needs to be resolved.'},
  {id:'localinput',from:'advisers',to:'assessment',d:'M500 144V179',label:'Local requirements',at:[515,160,'right'],kind:'data',supporting:true,body:'Specialist input helps assess the specific market or activity. The operator must still obtain any required permission and implement the relevant conditions.'},
  {id:'conditions',from:'assessment',to:'decision',d:'M438 211H362',label:'Conditions & limits',at:[400,207,'gap'],kind:'data',body:'Management receives the assessed scope, permissions, restrictions and outstanding conditions before deciding whether the offer is ready to proceed.'},
  {id:'release',from:'decision',to:'operations',d:'M238 211H162',label:'Approved scope',at:[200,207,'gap'],kind:'data',body:'Product and operating teams receive the documented scope and release conditions. They must not treat business approval as a replacement for required authorisation.'},
  {id:'application',from:'assessment',to:'authority',d:'M500 243V315',label:'Application or notification',at:[515,278,'right'],kind:'data',body:'Where required, the operator submits the relevant application or notification and supporting material. The process and timing depend on the authority and activity.'},
  {id:'notices',from:'authority',to:'compliance',d:'M438 347H362',label:'Conditions & notices',at:[400,343,'gap'],kind:'data',body:'Authority decisions and licence conditions are recorded and passed to the teams implementing and monitoring the obligations.'},
  {id:'readiness',from:'compliance',to:'decision',d:'M300 315V243',label:'Readiness evidence',at:[315,278,'right'],kind:'data',supporting:true,body:'Compliance provides evidence about the required operating arrangements. Management considers it alongside the legal position and any regulatory permissions before release.'},
  {id:'change',from:'operations',to:'changes',d:'M100 243V315',label:'Planned changes',at:[85,278,'left'],kind:'data',body:'Operating teams raise changes that may affect the approved scope. Legal and Compliance assess what needs to happen before the change is implemented.'},
  {id:'review',from:'changes',to:'legal',d:'M38 347H12V52H300V80',label:'Reassessment',at:[200,51,'above'],kind:'data',supporting:true,body:'A material change returns to Legal for an updated assessment rather than relying automatically on the previous advice or permission.'}
 ]};
 return {nodes:{
  partners:{title:'Suppliers & partners',kind:'external',x:100,y:112,body:['Suppliers, affiliates and other commercial partners agree the terms under which they provide services or work with the operator. Different relationships create different obligations and dependencies.','A contract needs to match the actual arrangement: what is supplied, how it is paid for, who controls data, and what happens when something goes wrong or the relationship ends.']},
  legal:{title:'Legal function',kind:'casino',x:300,y:112,body:['Legal reviews and negotiates agreements, advises on legal risk and helps prepare player-facing terms. This can include supplier and affiliate contracts, content rights, service commitments and dispute provisions.','Commercial teams own the business requirements, while management approves commitments within its authority. Legal helps make the obligations clear; it does not operate every supplier relationship or customer process.']},
  management:{title:'Commercial owners & management',kind:'casino',x:500,y:112,body:['The business owner defines the service, commercial requirements and practical responsibilities. Management approves financial and other commitments through the operator’s approval process.','Contract terms must be achievable in practice. A promised service level, payment obligation or exit requirement needs an operating owner rather than remaining only in a signed document.']},
  terms:{title:'Player terms & policies',kind:'casino',x:100,y:211,body:['Player-facing documents describe the service and its relevant rules. They can cover account terms, betting or game rules, promotions, withdrawals and complaints.','Legal reviews the wording with the teams delivering the offer. Published terms should reflect the actual product and applicable requirements; inserting a clause does not by itself make a practice lawful or enforceable.']},
  approval:{title:"Review & Approval",kind:"process",x:300,y:211,body:["The review integrates legal wording, commercial approval, and operational readiness prior to signing an agreement or publishing a player-facing policy.", "The approved version, effective date, and responsible owner must be clearly identifiable. Significant changes should undergo the appropriate review process."]},
  privacy:{title:'Privacy & data arrangements',kind:'casino',x:500,y:211,body:['Privacy work identifies how personal data is used and shared, the roles of the parties involved, and the notices or contractual arrangements required for the activity. Legal works with privacy specialists, technology and operating teams.','The documents must match the real processing. A supplier’s access, security responsibilities, retention and handling of player requests need to be understood and implemented, not only described in a contract.']},
  disputes:{title:'Complaints & disputes',kind:'process',x:100,y:347,body:['Support and operational teams handle routine customer questions and complaints. Legal becomes involved when a matter raises legal issues, a contractual dispute or a formal escalation.','The case needs the applicable terms, relevant records and an accurate history of the response. External advice or dispute resolution may be needed, depending on the issue and the market’s arrangements.']},
  records:{title:'Contracts & case records',kind:'casino',x:300,y:347,body:['The operator retains the signed agreements, approved policy versions, key obligations and relevant case records. Owners need to know which version applies and where the evidence can be found.','Renewals, notice periods, disputes and other obligations require follow-through. Records support that work and provide a history when the agreement, policy or decision is later questioned.']},
  external:{title:"External counsel & bodies",kind:"external",x:500,y:347,body:["External lawyers can advise or represent the operator. Depending on the matter, a court, regulator or dispute-resolution body may also become involved; these are distinct roles, not one combined service.", "Escalation needs the relevant documents, evidence and authorised representatives. Advice and formal decisions must be passed back to the teams responsible for responding and implementing any required action."]}
 },links:[
  {id:'draft',from:'partners',to:'legal',d:'M162 112H238',label:'Drafts & commitments',at:[200,107,'gap'],kind:'data',body:'The proposed agreement and service scope are reviewed for legal obligations, rights, liability and the practical consequences of the arrangement.'},
  {id:'commercial',from:'legal',to:'management',d:'M362 112H438',label:'Risk & terms',at:[400,107,'gap'],kind:'data',body:'Legal explains the terms and issues requiring a business decision. Commercial owners and authorised management decide on the proposed commitments.'},
  {id:'review',from:'legal',to:'approval',d:'M300 144V179',label:'Legal review',at:[315,160,'right'],kind:'data',body:'The proposed wording and legal requirements feed into the review before signature or publication.'},
  {id:'approval',from:'management',to:'approval',d:'M480 144V160H340V179',label:'Business approval',at:[410,159,'above'],kind:'data',supporting:true,body:'The authorised business owner approves the commitment and confirms who is responsible for delivering it.'},
  {id:'terms',from:'approval',to:'terms',d:'M238 211H162',label:'Approved wording',at:[200,207,'gap'],kind:'data',body:'The approved terms and policies are published through the appropriate customer channels, with the relevant version and effective date recorded.'},
  {id:'privacy',from:'privacy',to:'approval',d:'M438 211H362',label:'Data requirements',at:[400,207,'gap'],kind:'data',body:'The review includes the data roles, notices and contractual responsibilities relevant to the actual processing.'},
  {id:'record',from:'approval',to:'records',d:'M300 243V315',label:'Approved versions',at:[315,278,'right'],kind:'data',body:'Signed agreements and approved policy versions are retained with their dates, owners and important obligations.'},
  {id:'complaint',from:'terms',to:'disputes',d:'M100 243V315',label:'Terms in a dispute',at:[85,278,'left'],kind:'data',body:'The applicable terms and rules help assess a complaint or dispute. The case must also be considered against the facts and relevant legal requirements.'},
  {id:'case',from:'disputes',to:'records',d:'M162 347H238',label:'Case history',at:[200,343,'gap'],kind:'data',body:'The issue, evidence, correspondence and decisions are retained so the operator can explain how the case was handled.'},
  {id:'escalate',from:'records',to:'external',d:'M362 347H438',label:'Escalation materials',at:[400,343,'gap'],kind:'data',supporting:true,body:'An authorised escalation supplies the relevant agreements, policy versions and case evidence to external counsel or the appropriate body.'},
  {id:'response',from:'external',to:'disputes',d:'M500 379V394H100V379',label:'Advice or decision',at:[300,390,'above'],kind:'data',supporting:true,body:'External advice or a formal decision is assessed and acted on by the responsible teams. Any resulting change to policy or operations needs an owner and a record.'},
  {id:'processing',from:'privacy',to:'records',d:'M480 243V280H320V315',label:'Data arrangements',at:[400,278,'above'],kind:'data',supporting:true,body:'The operator records the relevant data arrangements and responsibilities so they can be maintained as suppliers, systems and processing activities change.'}
 ]};
}
function legalExplanation(mode,active,edge){
 const m=legalModel(mode),l=m.links.find(l=>l.id===edge),n=m.nodes[active];
 if(l)return `<h2>${l.label}</h2><p>${l.body}</p><p>This connection runs from ${m.nodes[l.from].title} to ${m.nodes[l.to].title}. Select either element to explore its role.</p>`;
 if(n)return `<h2>${n.title}</h2>${n.body.map(p=>`<p>${p}</p>`).join('')}`;
 return mode==='commercial'?`<h2>From Agreement to Ongoing Obligation</h2><p>Legal plays a crucial role in defining the operator’s commercial relationships and player-facing rules. This includes contracts, content rights, player terms, privacy arrangements, and advice on disputes.</p><p>An agreement requires more than just a signature. Commercial owners and operating teams must fully understand their commitments, retain the relevant version, and adhere to their obligations.</p><p>Select an element or connection to explore further. Switch to Licensing &amp; Market Access to see how Legal supports the scope of the operator’s offerings.</p>`:`<h2>From Market Proposal to Authorised Operation</h2><p>The Legal team evaluates where and how the operator can market its products, identifying the necessary permissions and conditions that must be satisfied. The specifics depend on the type of activity, the operating entity, and the target market.</p><p>Legal advice, business approval, and regulatory permissions each play distinct roles. Management is responsible for making business decisions; the relevant authority issues any necessary permissions; while Product, Operations, and Compliance are tasked with implementing and maintaining the operational arrangements.</p><p>Please select an element or connection to delve deeper. You can switch to Contracts, Privacy &amp; Disputes to review the operator’s commercial and player-facing legal work.</p>`;
}

function legalViewer(mode,active,edge){
 const m=legalModel(mode),focus=l=>active?l.from===active||l.to===active:edge?l.id===edge:false;
 const links=m.links;
 const related=new Set(links.filter(focus).flatMap(l=>[l.from,l.to]));if(active)related.add(active);
 const dim=!!(active||edge);
 return `<section class="acquisition-view lg-anatomy" aria-label="Legal and licensing operator diagram"><div class="acquisition-heading"><h2>Legal &amp; Licensing</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="lg-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${l.kind}${l.supporting?' supporting':''}${dim&&!focus(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#lg-${l.kind}-arrow)"><title>${l.label}</title></path>`).join('')}</svg><svg class="acquisition-lines pm-connection-targets" viewBox="0 38 600 362" preserveAspectRatio="none" aria-label="Legal connections">${links.map(l=>`<path class="acquisition-edge pm-hit" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" data-lgedge="${l.id}" role="button" tabindex="0" aria-label="${l.label}" aria-pressed="${edge===l.id}"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(m.nodes).map(([id,n])=>`<button type="button" class="acquisition-node${dim&&!related.has(id)?' muted':''}" data-kind="${n.kind}" data-lgnode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(focus).map(l=>`<span class="acquisition-line-label ${l.kind} ${l.at[2]}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="data-key">Advice, decisions & obligations</li></ul></div></section>`;
}


const complianceViews = {
 "identity": {
  "heading": "From Identity Check to Ongoing Review",
  "intro": [
   "Identity checks determine the player's identity and ensure the account meets the necessary requirements. Anti-money laundering (AML) efforts assess the risk of the service being used to transfer or utilise criminal funds. The specific checks and their timing vary based on the market and activity.",
   "Verification providers deliver evidence and screening results. The operator evaluates this information, monitors the relationship, and implements any necessary controls. An alert triggers a review; it does not imply any wrongdoing.",
   "Select an element or connection to examine its role. Use the menu to switch to Responsible Gambling or Fraud Investigations."
  ],
  "nodes": {
   "player": {
    "title": "Player & account details",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "Registration supplies identity and account information, such as name, date of birth and address. Further evidence may be requested where relevant to the applicable checks.",
     "Information should be collected securely and used for a defined purpose. An account record alone does not establish that the identity has been verified."
    ]
   },
   "verification": {
    "title": "Identity & eligibility checks",
    "kind": "process",
    "x": 300,
    "y": 112,
    "body": [
     "Checks assess identity, age and other requirements relevant to opening or using the account. The operator determines which activities may proceed while a check is incomplete.",
     "A successful identity check does not clear every future transaction. Changes to the account or new information may require further assessment."
    ]
   },
   "supplier": {
    "title": "Verification & screening providers",
    "kind": "external",
    "x": 500,
    "y": 112,
    "body": [
     "External services may validate documents, compare identity information or screen against relevant sanctions and politically exposed person lists. Their coverage and results can differ.",
     "A possible match needs to be resolved using appropriate evidence. Politically exposed person status is a risk consideration, not an allegation of criminal activity."
    ]
   },
   "risk": {
    "title": "Customer risk assessment",
    "kind": "process",
    "x": 500,
    "y": 211,
    "body": [
     "The operator combines verified information, screening results and relevant customer, geographic, product and transaction factors to assess money-laundering risk.",
     "Higher risk can require enhanced due diligence, including evidence about the source of funds or wealth where applicable. The assessment should be updated when the relationship changes."
    ]
   },
   "monitoring": {
    "title": "Ongoing monitoring",
    "kind": "casino",
    "x": 300,
    "y": 211,
    "body": [
     "Monitoring reviews transactions and account activity against what is known about the customer. It also helps identify information that needs to be refreshed.",
     "An unusual pattern requires context. High spending alone does not prove money laundering, and gambling-harm concerns may require a separate response."
    ]
   },
   "review": {
    "title": "AML case review",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "Trained staff assess alerts, supporting evidence and any additional information needed. They record the explanation, remaining concerns and proposed action.",
     "Where suspicion needs escalation, the case goes to the designated AML decision-maker under the applicable arrangements. A routine alert does not automatically become an external report."
    ]
   },
   "decision": {
    "title": "AML decision & escalation",
    "kind": "process",
    "x": 100,
    "y": 347,
    "body": [
     "The authorised AML decision-maker assesses escalated concerns and determines any reporting or other action required by the applicable rules. Management remains responsible for effective arrangements.",
     "The handling of activity, funds and customer communication needs to follow those requirements. Restricted reporting information should only be available to authorised staff."
    ]
   },
   "controls": {
    "title": "Platform & payment controls",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "Account, product and payment systems apply the restrictions or permissions relevant to the decision. Different actions may have different requirements.",
     "The effective status must reach the systems enforcing it. A decision is incomplete if a blocked action can still proceed through another product or payment route."
    ]
   },
   "records": {
    "title": "Evidence & compliance oversight",
    "kind": "casino",
    "x": 500,
    "y": 347,
    "body": [
     "Records connect the evidence, assessment, decision, action and review dates. Access and retention should follow the applicable privacy and recordkeeping requirements.",
     "Compliance oversight checks whether the process works, identifies gaps and tracks corrective actions. Reports to authorities are made through the relevant authorised process."
    ]
   }
  },
  "links": [
   {
    "id": "details",
    "from": "player",
    "to": "verification",
    "label": "Account information",
    "body": "The account supplies the information needed for the relevant identity and eligibility checks.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "checks",
    "from": "verification",
    "to": "supplier",
    "label": "Verification request",
    "body": "The operator requests the relevant validation or screening from its provider. Supplier results support the operator’s assessment.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "results",
    "from": "supplier",
    "to": "risk",
    "label": "Evidence & matches",
    "body": "Verification evidence and resolved screening results inform the customer risk assessment.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "profile",
    "from": "risk",
    "to": "monitoring",
    "label": "Risk profile",
    "body": "The assessed risk and known customer information guide ongoing monitoring and review.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "alert",
    "from": "monitoring",
    "to": "review",
    "label": "Activity to review",
    "body": "An alert passes relevant activity and customer context to trained reviewers.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "escalate",
    "from": "review",
    "to": "decision",
    "label": "Case & concerns",
    "body": "The case is escalated where the evidence and applicable requirements call for an authorised AML decision.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "action",
    "from": "decision",
    "to": "controls",
    "label": "Required actions",
    "body": "The decision is translated into the appropriate account and payment controls, subject to applicable requirements.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "evidence",
    "from": "controls",
    "to": "records",
    "label": "Action evidence",
    "body": "The operator records whether the required controls took effect, together with the decision and supporting evidence.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "history",
    "from": "monitoring",
    "to": "controls",
    "label": "Control updates",
    "body": "Changes identified through monitoring may require updated controls, following the relevant review and authority.",
    "d": "M300 243V315",
    "at": [
     315,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "reviewdate",
    "from": "records",
    "to": "risk",
    "label": "Review findings",
    "body": "Recorded findings and oversight outcomes inform a refreshed customer risk assessment.",
    "d": "M500 315V243",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "responsible": {
  "heading": "From Signs of Harm to Effective Action",
  "intro": [
   "The focus of responsible gambling initiatives is to identify and mitigate the risks associated with gambling harm. This approach considers account activity, customer interactions, and the player’s individual circumstances, rather than relying solely on a single spending threshold.",
   "The process is continuous: identify concerns, take prompt action, and assess the effectiveness of those actions. Tools requested by players and self-exclusion measures must also function seamlessly across relevant products and channels.",
   "Choose an element or connection to examine its role. Use the menu to navigate to Identity & AML or Fraud investigations."
  ],
  "nodes": {
   "activity": {
    "title": "Player activity & contact",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "Account data can show changes in spending, session length and gambling patterns. Customer messages and requests for help provide further context.",
     "The relevant teams need a reliable view across products. A single measure cannot explain every player’s circumstances or establish a diagnosis."
    ]
   },
   "monitoring": {
    "title": "Harm monitoring",
    "kind": "casino",
    "x": 300,
    "y": 112,
    "body": [
     "Monitoring combines relevant indicators to identify possible gambling harm and cases needing attention. Signals should be available in time for an effective response.",
     "Automated detection can support prompt action, while trained review considers the context and any further steps. The process should be assessed for missed concerns and unnecessary interventions."
    ]
   },
   "tools": {
    "title": "Player tools & self-exclusion",
    "kind": "process",
    "x": 500,
    "y": 112,
    "body": [
     "Players can request relevant limits, breaks or self-exclusion through the operator’s available channels. The scope and conditions depend on the tool and applicable arrangements.",
     "A self-exclusion request needs an effective response without waiting for a routine case-review queue. Relevant access and marketing controls should follow the request."
    ]
   },
   "controls": {
    "title": "Account & marketing controls",
    "kind": "casino",
    "x": 500,
    "y": 211,
    "body": [
     "Platform and marketing systems enforce applicable limits, exclusions and other protective restrictions. The decision needs a clear scope and effective status.",
     "Controls should reach the relevant casino, sportsbook, cashier and CRM services. A marketing team should not send an offer that conflicts with an effective protective restriction."
    ]
   },
   "review": {
    "title": "Responsible gambling review",
    "kind": "casino",
    "x": 300,
    "y": 211,
    "body": [
     "Trained staff consider the indicators, customer contact, existing controls and previous interactions. They assess what response is appropriate and how urgently it is needed.",
     "Reviews should support timely protection. Where immediate action is needed, the process should not depend on completing every routine administrative step first."
    ]
   },
   "interaction": {
    "title": "Customer interaction",
    "kind": "process",
    "x": 100,
    "y": 211,
    "body": [
     "The operator contacts the player where appropriate, explains the concern and considers their response. The purpose is to understand and reduce the risk of harm.",
     "An interaction can lead to information, support, restrictions or other protective action. Commercial retention goals should not undermine that response."
    ]
   },
   "evaluation": {
    "title": "Evaluate the response",
    "kind": "process",
    "x": 100,
    "y": 347,
    "body": [
     "The team reviews whether the interaction and controls reduced the concern. Continuing or increasing indicators may require further action.",
     "Evaluation considers outcomes, not only whether a message was sent. The operator also reviews how well its overall approach identifies and responds to harm."
    ]
   },
   "records": {
    "title": "Interaction & action records",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "Records show the indicators, assessment, contact, controls and follow-up. They allow another authorised team member to understand what happened and what remains open.",
     "Sensitive information needs appropriate access and retention. Records also help check whether the required action happened on time."
    ]
   },
   "support": {
    "title": "External support & exclusion services",
    "kind": "external",
    "x": 500,
    "y": 347,
    "body": [
     "Independent support organisations may provide advice or treatment. Shared exclusion schemes may help enforce exclusions across participating operators where available.",
     "These services have distinct roles and coverage. A referral does not replace the operator’s duty to take protective action. Information should only be shared when there is an appropriate basis."
    ]
   }
  },
  "links": [
   {
    "id": "signals",
    "from": "activity",
    "to": "monitoring",
    "label": "Activity & contact",
    "body": "Relevant activity and customer communications inform the monitoring process.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "requests",
    "from": "monitoring",
    "to": "tools",
    "label": "Tools & requests",
    "body": "Monitoring can prompt information about available tools. Player requests can also enter directly, without an alert.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "enforce",
    "from": "tools",
    "to": "controls",
    "label": "Limits & exclusions",
    "body": "An accepted request is passed to the systems that enforce its scope and conditions.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "context",
    "from": "controls",
    "to": "review",
    "label": "Effective status",
    "body": "Reviewers need to know which controls are active and whether further action is required.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "contact",
    "from": "review",
    "to": "interaction",
    "label": "Response plan",
    "body": "The assessment guides a timely, proportionate interaction and any protective action.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "followup",
    "from": "interaction",
    "to": "evaluation",
    "label": "Outcome & follow-up",
    "body": "The team evaluates the customer response and subsequent activity to decide whether further action is needed.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "record",
    "from": "evaluation",
    "to": "records",
    "label": "Review outcome",
    "body": "The outcome and any next action are recorded with an owner and follow-up where needed.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "referral",
    "from": "records",
    "to": "support",
    "label": "Support or scheme referral",
    "body": "Where relevant, the operator connects the player with external support or an applicable exclusion scheme, using appropriate information-sharing arrangements.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "protect",
    "from": "review",
    "to": "records",
    "label": "Decision history",
    "body": "The assessment and reasons for action are retained so the response can be followed and evaluated.",
    "d": "M300 243V315",
    "at": [
     315,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "scheme",
    "from": "support",
    "to": "controls",
    "label": "Scheme status",
    "body": "Applicable exclusion-scheme information is reflected in the operator’s controls. A support referral alone does not create an exclusion.",
    "d": "M500 315V243",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "fraud": {
  "heading": "From Suspicious Signal to Reviewed Outcome",
  "intro": [
   "Fraud investigations focus on potential deception related to accounts, payments, or product usage. This includes instances such as account takeover, stolen payment information, and coordinated misuse. A shared device or unusual transaction for example serves as a signal for assessment, rather than definitive proof of fraud.",
   "The operator collects evidence, reviews the case, and makes a proportionate decision using the appropriate systems. The fraud, AML, and responsible gambling teams may share relevant concerns while maintaining distinct decisions and responsibilities.",
   "Select an element or connection to examine its role. Use the menu to switch to Identity & AML or Responsible Gambling."
  ],
  "nodes": {
   "signals": {
    "title": "Account, game & payment activity",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "Logins, account changes, payments and product activity can reveal events requiring investigation. Customer reports of unauthorised activity are another important source.",
     "The operator needs enough context to connect the relevant events reliably. A loss, chargeback or bonus-rule breach for example does not by itself establish deliberate fraud."
    ]
   },
   "detection": {
    "title": "Fraud detection",
    "kind": "casino",
    "x": 300,
    "y": 112,
    "body": [
     "Detection combines rules, risk models and linked activity to identify cases needing attention. Signals can support checks at login, account changes or transaction requests.",
     "A score is an input to a decision. Detection should be reviewed for false positives, missed cases and the practical impact of any automated restriction."
    ]
   },
   "provider": {
    "title": "Device & payment risk providers",
    "kind": "external",
    "x": 500,
    "y": 112,
    "body": [
     "External services may supply device, identity or payment-risk signals. Payment providers can also report disputes or suspected unauthorised transactions.",
     "Supplier information can be incomplete or ambiguous. A shared network, device or address for example requires further context before it is treated as evidence of misuse."
    ]
   },
   "review": {
    "title": "Fraud case review",
    "kind": "process",
    "x": 500,
    "y": 211,
    "body": [
     "Investigators bring together account history, transaction records, customer contact and relevant provider evidence. They test the concern and consider reasonable alternative explanations.",
     "The case should identify what is established, what remains uncertain and what action is justified. Additional verification must be relevant and handled securely."
    ]
   },
   "decision": {
    "title": "Decision & escalation",
    "kind": "process",
    "x": 300,
    "y": 211,
    "body": [
     "An authorised reviewer decides whether to clear the case, request further checks or apply a justified restriction. Relevant concerns may be escalated to AML, Security or Legal.",
     "The decision should distinguish fraud evidence from a contractual dispute or a commercial preference. Restrictions and the handling of funds must follow the applicable requirements and terms."
    ]
   },
   "controls": {
    "title": "Account & payment controls",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "Platform and payment systems apply the authorised response. This can include securing account access, requiring further verification or stopping a transaction where justified.",
     "The control needs a clear scope, owner and review condition. Continuous updates are critical to avoid leaving a temporary restriction in place after the reason for it has been resolved for example."
    ]
   },
   "customer": {
    "title": "Customer communication & review",
    "kind": "casino",
    "x": 100,
    "y": 347,
    "body": [
     "Support explains the account status and any appropriate next steps, while protecting confidential investigation and security information. Players need a route to raise an error or dispute.",
     "New evidence or a mistaken match should reach the reviewing team. Clearing an innocent customer requires the relevant restrictions to be removed through an authorised process."
    ]
   },
   "records": {
    "title": "Case evidence & outcomes",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "The record links the alert, supporting evidence, decision, controls and customer response. Financial adjustments should reference the relevant wallet or payment records.",
     "Access and retention need to reflect the sensitivity of the information. A complete case history supports complaints, oversight and correction of mistakes."
    ]
   },
   "feedback": {
    "title": "Detection & control improvement",
    "kind": "process",
    "x": 500,
    "y": 347,
    "body": [
     "Reviewed outcomes help assess which signals are useful and where controls failed or caused unnecessary friction. Changes should be tested and approved by the responsible owners.",
     "The goal is effective prevention and fair handling. Teams should avoid training future decisions on unresolved allegations as if they were confirmed fraud."
    ]
   }
  },
  "links": [
   {
    "id": "events",
    "from": "signals",
    "to": "detection",
    "label": "Events & reports",
    "body": "Account and transaction events, together with customer reports, enter the fraud-detection process.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "risk",
    "from": "detection",
    "to": "provider",
    "label": "Risk information",
    "body": "External checks add context to the operator’s signals. Their results need to be interpreted within the case.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "evidence",
    "from": "provider",
    "to": "review",
    "label": "Provider evidence",
    "body": "Relevant provider evidence is combined with the operator’s own records for review.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "finding",
    "from": "review",
    "to": "decision",
    "label": "Findings & uncertainty",
    "body": "The reviewer records the evidence, remaining uncertainty and recommended response for an authorised decision.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "apply",
    "from": "decision",
    "to": "controls",
    "label": "Authorised action",
    "body": "The decision is passed to the systems that apply the appropriate access or transaction controls.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "explain",
    "from": "controls",
    "to": "customer",
    "label": "Status & next steps",
    "body": "Support receives the account status and the information it can appropriately communicate to the customer.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "response",
    "from": "customer",
    "to": "records",
    "label": "Response & dispute",
    "body": "Customer responses, new evidence and disputes are attached to the case for review.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "learning",
    "from": "records",
    "to": "feedback",
    "label": "Reviewed outcomes",
    "body": "Confirmed outcomes and identified mistakes inform improvements to detection and controls.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "audit",
    "from": "decision",
    "to": "records",
    "label": "Decision evidence",
    "body": "The reasons and authority for the decision are retained alongside the evidence and applied controls.",
    "d": "M300 243V315",
    "at": [
     315,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "recheck",
    "from": "feedback",
    "to": "review",
    "label": "Review improvements",
    "body": "Changes to investigation guidance and detection quality feed back into case review.",
    "d": "M500 315V243",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 }
};
function complianceModel(mode){return complianceViews[mode]||complianceViews.identity;}
function complianceExplanation(mode,active,edge){
 const m=complianceModel(mode),l=m.links.find(l=>l.id===edge),n=m.nodes[active];
 if(l)return `<h2>${l.label}</h2><p>${l.body}</p><p>This connection runs from ${m.nodes[l.from].title} to ${m.nodes[l.to].title}. Select either element to explore its role.</p>`;
 if(n)return `<h2>${n.title}</h2>${n.body.map(p=>`<p>${p}</p>`).join('')}`;
 return `<h2>${m.heading}</h2>${m.intro.map(p=>`<p>${p}</p>`).join('')}`;
}
function complianceViewer(mode,active,edge){
 const m=complianceModel(mode),focus=l=>active?l.from===active||l.to===active:edge?l.id===edge:false;
 const links=m.links;
 const related=new Set(links.filter(focus).flatMap(l=>[l.from,l.to]));if(active)related.add(active);
 const dim=!!(active||edge);
 return `<section class="acquisition-view cf-anatomy" aria-label="Compliance and fraud operator diagram"><div class="acquisition-heading"><h2>Compliance &amp; Fraud</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="cf-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${l.kind}${l.supporting?' supporting':''}${dim&&!focus(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#cf-${l.kind}-arrow)"><title>${l.label}</title></path>`).join('')}</svg><svg class="acquisition-lines pm-connection-targets" viewBox="0 38 600 362" preserveAspectRatio="none" aria-label="Compliance connections">${links.map(l=>`<path class="acquisition-edge pm-hit" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" data-cfedge="${l.id}" role="button" tabindex="0" aria-label="${l.label}" aria-pressed="${edge===l.id}"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(m.nodes).map(([id,n])=>`<button type="button" class="acquisition-node${dim&&!related.has(id)?' muted':''}" data-kind="${n.kind}" data-cfnode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(focus).map(l=>`<span class="acquisition-line-label ${l.kind} ${l.at[2]}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="data-key">Signals, decisions & actions</li></ul></div></section>`;
}


const crmViews = {
 "campaigns": {
  "heading": "From Player Context to Permitted Communication",
  "intro": [
   "Customer relationship management (CRM) coordinates communications with existing players. Teams use account context and preferences to plan onboarding, service messages and permitted marketing across the player relationship.",
   "A campaign audience is only a starting point. Preferences, exclusions and other account controls need to be checked before a message is sent. Delivery providers carry the message; the operator remains responsible for the audience, content and timing.",
   "Select an element or connection to explore its role. Use the menu to switch to Bonuses & rewards or VIP relationships."
  ],
  "nodes": {
   "data": {
    "title": "Player data & preferences",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "The CRM receives relevant account events, product preferences, communication choices and previous contact history. Data may come from the platform, products, cashier and support systems.",
     "Reliable account identifiers and timely updates help prevent conflicting messages. Data access and use need to match the operator’s privacy arrangements and applicable requirements."
    ]
   },
   "audience": {
    "title": "Lifecycle & audiences",
    "kind": "process",
    "x": 300,
    "y": 112,
    "body": [
     "Teams group players by relevant context, such as registration progress, product interest or a period without activity. These groups help plan appropriate communications.",
     "An audience is not permission to contact everyone in it. Commercial interest in reactivation must not override self-exclusion, protective restrictions or the player’s marketing choices."
    ]
   },
   "eligibility": {
    "title": "Contact eligibility",
    "kind": "process",
    "x": 500,
    "y": 112,
    "body": [
     "Eligibility checks combine channel and product preferences with exclusions, account restrictions and relevant responsible gambling decisions. They determine which proposed contacts may proceed.",
     "Checks need current information when a message is sent, including scheduled campaigns. A player eligible when an audience was created may no longer be eligible at delivery time."
    ]
   },
   "campaign": {
    "title": "Campaign orchestration",
    "kind": "casino",
    "x": 500,
    "y": 211,
    "body": [
     "The CRM schedules approved messages, selects the appropriate channel and coordinates sequences of contact. Frequency controls help avoid repeated or conflicting campaigns.",
     "Marketing and necessary service communications have different purposes. A promotional message should not be treated as a service message simply to bypass marketing preferences."
    ]
   },
   "delivery": {
    "title": "Messaging providers",
    "kind": "external",
    "x": 300,
    "y": 211,
    "body": [
     "External providers can deliver email, SMS or push messages and return delivery information. In-app communications may instead be delivered through the operator’s own product.",
     "A delivery receipt does not prove that the player read or understood the message. Providers need the relevant suppression instructions and only the data required for their service."
    ]
   },
   "player": {
    "title": "Player & communication choices",
    "kind": "external",
    "x": 100,
    "y": 211,
    "body": [
     "The player receives relevant messages and can change available communication preferences or unsubscribe from marketing. Contact may also lead to a question for Support.",
     "A change of preference should reach the systems that select and send future messages. Withdrawing marketing permission does not necessarily stop essential account or transaction notices."
    ]
   },
   "response": {
    "title": "Responses & preference updates",
    "kind": "process",
    "x": 100,
    "y": 347,
    "body": [
     "Responses can include delivery failures, clicks, opt-outs and requests for help. The operator routes each response to the system or team that needs to act on it.",
     "An opt-out needs to update eligibility rather than remain only in a campaign report. A message revealing a welfare concern should reach the appropriate trained team."
    ]
   },
   "measurement": {
    "title": "Campaign measurement",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "Reporting connects campaign delivery, player responses, attributed activity and costs. Teams can compare audiences and use suitable control groups to estimate additional impact.",
     "Activity after a message is not proof that the campaign caused it. Evaluation should consider contact quality, complaints, opt-outs and protective outcomes alongside commercial results."
    ]
   },
   "approval": {
    "title": "Content & campaign approval",
    "kind": "process",
    "x": 500,
    "y": 347,
    "body": [
     "The operator reviews the audience, wording, offer terms and planned timing before release. Commercial owners work with relevant Legal, Compliance and responsible gambling teams where needed.",
     "Approved versions and owners should be recorded. A material change to the campaign or its offer needs the appropriate review before it is sent."
    ]
   }
  },
  "links": [
   {
    "id": "context",
    "from": "data",
    "to": "audience",
    "label": "Account context",
    "body": "Relevant events and preferences help build audiences around the player’s current circumstances.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "audience",
    "from": "audience",
    "to": "eligibility",
    "label": "Proposed audience",
    "body": "The proposed audience is checked against the current permissions and account controls.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "allowed",
    "from": "eligibility",
    "to": "campaign",
    "label": "Eligible contacts",
    "body": "Only contacts allowed for the proposed purpose, product and channel proceed to delivery planning.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "send",
    "from": "campaign",
    "to": "delivery",
    "label": "Message request",
    "body": "The approved message and eligible recipients pass to the selected delivery channel.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "deliver",
    "from": "delivery",
    "to": "player",
    "label": "Message delivery",
    "body": "The provider carries the message to the player and returns available delivery status information.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "response",
    "from": "player",
    "to": "response",
    "label": "Replies & choices",
    "body": "Player responses and preference changes enter the appropriate operational process.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "results",
    "from": "response",
    "to": "measurement",
    "label": "Response results",
    "body": "Campaign reporting receives response and delivery information, using the relevant data permissions.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "learning",
    "from": "measurement",
    "to": "approval",
    "label": "Findings for review",
    "body": "Measurement informs future campaign design and approval rather than automatically authorising more contact.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "release",
    "from": "approval",
    "to": "campaign",
    "label": "Approved campaign",
    "body": "The approved version, audience conditions and timing are released to campaign orchestration.",
    "d": "M500 315V243",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "preferences",
    "from": "response",
    "to": "data",
    "label": "Updated preferences",
    "body": "Preference changes update the account context used for future eligibility checks and scheduled sends.",
    "d": "M38 347H12V52H100V80",
    "at": [
     80,
     51,
     "above"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "bonuses": {
  "heading": "From Offer Terms to Recorded Reward",
  "intro": [
   "Bonuses and loyalty rewards are offers with defined eligibility, costs and conditions. CRM presents the offer, while the promotion engine and connected products apply its rules.",
   "The offer needs to explain what the player receives, what qualifies and any conditions affecting use or withdrawal. A bonus balance is not automatically withdrawable cash. The wallet records the financial effect of awards, use and release.",
   "Select an element or connection to explore its role. Use the menu to switch to Campaigns & lifecycle or VIP relationships."
  ],
  "nodes": {
   "offer": {
    "title": "Offer design & budget",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "The commercial team defines the intended audience, benefit, qualifying activity, duration and budget. Examples include a welcome offer, free spins or a loyalty reward where permitted.",
     "The economics include the cost of the reward and its effect on player activity. A headline bonus amount is not the same as the operator’s eventual cost or additional profit."
    ]
   },
   "terms": {
    "title": "Terms & approval",
    "kind": "process",
    "x": 300,
    "y": 112,
    "body": [
     "The offer is reviewed for clear terms, operational feasibility and applicable promotion requirements. Important conditions need to be available before the player chooses to participate.",
     "The configuration should match the published version, including eligible products, expiry and any wagering or withdrawal conditions. Requirements differ by market, so one offer cannot be assumed suitable everywhere."
    ]
   },
   "eligibility": {
    "title": "Offer eligibility",
    "kind": "process",
    "x": 500,
    "y": 112,
    "body": [
     "Checks establish whether the player and requested award meet the offer’s conditions. Account controls, exclusions, prior awards and relevant marketing permissions can affect what is offered or granted.",
     "Eligibility for an offer does not override a protective restriction. The operator should also distinguish a duplicate request or configuration error from intentional misuse."
    ]
   },
   "engine": {
    "title": "Promotion & loyalty engine",
    "kind": "casino",
    "x": 500,
    "y": 211,
    "body": [
     "The engine applies the configured qualification, award and progress rules. It may issue bonus credit, free spins, points or another approved benefit through connected systems.",
     "The award and applicable offer version need a reference. Repeated requests should not create duplicate rewards, and changes to a live offer need controlled handling."
    ]
   },
   "wallet": {
    "title": "Wallet & bonus balances",
    "kind": "casino",
    "x": 300,
    "y": 211,
    "body": [
     "The wallet records the relevant award and distinguishes cash from restricted bonus funds where the model requires it. Availability for play or withdrawal follows the applicable rules.",
     "When conditions are met, the authorised release or conversion must be recorded. CRM cannot make restricted funds withdrawable merely by displaying a reward message."
    ]
   },
   "products": {
    "title": "Casino & sportsbook activity",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "Connected products report the activity needed to apply the offer, such as qualifying settled wagers or the result of a free-spin round. The relevant contribution rules belong to the approved offer.",
     "Pending, voided or corrected activity may need different treatment. An offer spanning products is only available where its rules and the applicable requirements permit it."
    ]
   },
   "outcome": {
    "title": "Progress, release & expiry",
    "kind": "process",
    "x": 100,
    "y": 347,
    "body": [
     "The promotion process determines whether the conditions are complete, still pending or expired. It sends authorised changes to the wallet or benefit system.",
     "The player should be able to understand the relevant status. Corrections and reversals need to preserve the history and apply the appropriate terms rather than silently rewriting an award."
    ]
   },
   "reporting": {
    "title": "Reward cost & reporting",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "Reporting links the offer, awards, qualifying activity, releases and associated financial entries. Finance and CRM use these records to assess costs and reconcile outcomes.",
     "Reward cost, gaming revenue and player cash returns are different measures. Evaluation should state its definitions and avoid counting all subsequent activity as additional value created by the offer."
    ]
   },
   "support": {
    "title": "Support & offer queries",
    "kind": "casino",
    "x": 500,
    "y": 347,
    "body": [
     "Support uses the applicable offer version, award reference and progress history to explain eligibility, balances and outcomes. Disputed terms or calculation errors go to the responsible team.",
     "A correction needs an authorised change in the relevant engine or wallet. A support message alone does not change the financial record."
    ]
   }
  },
  "links": [
   {
    "id": "design",
    "from": "offer",
    "to": "terms",
    "label": "Proposed offer",
    "body": "The commercial proposal passes to review with its audience, benefit, conditions and budget.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "approved",
    "from": "terms",
    "to": "eligibility",
    "label": "Approved conditions",
    "body": "The approved offer version supplies the conditions used to assess eligibility.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "award",
    "from": "eligibility",
    "to": "engine",
    "label": "Eligible award",
    "body": "An eligible award request passes to the engine with the relevant player and offer references.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "credit",
    "from": "engine",
    "to": "wallet",
    "label": "Reward instruction",
    "body": "The engine requests the authorised award or balance change. The wallet records the relevant financial entry once.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "funds",
    "from": "wallet",
    "to": "products",
    "label": "Available funds",
    "body": "The wallet supplies the funds and restrictions available for a product action. Product systems retain responsibility for their own rounds and tickets.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "qualify",
    "from": "products",
    "to": "outcome",
    "label": "Qualifying activity",
    "body": "Relevant product outcomes update offer progress under the configured contribution rules.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "result",
    "from": "outcome",
    "to": "reporting",
    "label": "Reward outcome",
    "body": "Progress changes, releases and expiries are recorded for reporting and reconciliation.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "query",
    "from": "reporting",
    "to": "support",
    "label": "Offer history",
    "body": "Support can access the relevant offer and transaction history to explain an outcome or route a query.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "release",
    "from": "outcome",
    "to": "wallet",
    "label": "Release or expiry",
    "body": "An authorised outcome updates the relevant bonus or cash balance and retains the transaction history.",
    "d": "M120 315V280H300V243",
    "at": [
     210,
     278,
     "above"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "correction",
    "from": "support",
    "to": "engine",
    "label": "Review or correction",
    "body": "A query requiring investigation goes to the responsible team. Any resulting award correction follows the authorised process.",
    "d": "M500 315V243",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "vip": {
  "heading": "From VIP Nomination to Ongoing Relationship Review",
  "intro": [
   "VIP programmes provide a more personal service or tailored benefits to eligible players. Commercial value can prompt a nomination, but it is not enough on its own to justify admission or incentives.",
   "The operator reviews suitability, approves the relationship and keeps it under review. Relationship managers coordinate service within the approved boundaries; AML, responsible gambling and account controls continue to apply.",
   "Select an element or connection to explore its role. Use the menu to switch to Campaigns & lifecycle or Bonuses & rewards."
  ],
  "nodes": {
   "nomination": {
    "title": "VIP nomination",
    "kind": "process",
    "x": 100,
    "y": 112,
    "body": [
     "A commercial team or defined process may propose a player for a VIP relationship. The nomination states the proposed service, benefits and reason for consideration.",
     "Spend or loyalty alone does not establish suitability. The proposal needs to enter the relevant checks before personalised incentives or status are approved."
    ]
   },
   "checks": {
    "title": "Suitability & due diligence",
    "kind": "casino",
    "x": 300,
    "y": 112,
    "body": [
     "Relevant teams assess the information needed for the programme and market. This can include identity, source of funds, affordability, gambling-harm concerns and other customer risks.",
     "The assessment needs objective judgement and current evidence. Relationship managers should not be able to override protective decisions because the player is commercially valuable."
    ]
   },
   "approval": {
    "title": "Programme approval",
    "kind": "process",
    "x": 500,
    "y": 112,
    "body": [
     "An authorised owner decides whether the player may enter the programme, what service or benefits are permitted and when the relationship needs review. The decision and conditions are recorded.",
     "Programme approval does not authorise every future offer. Material changes in activity or circumstances can require an earlier reassessment or suspension of incentives."
    ]
   },
   "manager": {
    "title": "VIP relationship manager",
    "kind": "casino",
    "x": 500,
    "y": 211,
    "body": [
     "The relationship manager coordinates permitted service, answers account questions and arranges approved benefits. Contact should remain professional and within the player’s communication preferences.",
     "Concerns raised through personal contact need to reach the appropriate team. The manager must not promise exceptions to verification, withdrawal rules or protective restrictions."
    ]
   },
   "player": {
    "title": "Player & preferences",
    "kind": "external",
    "x": 300,
    "y": 211,
    "body": [
     "The player can ask questions, change communication choices or request to leave the programme. The operator should explain relevant benefits and conditions clearly.",
     "Status should not pressure the player to increase spending or recover losses. A request for help or a change in circumstances needs an appropriate response rather than a retention pitch."
    ]
   },
   "service": {
    "title": "Support & benefit fulfilment",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "Support and operating teams resolve service requests and deliver authorised benefits. Any external fulfilment supplier receives only the information needed for the agreed service.",
     "The team needs a record of what was approved and delivered. Service priority does not alter the checks or rules governing account access, payments and withdrawals."
    ]
   },
   "records": {
    "title": "Contact & benefit records",
    "kind": "casino",
    "x": 100,
    "y": 347,
    "body": [
     "Records link the approved relationship, contacts, benefits, costs and concerns. They give authorised teams a shared view of commitments and outstanding actions.",
     "Sensitive information should have appropriate access and retention. A private relationship manager’s conversation should not become the only record of a material customer concern."
    ]
   },
   "review": {
    "title": "Ongoing relationship review",
    "kind": "process",
    "x": 300,
    "y": 347,
    "body": [
     "The operator reassesses suitability using current activity, customer contact and relevant risk information. Reviews also consider whether the service and incentives remain appropriate.",
     "A new concern may require action immediately rather than waiting for the next scheduled review. Decisions can continue, change, suspend or end the programme relationship."
    ]
   },
   "controls": {
    "title": "Account & incentive controls",
    "kind": "casino",
    "x": 500,
    "y": 347,
    "body": [
     "Relevant systems apply the review outcome, including restrictions on personalised incentives or contact where appropriate. Programme status and account controls are related but distinct.",
     "Removing VIP status does not automatically close the account or resolve an AML concern. Each underlying decision needs the appropriate owner and must reach the systems enforcing it."
    ]
   }
  },
  "links": [
   {
    "id": "nominate",
    "from": "nomination",
    "to": "checks",
    "label": "Proposed relationship",
    "body": "The nomination enters the relevant suitability and due-diligence checks before approval.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "assess",
    "from": "checks",
    "to": "approval",
    "label": "Assessment & conditions",
    "body": "Decision-makers receive the relevant findings, unresolved concerns and proposed boundaries.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "scope",
    "from": "approval",
    "to": "manager",
    "label": "Approved service scope",
    "body": "The relationship manager receives the approved service, benefits, conditions and review requirements.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "contact",
    "from": "manager",
    "to": "player",
    "label": "Permitted contact",
    "body": "The manager provides professional service within current permissions and protective boundaries.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "request",
    "from": "player",
    "to": "service",
    "label": "Service requests",
    "body": "Player questions, choices and authorised benefit requests pass to the responsible service team.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "delivery",
    "from": "service",
    "to": "records",
    "label": "Service & fulfilment history",
    "body": "The operator records the request, authorised commitment, delivery and any remaining issue.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "history",
    "from": "records",
    "to": "review",
    "label": "Current relationship context",
    "body": "Contact, benefits and customer concerns inform the next review and any urgent escalation.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "outcome",
    "from": "review",
    "to": "controls",
    "label": "Review decision",
    "body": "The reviewed outcome becomes effective programme, account and incentive controls.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "status",
    "from": "controls",
    "to": "manager",
    "label": "Current restrictions",
    "body": "The relationship manager receives updated permissions and restrictions before further contact or benefits.",
    "d": "M500 315V243",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "notes",
    "from": "player",
    "to": "review",
    "label": "Feedback & concerns",
    "body": "A customer concern or request can trigger an immediate review, independently of routine commercial contact.",
    "d": "M300 243V315",
    "at": [
     315,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 }
};
function crmModel(mode){return crmViews[mode]||crmViews.campaigns;}
function crmExplanation(mode,active,edge){
 const m=crmModel(mode),l=m.links.find(l=>l.id===edge),n=m.nodes[active];
 if(l)return `<h2>${l.label}</h2><p>${l.body}</p><p>This connection runs from ${m.nodes[l.from].title} to ${m.nodes[l.to].title}. Select either element to explore its role.</p>`;
 if(n)return `<h2>${n.title}</h2>${n.body.map(p=>`<p>${p}</p>`).join('')}`;
 return `<h2>${m.heading}</h2>${m.intro.map(p=>`<p>${p}</p>`).join('')}`;
}
function crmViewer(mode,active,edge){
 const m=crmModel(mode),focus=l=>active?l.from===active||l.to===active:edge?l.id===edge:false;
 const links=m.links;
 const related=new Set(links.filter(focus).flatMap(l=>[l.from,l.to]));if(active)related.add(active);
 const dim=!!(active||edge);
 return `<section class="acquisition-view cr-anatomy" aria-label="CRM and VIP operator diagram"><div class="acquisition-heading"><h2>CRM &amp; VIP</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="cr-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${l.kind}${l.supporting?' supporting':''}${dim&&!focus(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#cr-${l.kind}-arrow)"><title>${l.label}</title></path>`).join('')}</svg><svg class="acquisition-lines pm-connection-targets" viewBox="0 38 600 362" preserveAspectRatio="none" aria-label="CRM connections">${links.map(l=>`<path class="acquisition-edge pm-hit" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" data-credge="${l.id}" role="button" tabindex="0" aria-label="${l.label}" aria-pressed="${edge===l.id}"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(m.nodes).map(([id,n])=>`<button type="button" class="acquisition-node${dim&&!related.has(id)?' muted':''}" data-kind="${n.kind}" data-crnode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(focus).map(l=>`<span class="acquisition-line-label ${l.kind} ${l.at[2]}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="data-key">Eligibility, messages & rewards</li></ul></div></section>`;
}


const supportViews = {
 "enquiries": {
  "heading": "From Player Enquiry to Recorded Resolution",
  "intro": [
   "Customer Support helps players understand and resolve questions about access, games, bets, payments and offers. Contact may begin through live chat, email, a help centre or another available channel.",
   "The team identifies the issue, checks the relevant account context and explains what can happen next. Agents can resolve enquiries they have authority to handle. Financial changes, specialist decisions and protective actions must follow the appropriate process.",
   "Select an element or connection to explore its role. Use the menu to switch to Specialist escalations or Complaints & disputes."
  ],
  "nodes": {
   "player": {
    "title": "Player enquiry",
    "kind": "external",
    "x": 100,
    "y": 112,
    "body": [
     "A player contacts the operator with a question, problem or request. Useful context can include a transaction reference, game round, ticket number or the time an issue occurred.",
     "The player should have an accessible way to ask for help. They should not need to understand the operator’s internal departments to reach the right team."
    ]
   },
   "channels": {
    "title": "Help centre & contact channels",
    "kind": "process",
    "x": 300,
    "y": 112,
    "body": [
     "The help centre, live chat, email and other available channels provide entry points for support. Self-service content or an automated assistant may answer straightforward questions.",
     "If the issue needs a person, the contact should reach an appropriate team with its context. Sensitive account information and credentials should only be handled through approved secure processes."
    ]
   },
   "case": {
    "title": "Case management",
    "kind": "casino",
    "x": 500,
    "y": 112,
    "body": [
     "The case system records the contact, relevant references, owner, status and conversation history. Contacts across channels can be linked so the issue is not investigated repeatedly as unrelated work.",
     "A waiting case still needs an owner and a next step. Closing a chat session should not automatically close an unresolved payment enquiry or specialist investigation."
    ]
   },
   "triage": {
    "title": "Identity, urgency & routing",
    "kind": "process",
    "x": 500,
    "y": 211,
    "body": [
     "Triage identifies the issue, checks what verification is needed before disclosing or changing account information, and sets the appropriate priority. Urgent security or gambling-harm concerns need prompt routing.",
     "The checks should fit the action requested. A general rules question differs from an account recovery request, and a sensitive concern should not wait in a routine queue simply because it arrived through the same channel."
    ]
   },
   "agent": {
    "title": "Support agent",
    "kind": "casino",
    "x": 300,
    "y": 211,
    "body": [
     "The agent reads the case, asks focused questions and uses approved tools to establish what happened. They explain the relevant rules, current status and available next steps in clear language.",
     "The agent acts within their permissions. If the answer depends on Payments, Product, Compliance or another owner, they arrange a handover and keep responsibility for the customer update clear."
    ]
   },
   "tools": {
    "title": "Account & knowledge tools",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "Support tools provide the relevant account status, transaction history, game or bet references, offer terms and approved guidance. Access should be limited to what the agent needs for their role.",
     "The records help distinguish an accepted bet from a betslip selection, or a pending payment from a completed one. Guidance must reflect the applicable product, market and version of the rules."
    ]
   },
   "resolution": {
    "title": "Resolution or next action",
    "kind": "process",
    "x": 100,
    "y": 347,
    "body": [
     "A routine enquiry may be resolved by explaining a result, providing the correct status or completing an authorised service action. Otherwise the case records the specialist work still needed.",
     "An explanation is different from a financial correction. Refunds, balance adjustments and changes to account restrictions must be authorised and recorded in the system responsible for that action."
    ]
   },
   "response": {
    "title": "Player update & follow-up",
    "kind": "process",
    "x": 300,
    "y": 347,
    "body": [
     "The response states what has been established, what action has been taken and what remains pending. Where another team is involved, it explains the next step without promising an unsupported outcome or completion time.",
     "The case can remain open for follow-up, or be reopened if new evidence arrives. Sensitive investigation information should only be disclosed through the appropriate approved response."
    ]
   },
   "quality": {
    "title": "Quality & service improvement",
    "kind": "casino",
    "x": 500,
    "y": 347,
    "body": [
     "Quality review checks accuracy, clarity, appropriate routing and whether the issue was actually resolved. Reporting can track waiting time, repeat contacts, outstanding cases and the reasons players need help.",
     "Fast handling alone is not a complete measure of good support. Recurring problems should reach the product or operating owner, while training and guidance are updated when gaps are found."
    ]
   }
  },
  "links": [
   {
    "id": "contact",
    "from": "player",
    "to": "channels",
    "label": "Request for help",
    "body": "The player starts through an available channel or uses self-service information.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "capture",
    "from": "channels",
    "to": "case",
    "label": "Contact & context",
    "body": "The conversation and useful references become a traceable support case.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "route",
    "from": "case",
    "to": "triage",
    "label": "Case to assess",
    "body": "The case enters the appropriate identity, priority and routing checks.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "assign",
    "from": "triage",
    "to": "agent",
    "label": "Assigned enquiry",
    "body": "The agent receives the issue, verified context, priority and any immediate action already taken.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "lookup",
    "from": "agent",
    "to": "tools",
    "label": "Relevant records",
    "body": "The agent consults authorised account and product records together with the applicable guidance.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "answer",
    "from": "tools",
    "to": "resolution",
    "label": "Facts & applicable rules",
    "body": "The relevant records and rules support a resolution within the agent’s authority, or identify the work needing escalation.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "update",
    "from": "resolution",
    "to": "response",
    "label": "Outcome & next step",
    "body": "The player receives the established outcome or a clear account of the work still in progress.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "quality",
    "from": "response",
    "to": "quality",
    "label": "Service outcome",
    "body": "Contact outcomes and repeat issues inform quality review and service improvement.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "reply",
    "from": "response",
    "to": "player",
    "label": "Response to player",
    "body": "The response reaches the player through the appropriate channel, with follow-up where the issue remains open.",
    "d": "M280 315V280H12V52H100V80",
    "at": [
     180,
     278,
     "above"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "record",
    "from": "quality",
    "to": "case",
    "label": "Findings & case history",
    "body": "Review findings and case outcomes remain traceable for coaching, corrective action and future contacts.",
    "d": "M500 315V280H570V52H520V80",
    "at": [
     540,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "escalations": {
  "heading": "From Support Case to Specialist Action",
  "intro": [
   "Some enquiries need access, evidence or authority that first-line Support does not have. A payment investigation, disputed game round, account takeover report or gambling-harm concern needs the appropriate specialist owner.",
   "The handover should explain the issue, references, checks already completed and any urgent action needed. The specialist determines the relevant outcome; Support coordinates clear updates so the player is not left to chase internal teams.",
   "Select an element or connection to explore its role. Use the menu to switch to Player enquiries or Complaints & disputes."
  ],
  "nodes": {
   "case": {
    "title": "Support case & references",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "The escalation starts with a clear description of the issue, relevant identifiers, contact history and the action requested. It includes what has already been checked and why the case needs a specialist.",
     "Useful references reduce repeat questioning and help locate the correct transaction, game round or ticket. Evidence should be relevant and shared only with authorised people."
    ]
   },
   "routing": {
    "title": "Priority & specialist routing",
    "kind": "process",
    "x": 300,
    "y": 112,
    "body": [
     "The case is directed to Payments, Product, Technology, Security, Compliance or another responsible team according to the issue. Priority reflects urgency and possible harm as well as service commitments.",
     "A security threat or urgent protective request may need immediate action alongside the investigation. Routing should establish who owns the next decision and who will keep the player informed."
    ]
   },
   "specialist": {
    "title": "Specialist team",
    "kind": "casino",
    "x": 500,
    "y": 112,
    "body": [
     "The specialist examines the issue using the tools and authority appropriate to their function. Payments can investigate a transfer; Product or Technology can investigate a session; Compliance assesses its own specialist concerns.",
     "These functions have distinct responsibilities. Support should not make a substitute decision or promise an exception while the authorised team is still assessing the case."
    ]
   },
   "supplier": {
    "title": "Relevant external supplier",
    "kind": "external",
    "x": 500,
    "y": 211,
    "body": [
     "A payment provider, game studio, aggregator or platform vendor may need to supply records or investigate its part of the service. Only the supplier relevant to the case is involved.",
     "The operator supplies traceable references and tracks the request. A supplier response is evidence for the case; it does not remove the operator’s responsibility to manage the enquiry and communicate with the player."
    ]
   },
   "evidence": {
    "title": "Investigation & evidence",
    "kind": "process",
    "x": 300,
    "y": 211,
    "body": [
     "The investigation compares the account, wallet and product records with relevant logs or supplier information. It separates confirmed facts from pending checks and conflicting information.",
     "For a payment query, for example, the team needs to establish the actual transaction status rather than relying on a customer-facing label alone. Further checks should be documented with an owner."
    ]
   },
   "decision": {
    "title": "Authorised specialist decision",
    "kind": "process",
    "x": 100,
    "y": 211,
    "body": [
     "The responsible owner decides what action is justified by the evidence and applicable rules. The outcome can be an explanation, a correction, further checks or an account or transaction control.",
     "The decision records its reasons and authority. If more than one team is involved, their responsibilities need to remain clear, including any restrictions on what can be disclosed to the player."
    ]
   },
   "action": {
    "title": "Action in the owning system",
    "kind": "casino",
    "x": 100,
    "y": 347,
    "body": [
     "The team authorised to act applies the correction or control in the relevant wallet, payment, product or account system. The case retains a reference to the resulting change.",
     "A note saying that a refund is approved is not proof that the money was returned. Financial corrections and retries need to preserve the transaction history and prevent duplicate changes."
    ]
   },
   "support": {
    "title": "Support update & case tracking",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "Support receives the confirmed outcome, permitted explanation and any remaining action. It tracks unresolved work and follows up with the owner rather than repeatedly opening disconnected investigations.",
     "The player should receive useful updates even when a supplier is still investigating. Completion times should reflect what is known, and a closed case should retain the specialist outcome and action references."
    ]
   },
   "player": {
    "title": "Player response & further evidence",
    "kind": "external",
    "x": 500,
    "y": 347,
    "body": [
     "The player receives the outcome and any appropriate next steps. They can provide further evidence or challenge an explanation that does not resolve the issue.",
     "New information should return to the existing case where relevant. A formal expression of dissatisfaction may also need to enter the operator’s complaints procedure."
    ]
   }
  },
  "links": [
   {
    "id": "handover",
    "from": "case",
    "to": "routing",
    "label": "Case handover",
    "body": "The issue, references, checks completed and urgency are passed for specialist routing.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "assign",
    "from": "routing",
    "to": "specialist",
    "label": "Named owner",
    "body": "The responsible team receives a defined task and clear ownership of the investigation.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "investigate",
    "from": "specialist",
    "to": "evidence",
    "label": "Specialist investigation",
    "body": "The specialist brings together the relevant records and establishes what still needs to be checked.",
    "d": "M480 144V160H300V179",
    "at": [
     400,
     159,
     "above"
    ],
    "kind": "data"
   },
   {
    "id": "findings",
    "from": "evidence",
    "to": "decision",
    "label": "Established findings",
    "body": "The evidence and unresolved points inform an authorised decision under the applicable rules.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "authorise",
    "from": "decision",
    "to": "action",
    "label": "Approved action",
    "body": "The decision passes to the team or system authorised to implement it.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "confirm",
    "from": "action",
    "to": "support",
    "label": "Action confirmation",
    "body": "Support receives confirmation of what actually changed and any remaining task.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "explain",
    "from": "support",
    "to": "player",
    "label": "Outcome & next steps",
    "body": "Support communicates the confirmed outcome and explains any further process available to the player.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "supplier",
    "from": "specialist",
    "to": "supplier",
    "label": "Supplier investigation",
    "body": "Where external evidence is needed, the specialist sends a scoped request with the relevant references.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "reply",
    "from": "supplier",
    "to": "evidence",
    "label": "Supplier records",
    "body": "The supplier response is assessed with the operator’s own records rather than treated as the entire investigation.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "reopen",
    "from": "player",
    "to": "evidence",
    "label": "Additional evidence",
    "body": "New player information returns to the investigation where it could change the findings or required action.",
    "d": "M500 315V280H300V243",
    "at": [
     400,
     278,
     "above"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "complaints": {
  "heading": "From Complaint to Reasoned Outcome",
  "intro": [
   "A complaint is an expression of dissatisfaction that needs to be handled through the operator’s complaints procedure. It may concern service, an account decision, a payment or the result of a gambling transaction.",
   "The operator records the issue, investigates the evidence and explains its decision and any remedy. Ownership, response times and escalation routes should be clear. External dispute resolution depends on the market, the issue and the body’s remit.",
   "Select an element or connection to explore its role. Use the menu to switch to Player enquiries or Specialist escalations."
  ],
  "nodes": {
   "player": {
    "title": "Player complaint",
    "kind": "external",
    "x": 100,
    "y": 112,
    "body": [
     "The player explains what they are dissatisfied with, relevant events and the outcome they are seeking. A complaint may begin in an ordinary support conversation rather than on a separate form.",
     "Staff need to recognise dissatisfaction and route it appropriately. Players should receive clear information about the available procedure without having to navigate the operator’s internal structure."
    ]
   },
   "intake": {
    "title": "Complaint intake & reply",
    "kind": "process",
    "x": 300,
    "y": 112,
    "body": [
     "The operator records when the complaint was received, its scope and the relevant account or transaction references. It acknowledges the complaint through the appropriate channel and explains what happens next.",
     "Response deadlines and escalation arrangements depend on the applicable procedure and market. Internal handovers should retain the original history and should not be used to restart the process."
    ]
   },
   "owner": {
    "title": "Complaint owner & tracking",
    "kind": "casino",
    "x": 500,
    "y": 112,
    "body": [
     "A named owner coordinates the complaint, gathers input from the relevant teams and tracks outstanding work. The case needs clear status, deadlines and communication responsibilities.",
     "The owner should be able to assess the issue fairly and escalate where a decision exceeds their authority. A case should not be left unowned because another department or supplier is involved."
    ]
   },
   "investigation": {
    "title": "Evidence & applicable rules",
    "kind": "process",
    "x": 500,
    "y": 211,
    "body": [
     "The investigation gathers the relevant conversation history, account and transaction records, product rules and the terms that applied at the time. Specialist teams or suppliers may provide further evidence.",
     "The assessment needs both the facts and the applicable requirements. A contract clause or supplier statement alone is not a sufficient explanation if it does not address the actual issue."
    ]
   },
   "decision": {
    "title": "Complaint review & decision",
    "kind": "process",
    "x": 300,
    "y": 211,
    "body": [
     "The authorised reviewer considers the evidence, the player’s concern and the relevant rules. They decide whether the complaint is upheld, partly upheld or not upheld, and what action is appropriate.",
     "The reasons should address the substance of the complaint. Any financial remedy, account change or policy correction needs a clear owner and the appropriate authority."
    ]
   },
   "response": {
    "title": "Reasoned response & next steps",
    "kind": "process",
    "x": 100,
    "y": 211,
    "body": [
     "The operator explains its findings, decision and any remedy in clear language. It identifies any remaining work and the available review or escalation route, including an external route where applicable.",
     "A final response should make its status clear. External routes have their own scope and eligibility, and a regulator’s supervisory role is different from a body that decides an individual dispute."
    ]
   },
   "remedy": {
    "title": "Remedy & operational action",
    "kind": "casino",
    "x": 100,
    "y": 347,
    "body": [
     "The responsible team implements an authorised refund, correction, service remedy or other agreed action. The case retains confirmation and references to any financial or account changes.",
     "Sending an apology or approving a remedy does not complete the underlying action. The owner needs to establish whether the promised remedy actually took effect."
    ]
   },
   "records": {
    "title": "Complaint records & learning",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "The record retains the complaint, evidence, correspondence, decision and action taken. It supports later review, appropriate reporting and the operator’s ability to explain how the matter was handled.",
     "Recurring complaints can identify unclear terms, broken processes or product defects. Corrective work should have an owner and be checked for completion rather than remaining only in a complaints report."
    ]
   },
   "external": {
    "title": "External dispute resolution",
    "kind": "external",
    "x": 500,
    "y": 347,
    "body": [
     "Where available and applicable, an independent dispute-resolution body may consider a dispute under its own remit and procedure. Some matters may instead involve legal advice, a court or a regulator with a different role.",
     "An internal final response is not an external adjudication. The operator needs to provide relevant evidence and handle any resulting decision or agreed resolution through the appropriate authorised process."
    ]
   }
  },
  "links": [
   {
    "id": "raise",
    "from": "player",
    "to": "intake",
    "label": "Complaint received",
    "body": "The player’s dissatisfaction enters the complaints process with its original receipt date and relevant context.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "own",
    "from": "intake",
    "to": "owner",
    "label": "Acknowledged case",
    "body": "The complaint has a recorded scope, owner and response process.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "investigate",
    "from": "owner",
    "to": "investigation",
    "label": "Evidence request",
    "body": "The owner gathers the records and specialist input needed to assess the complaint.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "assess",
    "from": "investigation",
    "to": "decision",
    "label": "Evidence & rules",
    "body": "The authorised reviewer assesses the facts against the applicable rules and requirements.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "respond",
    "from": "decision",
    "to": "response",
    "label": "Decision & reasons",
    "body": "The outcome is translated into a clear response that addresses the player’s complaint and any next steps.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "remedy",
    "from": "response",
    "to": "remedy",
    "label": "Required remedy",
    "body": "Any remedy described in the response passes to the team authorised to implement it.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "record",
    "from": "remedy",
    "to": "records",
    "label": "Outcome & action evidence",
    "body": "The case records the decision, communication and confirmation of any completed action.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "refer",
    "from": "records",
    "to": "external",
    "label": "Dispute evidence",
    "body": "Where a matter enters an applicable external process, the relevant case evidence is provided securely. This is a conditional route, not a referral for every complaint.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "external",
    "from": "external",
    "to": "decision",
    "label": "External outcome",
    "body": "An external decision or agreed resolution returns to the authorised owner for the appropriate response and implementation.",
    "d": "M500 315V280H300V243",
    "at": [
     400,
     278,
     "above"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "notify",
    "from": "response",
    "to": "player",
    "label": "Response to player",
    "body": "The player receives the reasoned response and information about applicable escalation options.",
    "d": "M38 211H12V52H100V80",
    "at": [
     80,
     51,
     "above"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 }
};
function supportModel(mode){return supportViews[mode]||supportViews.enquiries;}
function supportExplanation(mode,active,edge){
 const m=supportModel(mode),l=m.links.find(l=>l.id===edge),n=m.nodes[active];
 if(l)return `<h2>${l.label}</h2><p>${l.body}</p><p>This connection runs from ${m.nodes[l.from].title} to ${m.nodes[l.to].title}. Select either element to explore its role.</p>`;
 if(n)return `<h2>${n.title}</h2>${n.body.map(p=>`<p>${p}</p>`).join('')}`;
 return `<h2>${m.heading}</h2>${m.intro.map(p=>`<p>${p}</p>`).join('')}`;
}
function supportViewer(mode,active,edge){
 const m=supportModel(mode),focus=l=>active?l.from===active||l.to===active:edge?l.id===edge:false;
 const links=m.links;
 const related=new Set(links.filter(focus).flatMap(l=>[l.from,l.to]));if(active)related.add(active);
 const dim=!!(active||edge);
 return `<section class="acquisition-view su-anatomy" aria-label="Customer support operator diagram"><div class="acquisition-heading"><h2>Customer Support</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="su-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${l.kind}${l.supporting?' supporting':''}${dim&&!focus(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#su-${l.kind}-arrow)"><title>${l.label}</title></path>`).join('')}</svg><svg class="acquisition-lines pm-connection-targets" viewBox="0 38 600 362" preserveAspectRatio="none" aria-label="Customer support connections">${links.map(l=>`<path class="acquisition-edge pm-hit" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" data-suedge="${l.id}" role="button" tabindex="0" aria-label="${l.label}" aria-pressed="${edge===l.id}"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(m.nodes).map(([id,n])=>`<button type="button" class="acquisition-node${dim&&!related.has(id)?' muted':''}" data-kind="${n.kind}" data-sunode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(focus).map(l=>`<span class="acquisition-line-label ${l.kind} ${l.at[2]}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="data-key">Cases, evidence & actions</li></ul></div></section>`;
}


const financeViews = {
 "reconciliation": {
  "heading": "From Transaction Records to Reconciled Balances",
  "intro": [
   "Reconciliation compares records that describe different parts of the same financial activity. The wallet records the player’s balance change, payment systems record the transfer process, and provider and bank statements show external movements and settlement.",
   "The records need to agree or have an explained difference. Timing, fees, currency conversion, refunds and chargebacks can create differences that require investigation. A deposit adds funds to a player account; it is not gaming revenue.",
   "Select an element or connection to explore its role. Use the menu to switch to Revenue, costs & cash or Data & reporting."
  ],
  "nodes": {
   "wallet": {
    "title": "Wallet ledger & player balances",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "The wallet ledger records deposits, stakes, returns, withdrawals and authorised adjustments. Its transaction references and history explain how the recorded player balances were reached.",
     "Finance uses this history to check balances and financial entries. A displayed balance alone does not explain an unexplained credit, missing debit or duplicated transaction."
    ]
   },
   "payments": {
    "title": "Internal payment records",
    "kind": "casino",
    "x": 300,
    "y": 112,
    "body": [
     "Payment records track the operator’s deposit and withdrawal requests, provider references, statuses and relevant amounts. A requested or pending transfer is different from a completed one.",
     "These records connect payment processing with wallet entries. A provider confirmation or retry needs to be tied to the correct operation so the stake or player credit is not recorded twice."
    ]
   },
   "providers": {
    "title": "Payment provider statements",
    "kind": "external",
    "x": 500,
    "y": 112,
    "body": [
     "Processors and other payment providers supply transaction and settlement reports. These can show gross amounts, fees, reversals, chargebacks, reserves and amounts due for settlement.",
     "A provider may settle a batch net of fees or other deductions rather than send one bank transfer for each player deposit. Reconciliation needs to explain that breakdown."
    ]
   },
   "bank": {
    "title": "Bank & settlement records",
    "kind": "external",
    "x": 500,
    "y": 211,
    "body": [
     "Bank records show cash received and paid from the relevant accounts. Settlement references help link a bank movement to the provider batch or other obligation it relates to.",
     "Cash can arrive after the player’s wallet has been credited, or be reduced by fees and retained reserves. A matching bank total alone does not prove that every underlying player transaction is correct."
    ]
   },
   "matching": {
    "title": "Matching & reconciliation",
    "kind": "process",
    "x": 300,
    "y": 211,
    "body": [
     "The reconciliation process compares references, amounts, currencies, statuses and dates across the relevant records. It distinguishes explained timing or settlement differences from items requiring investigation.",
     "Checks can operate at transaction, batch and balance level. A matched total can still conceal offsetting errors, so the detail and coverage of the checks matter."
    ]
   },
   "exceptions": {
    "title": "Exception investigation",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "Unmatched entries, missing credits, duplicate records and unexpected fees become exceptions with an owner. The investigation establishes which records are correct and what action is needed.",
     "An exception is not automatically fraud or a financial loss. It may be a timing issue, a missing file, an incorrect reference or a genuine processing error."
    ]
   },
   "correction": {
    "title": "Authorised correction",
    "kind": "process",
    "x": 100,
    "y": 347,
    "body": [
     "The responsible team applies a justified correction in the system that owns the record. A wallet adjustment, provider query and accounting entry are different actions and may all be needed.",
     "Corrections should preserve the original history, have an approval and reference, and avoid duplicate changes. Altering a spreadsheet total does not fix a player’s wallet or a failed transfer."
    ]
   },
   "balances": {
    "title": "Reconciled balances & open items",
    "kind": "process",
    "x": 300,
    "y": 347,
    "body": [
     "The reconciliation result identifies what has been matched, what remains outstanding and why. Timing items and unresolved exceptions remain visible with their age and responsible owner.",
     "Signing off a reconciliation does not mean hiding open items. Finance needs to understand their size, likely effect and required follow-up before relying on the balances."
    ]
   },
   "finance": {
    "title": "Finance review & follow-up",
    "kind": "casino",
    "x": 500,
    "y": 347,
    "body": [
     "Finance reviews the reconciliation coverage, evidence and unresolved items. It uses the results in financial reporting, cash oversight and discussions with payment or platform teams.",
     "Recurring breaks should lead to corrective work in the underlying process. The review should also establish whether a previously recorded correction actually resolved the difference."
    ]
   }
  },
  "links": [
   {
    "id": "wallet",
    "from": "wallet",
    "to": "matching",
    "label": "Wallet entries",
    "body": "Ledger entries and balances supply the player-side financial record for comparison.",
    "d": "M100 144V160H280V179",
    "at": [
     200,
     159,
     "above"
    ],
    "kind": "data"
   },
   {
    "id": "payment",
    "from": "payments",
    "to": "matching",
    "label": "Transfer records",
    "body": "Internal payment statuses and references connect the wallet operation to the external transfer.",
    "d": "M300 144V179",
    "at": [
     315,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "provider",
    "from": "providers",
    "to": "matching",
    "label": "Provider reports",
    "body": "Provider transactions and settlement details are compared with the operator’s records.",
    "d": "M500 144V160H320V179",
    "at": [
     400,
     159,
     "above"
    ],
    "kind": "data"
   },
   {
    "id": "bank",
    "from": "bank",
    "to": "matching",
    "label": "Cash movements",
    "body": "Bank movements are matched to the relevant settlement batches and other cash transfers.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "breaks",
    "from": "matching",
    "to": "exceptions",
    "label": "Unexplained differences",
    "body": "Unmatched or inconsistent items enter investigation with enough detail to locate the source.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "approve",
    "from": "exceptions",
    "to": "correction",
    "label": "Established correction",
    "body": "The investigation identifies the justified action and routes it for the appropriate authority.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "check",
    "from": "correction",
    "to": "matching",
    "label": "Recheck corrected items",
    "body": "The updated records are checked again to establish whether the correction resolved the difference.",
    "d": "M120 315V280H300V243",
    "at": [
     210,
     278,
     "above"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "result",
    "from": "matching",
    "to": "balances",
    "label": "Matched & open items",
    "body": "The result records matched balances and keeps unresolved or timing items visible.",
    "d": "M300 243V315",
    "at": [
     315,
     278,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "review",
    "from": "balances",
    "to": "finance",
    "label": "Reconciliation evidence",
    "body": "Finance receives the reconciled position, exceptions and supporting evidence for review and follow-up.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "settlement",
    "from": "providers",
    "to": "bank",
    "label": "Settlement transfer",
    "body": "A provider’s net settlement should be traceable to the corresponding bank movement and explained deductions.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "commercial": {
  "heading": "From Gaming Activity to Financial Performance",
  "intro": [
   "Finance brings together settled gaming activity, player balances, supplier charges and other operating costs to explain the operator’s financial performance. The timing of earning revenue or incurring a cost can differ from the timing of the cash movement.",
   "Gaming results, net revenue measures and profit answer different questions. Their definitions and deductions need to be explicit. Cash planning also considers amounts owed to players and suppliers, pending settlements and other commitments.",
   "Select an element or connection to explore its role. Use the menu to switch to Reconciliation & balances or Data & reporting."
  ],
  "nodes": {
   "gaming": {
    "title": "Casino & sportsbook results",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "Completed game rounds and settled sportsbook tickets provide the activity used to assess gaming results. Open bets and unfinished rounds need to remain distinguishable from settled outcomes.",
     "For a simple settled cash-play example, 100 credits staked and 90 returned gives a gaming result of 10 before relevant costs. Formal reporting definitions can treat bonuses, adjustments and other items differently."
    ]
   },
   "wallet": {
    "title": "Wallet & settlement records",
    "kind": "casino",
    "x": 300,
    "y": 112,
    "body": [
     "Wallet entries connect stakes, winnings, refunds and other player balance changes to their underlying product events. Finance checks these records against the product’s settlement history.",
     "Deposits and withdrawals move money between the player and operator; they are not themselves gaming revenue or gaming winnings. Returns to a player can include the original winning or pushed stake."
    ]
   },
   "suppliers": {
    "title": "Suppliers & commercial terms",
    "kind": "external",
    "x": 500,
    "y": 112,
    "body": [
     "Game providers, aggregators, payment providers, data suppliers and other partners charge according to their agreements. Charges may be fixed, usage-based, revenue-related or a combination.",
     "The contract defines the charge base, exclusions, minimums, currency and timing. A supplier’s revenue-share definition should not be assumed identical to an internal dashboard’s net revenue measure."
    ]
   },
   "charges": {
    "title": "Supplier charges & invoices",
    "kind": "process",
    "x": 500,
    "y": 211,
    "body": [
     "Finance compares supplier statements or invoices with the agreed terms and relevant activity. It investigates missing items, disputed calculations and differences in reporting periods.",
     "A cost may relate to services already received even if the invoice or cash payment comes later. Booking and paying the charge follow the operator’s accounting and approval processes."
    ]
   },
   "accounting": {
    "title": "Accounting & accruals",
    "kind": "casino",
    "x": 300,
    "y": 211,
    "body": [
     "The accounting process maps relevant activity and obligations into the financial records under the applicable policies. It includes revenue, costs, receivables, payables and player-related balances.",
     "Accruals record income or costs in the appropriate period when the cash or invoice timing differs. The general ledger and the operational wallet have different purposes and need appropriate reconciliation."
    ]
   },
   "costs": {
    "title": "Rewards, acquisition & overheads",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "The operator also incurs reward, affiliate, paid-media, staffing, technology and other business costs. Relevant duties and taxes follow the applicable market and accounting treatment.",
     "Definitions such as gross gaming revenue and net gaming revenue vary by purpose and agreement. Reports should show which deductions are included and which costs still sit below that measure."
    ]
   },
   "close": {
    "title": "Period close & controls",
    "kind": "process",
    "x": 100,
    "y": 347,
    "body": [
     "The period close checks completeness, reconciliations, cut-off, accruals and material adjustments before reports are approved. Unresolved items need an assessed treatment and an owner.",
     "Late corrections or resettled bets can affect earlier figures. Changes should be controlled and traceable so readers know whether a reported result has been revised."
    ]
   },
   "reports": {
    "title": "Performance & management reporting",
    "kind": "casino",
    "x": 300,
    "y": 347,
    "body": [
     "Management reports explain gaming results, defined net revenue measures, costs and the resulting financial performance. Comparisons should use consistent periods, currencies and definitions.",
     "A positive gaming result is not the same as profit. Finance needs to show the relevant deductions and operating costs, while keeping settled results separate from open exposure."
    ]
   },
   "treasury": {
    "title": "Treasury & cash planning",
    "kind": "casino",
    "x": 500,
    "y": 347,
    "body": [
     "Treasury tracks cash availability, provider settlements, reserves, withdrawal needs and supplier or other payments due. It considers the timing and currency of those movements.",
     "A bank balance is not automatically cash available for general spending. Player obligations and applicable arrangements for holding or protecting player funds need to be considered alongside the operator’s own commitments."
    ]
   }
  },
  "links": [
   {
    "id": "settled",
    "from": "gaming",
    "to": "wallet",
    "label": "Settled product activity",
    "body": "Product results are linked to their wallet stakes, returns, voids and corrections.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "entries",
    "from": "wallet",
    "to": "accounting",
    "label": "Financial activity",
    "body": "Validated wallet and settlement records support the appropriate financial postings and reconciliation.",
    "d": "M300 144V179",
    "at": [
     315,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "invoice",
    "from": "suppliers",
    "to": "charges",
    "label": "Terms & statements",
    "body": "Supplier charges are checked against the contract and the activity to which they relate.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "charge",
    "from": "charges",
    "to": "accounting",
    "label": "Charges & accruals",
    "body": "Agreed or assessed costs enter the accounting process in the appropriate period.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "costs",
    "from": "costs",
    "to": "accounting",
    "label": "Other business costs",
    "body": "Rewards, acquisition and overhead information support the relevant expense and balance entries.",
    "d": "M162 211H238",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "close",
    "from": "accounting",
    "to": "close",
    "label": "Period balances",
    "body": "The financial records and supporting schedules enter the close and control process.",
    "d": "M280 243V280H100V315",
    "at": [
     190,
     278,
     "above"
    ],
    "kind": "data"
   },
   {
    "id": "approve",
    "from": "close",
    "to": "reports",
    "label": "Reviewed performance",
    "body": "The reviewed period result becomes the basis for management reporting with its stated definitions.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "plan",
    "from": "reports",
    "to": "treasury",
    "label": "Performance & commitments",
    "body": "Financial reporting informs cash planning, alongside actual cash positions and the timing of obligations.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "due",
    "from": "charges",
    "to": "treasury",
    "label": "Amounts & dates due",
    "body": "Approved supplier obligations inform the timing and currency of planned payments.",
    "d": "M500 243V315",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "liabilities",
    "from": "accounting",
    "to": "treasury",
    "label": "Balances & obligations",
    "body": "Relevant liabilities, receivables and settlement positions help distinguish available funds from committed cash.",
    "d": "M320 243V280H480V315",
    "at": [
     410,
     278,
     "above"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 },
 "data": {
  "heading": "From Operational Event to Trusted Report",
  "intro": [
   "Data teams bring together events from the operator’s products and shared services. They validate and organise those records so teams can understand player activity, financial outcomes and operational performance.",
   "Trusted reporting needs more than a dashboard. Records need consistent identifiers, clear definitions, quality checks and a traceable route back to their source. Access and use should reflect the purpose and sensitivity of the data.",
   "Select an element or connection to explore its role. Use the menu to switch to Reconciliation & balances or Revenue, costs & cash."
  ],
  "nodes": {
   "sources": {
    "title": "Operational source systems",
    "kind": "casino",
    "x": 100,
    "y": 112,
    "body": [
     "Games, sportsbook, payments, wallet, acquisition, CRM, Support and Compliance generate records about different parts of the business. Each source owns its operational actions and status.",
     "A page view, payment attempt, accepted ticket and settled result are different events. Analytics should preserve those distinctions rather than treating every record as an equivalent transaction."
    ]
   },
   "ingestion": {
    "title": "Event & file ingestion",
    "kind": "process",
    "x": 300,
    "y": 112,
    "body": [
     "Ingestion brings events, database changes or scheduled files into the data pipeline. Source references, event times, receipt times and versions help the team understand what arrived.",
     "Retries, late files and corrections are normal possibilities. The pipeline needs to handle them without silently losing records or counting the same event repeatedly."
    ]
   },
   "quality": {
    "title": "Data quality & validation",
    "kind": "process",
    "x": 500,
    "y": 112,
    "body": [
     "Quality checks assess completeness, duplicates, valid values, status transitions and consistency with source totals. Failed checks need an owner and a route for investigation.",
     "Passing a technical check does not prove that a business event is correct. Financial datasets also need appropriate comparison with the ledger and reconciliation evidence."
    ]
   },
   "warehouse": {
    "title": "Warehouse & data models",
    "kind": "casino",
    "x": 500,
    "y": 211,
    "body": [
     "The warehouse organises source data into linked histories and models for analysis. Consistent player, transaction, ticket, offer and supplier references help connect events without losing their meaning.",
     "The model should distinguish event time, reporting period and later corrections. An analytical copy supports reporting; it does not itself authorise a payment or change the player’s operational balance."
    ]
   },
   "metrics": {
    "title": "Metric definitions & ownership",
    "kind": "process",
    "x": 300,
    "y": 211,
    "body": [
     "A defined metric states what is counted, which statuses and dates apply, and how currencies, bonuses, voids or corrections are treated. A named owner maintains the definition.",
     "Active players, conversion, net revenue and retention can have several valid definitions. Reports should identify the one they use so teams do not compare different populations as if they were the same."
    ]
   },
   "reporting": {
    "title": "Dashboards & reporting outputs",
    "kind": "casino",
    "x": 100,
    "y": 211,
    "body": [
     "Validated models supply operational dashboards, management reports and the datasets required for applicable external reporting. Different outputs can have different scopes, definitions and approval needs.",
     "A live dashboard may still contain provisional data. Reports should make their coverage and freshness clear, while formal submissions require the relevant review and authorised sign-off."
    ]
   },
   "users": {
    "title": "Operating teams & decisions",
    "kind": "casino",
    "x": 100,
    "y": 347,
    "body": [
     "Finance, CRM, Product, Payments, Support and risk teams use reports to understand outcomes and identify actions. Relevant evidence and uncertainty should accompany the figures.",
     "An observed change or correlation does not establish its cause. Important decisions may require further investigation, a controlled experiment or specialist review before action."
    ]
   },
   "feedback": {
    "title": "Investigation & model updates",
    "kind": "process",
    "x": 300,
    "y": 347,
    "body": [
     "Users and data owners investigate unexpected figures, missing records and conflicting definitions. An issue may require a source-system fix, pipeline correction or revised model.",
     "Corrections should be tested and their impact understood before reports are refreshed. Material revisions need to be communicated to the teams relying on earlier figures."
    ]
   },
   "governance": {
    "title": "Access, lineage & change controls",
    "kind": "casino",
    "x": 500,
    "y": 347,
    "body": [
     "Data governance establishes ownership, permitted access, retention and traceability from a reported figure to its sources and transformations. Changes to models and permissions need appropriate review.",
     "Sensitive account, payment and case information should only reach authorised users for an appropriate purpose. Sharing an analytical segment with CRM also needs current eligibility and protective controls before any contact."
    ]
   }
  },
  "links": [
   {
    "id": "collect",
    "from": "sources",
    "to": "ingestion",
    "label": "Events & records",
    "body": "Source records enter the pipeline with references and timing information needed for traceability.",
    "d": "M162 112H238",
    "at": [
     200,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "validate",
    "from": "ingestion",
    "to": "quality",
    "label": "Records to validate",
    "body": "Incoming records are checked for completeness, consistency and duplicates before they are relied on.",
    "d": "M362 112H438",
    "at": [
     400,
     107,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "load",
    "from": "quality",
    "to": "warehouse",
    "label": "Validated data",
    "body": "Records that meet the relevant checks enter the models; exceptions remain visible for investigation.",
    "d": "M500 144V179",
    "at": [
     515,
     160,
     "right"
    ],
    "kind": "data"
   },
   {
    "id": "define",
    "from": "warehouse",
    "to": "metrics",
    "label": "Modelled activity",
    "body": "Metrics apply explicit business definitions to the modelled source history.",
    "d": "M438 211H362",
    "at": [
     400,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "publish",
    "from": "metrics",
    "to": "reporting",
    "label": "Defined measures",
    "body": "Reporting uses approved definitions with the relevant period, population, currency and status treatment.",
    "d": "M238 211H162",
    "at": [
     200,
     207,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "use",
    "from": "reporting",
    "to": "users",
    "label": "Reports & context",
    "body": "Operating teams receive the figures with their scope, freshness and relevant limitations.",
    "d": "M100 243V315",
    "at": [
     85,
     278,
     "left"
    ],
    "kind": "data"
   },
   {
    "id": "challenge",
    "from": "users",
    "to": "feedback",
    "label": "Questions & discrepancies",
    "body": "Unexpected results and conflicting figures return for investigation rather than being silently accepted.",
    "d": "M162 347H238",
    "at": [
     200,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "change",
    "from": "feedback",
    "to": "governance",
    "label": "Proposed corrections",
    "body": "Model or access changes follow the relevant review, testing and communication process.",
    "d": "M362 347H438",
    "at": [
     400,
     343,
     "gap"
    ],
    "kind": "data"
   },
   {
    "id": "control",
    "from": "governance",
    "to": "warehouse",
    "label": "Approved model controls",
    "body": "Access, retention, lineage and controlled changes apply to the stored data and models.",
    "d": "M500 315V243",
    "at": [
     515,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   },
   {
    "id": "refresh",
    "from": "feedback",
    "to": "metrics",
    "label": "Definition or model fix",
    "body": "An investigated issue may require an explicit definition change or a corrected calculation with its effect recorded.",
    "d": "M300 315V243",
    "at": [
     315,
     278,
     "right"
    ],
    "kind": "data",
    "supporting": true
   }
  ]
 }
};
function financeModel(mode){return financeViews[mode]||financeViews.reconciliation;}
function financeExplanation(mode,active,edge){
 const m=financeModel(mode),l=m.links.find(l=>l.id===edge),n=m.nodes[active];
 if(l)return `<h2>${l.label}</h2><p>${l.body}</p><p>This connection runs from ${m.nodes[l.from].title} to ${m.nodes[l.to].title}. Select either element to explore its role.</p>`;
 if(n)return `<h2>${n.title}</h2>${n.body.map(p=>`<p>${p}</p>`).join('')}`;
 return `<h2>${m.heading}</h2>${m.intro.map(p=>`<p>${p}</p>`).join('')}`;
}
function financeViewer(mode,active,edge){
 const m=financeModel(mode),focus=l=>active?l.from===active||l.to===active:edge?l.id===edge:false;
 const links=m.links;
 const related=new Set(links.filter(focus).flatMap(l=>[l.from,l.to]));if(active)related.add(active);
 const dim=!!(active||edge);
 return `<section class="acquisition-view fn-anatomy" aria-label="Finance and data operator diagram"><div class="acquisition-heading"><h2>Finance &amp; Data</h2></div><div class="acquisition-map"><svg class="acquisition-lines" viewBox="0 38 600 362" preserveAspectRatio="none" aria-hidden="true"><defs>${[['data','#397780'],['player','#a26729'],['payment','#8c2851']].map(([k,c])=>`<marker id="fn-${k}-arrow" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')}</defs>${links.map(l=>`<path class="acquisition-edge ${l.kind}${l.supporting?' supporting':''}${dim&&!focus(l)?' muted':''}" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" marker-end="url(#fn-${l.kind}-arrow)"><title>${l.label}</title></path>`).join('')}</svg><svg class="acquisition-lines pm-connection-targets" viewBox="0 38 600 362" preserveAspectRatio="none" aria-label="Finance and data connections">${links.map(l=>`<path class="acquisition-edge pm-hit" data-from="${l.from}" data-to="${l.to}" data-route="${l.d}" d="${l.d}" data-fnedge="${l.id}" role="button" tabindex="0" aria-label="${l.label}" aria-pressed="${edge===l.id}"><title>${l.label}</title></path>`).join('')}</svg>${Object.entries(m.nodes).map(([id,n])=>`<button type="button" class="acquisition-node${dim&&!related.has(id)?' muted':''}" data-kind="${n.kind}" data-fnnode="${id}" style="--x:${n.x/6}%;--y:${100*(n.y-38)/362}%" aria-pressed="${active===id}">${n.title}</button>`).join('')}<div class="acquisition-line-labels" aria-label="Selected connections">${links.filter(focus).map(l=>`<span class="acquisition-line-label ${l.kind} ${l.at[2]}" style="--x:${l.at[0]/6}%;--y:${100*(l.at[1]-38)/362}%">${l.label}</span>`).join('')}</div></div><div class="acquisition-key"><ul class="acquisition-legend" aria-label="Diagram item types"><li data-kind="external">External actor</li><li data-kind="casino">Part of the operator</li><li data-kind="process">Process or event</li></ul><ul class="acquisition-legend" aria-label="Connections"><li class="data-key">Records, checks & reporting</li></ul></div></section>`;
}


const departments = ["players","games","sports","payments","platform","legal","compliance","crm","support","finance"];
const registration = {
  title:"Registration",
  description:"Registration creates the player’s account record. It captures the details needed for onboarding and can preserve the source of the visit for attribution.",
  children:[
    {title:"Account details", description:"The details submitted at sign-up become part of the player’s account record. The platform uses that record during onboarding and eligibility checks."},
    {title:"Source attribution", description:"When referral or campaign information is available, it can be associated with the registration so the operator can attribute the sign-up."}
  ]
};

const anatomyDepartments = Object.fromEntries(departments.map(id => {
  const node = id==='legal'?legalDepartment:nodes[id];
  return [id,{
    title:id === "platform" ? "Platform & Wallet" : node.pin,
    description:node.description,
    children:node.elements.map(title => id === "players" && title === "Registration" ? registration : {title})
  }];
}));

function lineage(path) {
  const [department,...indices] = path.split("/");
  let item = anatomyDepartments[department];
  let key = department;
  const trail = [{key,item}];
  for (const index of indices) {
    item = item.children[index];
    key += "/" + index;
    trail.push({key,item});
  }
  return trail;
}

function anatomyViewGroups(){return {
 players:Object.entries(acquisitionSources).map(([id,item])=>({id,title:item.label})),
 games:Object.entries(gameRouteLabels).map(([id,title])=>({id,title})),
 sports:[{id:'inhouse',title:'In-house trading'},{id:'managed',title:'Managed trading'}],
 payments:[{id:'deposit',title:'Deposits'},{id:'withdrawal',title:'Withdrawals'}],
 platform:[{id:'account',title:'Account & access'},{id:'wallet',title:'Wallet transactions'}],
 legal:[{id:'licensing',title:'Licensing & market access'},{id:'commercial',title:'Contracts, privacy & disputes'}],
 compliance:[{id:'identity',title:'Identity & AML'},{id:'responsible',title:'Responsible gambling'},{id:'fraud',title:'Fraud investigations'}],
 crm:[{id:'campaigns',title:'Campaigns & lifecycle'},{id:'bonuses',title:'Bonuses & rewards'},{id:'vip',title:'VIP relationships'}],
 support:[{id:'enquiries',title:'Player enquiries'},{id:'escalations',title:'Specialist escalations'},{id:'complaints',title:'Complaints & disputes'}],
 finance:[{id:'reconciliation',title:'Reconciliation & balances'},{id:'commercial',title:'Revenue, costs & cash'},{id:'data',title:'Data & reporting'}]
};}
function anatomySelectedView(section){return {players:state.trafficSource,games:state.gameRoute,sports:state.sbRoute,payments:state.pmMode,platform:state.pfMode,legal:state.lgMode,compliance:state.cfMode,crm:state.crMode,support:state.suMode,finance:state.fnMode}[section];}
function selectAnatomyView(section,value){
 const choices=anatomyViewGroups()[section];if(!choices?.some(item=>item.id===value))return false;
 state.flow='explore';state.anatomyPath=section;state.gameSample=null;state.sbPractice=false;state.slotSpinning=false;state.mobileEdge=null;
 if(section==='players'){state.trafficSource=value;state.acquisitionActive=null;}
 if(section==='games'){state.gameRoute=value;state.gameActive=null;}
 if(section==='sports'){state.sbRoute=value;state.sbActive=null;}
 if(section==='payments'){state.pmMode=value;state.pmActive=null;state.pmEdge=null;}
 if(section==='platform'){state.pfMode=value;state.pfActive=null;state.pfEdge=null;}
 if(section==='legal'){state.lgMode=value;state.lgActive=null;state.lgEdge=null;}
 if(section==='compliance'){state.cfMode=value;state.cfActive=null;state.cfEdge=null;}
 if(section==='crm'){state.crMode=value;state.crActive=null;state.crEdge=null;}
 if(section==='support'){state.suMode=value;state.suActive=null;state.suEdge=null;}
 if(section==='finance'){state.fnMode=value;state.fnActive=null;state.fnEdge=null;}
 return true;
}
function anatomyMenu(path) {
 const department=path.split('/')[0],groups=anatomyViewGroups();
 const current=groups[department].find(view=>view.id===anatomySelectedView(department));
 return `<div class="explore-toolbar"><details class="atlas-explore" id="atlas-explore"><summary id="atlas-explore-toggle">EXPLORE <i class="anatomy-chevron" aria-hidden="true"></i></summary><div class="atlas-explore-menu"><p class="explore-caption">Choose a department</p><ul>${Object.entries(anatomyDepartments).map(([key,item])=>
  `<li><details class="anatomy-department" name="atlas-departments" ${department===key?'open':''}><summary class="anatomy-row"><img class="department-icon" src="${escapeHTML(embeddedArt[key])}" width="28" height="28" alt=""><span>${escapeHTML(item.title)}</span><i class="anatomy-chevron" aria-hidden="true"></i></summary><ul class="department-submenu" aria-label="${escapeHTML(item.title)} views">${groups[key].map(child=>`<li><button type="button" class="anatomy-row anatomy-subrow" data-nav-section="${key}" data-nav-view="${child.id}" ${department===key&&current.id===child.id?'aria-current="page"':''}>${escapeHTML(child.title)}</button></li>`).join('')}</ul></details></li>`
 ).join('')}</ul></div></details><div class="explore-location" aria-label="Current diagram"><span>${escapeHTML(anatomyDepartments[department].title)}<span class="explore-separator" aria-hidden="true"> / </span><strong>${escapeHTML(current.title)}</strong></span></div></div>`;
}

export function operatorDiagramModel(section) {
 const adapters={
  players:()=>({nodes:Object.fromEntries(Object.entries(acquisitionNodes).filter(([id])=>trafficVisibility().has(id))),links:routeLinks(state.trafficSource).map(link=>state.trafficSource==='affiliate'&&link.from==='landing'&&link.to==='signup'?{...link,label:'Sign-up & referral ID'}:link),activeKey:'acquisitionActive',nodeAttribute:'data-acquisition',explain:id=>acquisitionExplanation(state.trafficSource,trafficVisibility(),id)}),
  games:()=>({nodes:Object.fromEntries(Object.entries(gameParts).filter(([id])=>gameVisibility().has(id))),links:gameLinks(state.gameRoute),activeKey:'gameActive',nodeAttribute:'data-game',explain:id=>gamesExplanation(state.gameRoute,id)}),
  sports:()=>({nodes:Object.fromEntries(Object.entries(sbParts).map(([id,node])=>[id,id==='trading'&&state.sbRoute==='managed'?{...node,title:'Managed trading partner',kind:'external'}:node])),links:sbLinks,activeKey:'sbActive',nodeAttribute:'data-sbnode',explain:id=>sportsbookExplanation(state.sbRoute,id)}),
  payments:()=>({...paymentModel(state.pmMode),activeKey:'pmActive',edgeKey:'pmEdge',nodeAttribute:'data-pmnode',explain:id=>paymentsExplanation(state.pmMode,id,null)}),
  platform:()=>({...platformModel(state.pfMode),activeKey:'pfActive',edgeKey:'pfEdge',nodeAttribute:'data-pfnode',explain:id=>platformExplanation(state.pfMode,id,null)}),
  legal:()=>({...legalModel(state.lgMode),activeKey:'lgActive',edgeKey:'lgEdge',nodeAttribute:'data-lgnode',explain:id=>legalExplanation(state.lgMode,id,null)}),
  compliance:()=>({...complianceModel(state.cfMode),activeKey:'cfActive',edgeKey:'cfEdge',nodeAttribute:'data-cfnode',explain:id=>complianceExplanation(state.cfMode,id,null)}),
  crm:()=>({...crmModel(state.crMode),activeKey:'crActive',edgeKey:'crEdge',nodeAttribute:'data-crnode',explain:id=>crmExplanation(state.crMode,id,null)}),
  support:()=>({...supportModel(state.suMode),activeKey:'suActive',edgeKey:'suEdge',nodeAttribute:'data-sunode',explain:id=>supportExplanation(state.suMode,id,null)}),
  finance:()=>({...financeModel(state.fnMode),activeKey:'fnActive',edgeKey:'fnEdge',nodeAttribute:'data-fnnode',explain:id=>financeExplanation(state.fnMode,id,null)})
 };
 const model=adapters[section]();
 return {...model,title:anatomyDepartments[section].title,icon:embeddedArt[section],selected:state[model.activeKey],edge:model.edgeKey?state[model.edgeKey]:state.mobileEdge,
  links:model.links.map((link,index)=>({...link,id:link.id??`connection-${index}`,kind:link.kind??(link.payment?'payment':link.data?'data':link.player?'player':['players','games'].includes(section)?'player':'data')}))};
}


function anatomyScene(path) {
  const trail = lineage(path);
  const {item} = trail.at(-1);
  const {key:department} = trail[0];
  return `<div class="anatomy-focus" data-depth="${trail.length}">
    <nav class="anatomy-breadcrumbs" aria-label="Current location">
      <button type="button" data-location="">Operator</button>
      ${trail.map(({key,item},index) => index === trail.length - 1
        ? `<span aria-current="location">${item.title}</span>`
        : `<button type="button" data-location="${key}">${item.title}</button>`).join("")}
    </nav>
    <div class="anatomy-display">
      <img src="${embeddedArt[department]}" width="330" height="330" alt="" draggable="false">
      <h2>${item.title}</h2>
    </div>
  </div>`;
}

function anatomyExplanation(path) {
  if (!path) return '<h2>Operator overview</h2><p>Choose a department, then select an element in the diagram to explore its explanation.</p>';
  const trail = lineage(path);
  const {item} = trail.at(-1);
  const department = trail[0].item;
  if (trail.length === 1) {
    return `<h2>${item.title}</h2><p>${item.description}</p>`;
  }
  return `<h2>${item.title}</h2>
    ${item.description ? `<p>${item.description}</p>`
      : `<div class="handoff"><h3>Department context</h3><p>${department.description}</p></div>`}`;
}


const byId = id => document.getElementById(id);
const label = id => id === "platform" ? "Platform & Wallet" : nodes[id].pin;
const state = { flow:"explore", anatomyPath:"players", step:0, selected:null, acquisitionActive:null, trafficSource:"affiliate", gameRoute:"aggregator", gameActive:null, gameSample:null, mobileEdge:null, sbRoute:"inhouse", sbActive:null, sbPractice:false, pmMode:"deposit", pmActive:null, pmEdge:null, pfMode:"account", pfActive:null, pfEdge:null, lgMode:"licensing", lgActive:null, lgEdge:null, cfMode:"identity", cfActive:null, cfEdge:null, crMode:"campaigns", crActive:null, crEdge:null, suMode:"enquiries", suActive:null, suEdge:null, fnMode:"reconciliation", fnActive:null, fnEdge:null, navExpanded:{}, slotStep:0, slotSpinning:false, slotTab:"round", slotLine:0, slotMetric:"rtp" };
let roulette = rouletteState();
let blackjack = blackjackState();
let baccarat = baccaratState();
let crash = crashState();
let sportsbook = sbState();
const scene = byId("scene");
const gameVisibility = () => gamesVisibility(state.gameRoute);
const trafficVisibility = () => acquisitionVisibility(state.trafficSource);
const linksFor = stage => stage?.links ?? [];
let watch;
let redrawMobile;
const mobileDiagramMedia = matchMedia('(max-width: 900px)');
let timings = new Map();

function object(id, className) {
  const subtitle = id === "affiliate" ? "External partner" : "";
  return `<button type="button" class="node ${className}" data-node="${id}" style="--area:${id}"
    aria-pressed="${state.selected === id}" aria-label="${[nodes[id].label,subtitle].filter(Boolean).join(", ")}">
    <img src="${embeddedArt[id]}" data-object="${id}" alt="" width="330" height="330" draggable="false">
    <strong>${label(id)}</strong>${subtitle ? `<small>${subtitle}</small>` : ""}</button>`;
}

function render(focus = "", {preserveExplanation = false} = {}) {
  const explore = state.flow === "explore";
  const acquisition = explore && state.anatomyPath === "players";
  const games = explore && state.anatomyPath === "games";
  const sports = explore && state.anatomyPath === "sports";
  const payments = explore && state.anatomyPath === "payments";
  const platform = explore && state.anatomyPath === "platform";
  const finance = explore && state.anatomyPath === "finance";
  const support = explore && state.anatomyPath === "support";
  const crm = explore && state.anatomyPath === "crm";
  const compliance = explore && state.anatomyPath === "compliance";
  const legal = explore && state.anatomyPath === "legal";
  const sportsSample = sports && sbPracticeEnabled && state.sbPractice;
  const sample = games && state.gameSample === "slots";
  const rouletteSample = games && state.gameSample === "roulette";
  const blackjackSample = games && state.gameSample === "blackjack";
  const baccaratSample = games && state.gameSample === "baccarat";
  const crashSample = games && state.gameSample === "crash";
  const mobileDiagram = explore && mobileDiagramMedia.matches && !state.gameSample && !sportsSample ? operatorDiagramModel(state.anatomyPath) : null;
  const departmentNav = byId("department-nav");
  departmentNav.hidden = !explore;
  departmentNav.parentElement.classList.toggle("anatomy-layout",explore);
  watch?.disconnect();
  redrawMobile = null;
  document.querySelector('.step-panel').hidden = Boolean(mobileDiagram);
  if (explore) departmentNav.innerHTML = anatomyMenu(state.anatomyPath);
  if (mobileDiagram) {
    redrawMobile = mountMobileDiagram(scene,mobileDiagram);
    redrawMobile();
    watch = new ResizeObserver(redrawMobile);
    watch.observe(scene.querySelector('.mobile-flow'));
    scene.querySelectorAll('.mobile-diagram-node').forEach(node=>watch.observe(node));
  }
  else if (acquisition) {
    scene.innerHTML = acquisitionViewer(state.trafficSource,trafficVisibility(),state.acquisitionActive);
    const map = scene.querySelector(".acquisition-map");
    const redraw = () => spaceAcquisitionConnectors(map);
    redraw();
    watch = new ResizeObserver(redraw);
    watch.observe(map);
    map.querySelectorAll(".acquisition-node").forEach(node => watch.observe(node));
  }
  else if (finance) {
    scene.innerHTML = financeViewer(state.fnMode,state.fnActive,state.fnEdge);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-fnnode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (support) {
    scene.innerHTML = supportViewer(state.suMode,state.suActive,state.suEdge);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-sunode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (crm) {
    scene.innerHTML = crmViewer(state.crMode,state.crActive,state.crEdge);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-crnode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (compliance) {
    scene.innerHTML = complianceViewer(state.cfMode,state.cfActive,state.cfEdge);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-cfnode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (legal) {
    scene.innerHTML = legalViewer(state.lgMode,state.lgActive,state.lgEdge);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-lgnode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (platform) {
    scene.innerHTML = platformViewer(state.pfMode,state.pfActive,state.pfEdge);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-pfnode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (payments) {
    scene.innerHTML = paymentsViewer(state.pmMode,state.pmActive,state.pmEdge);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-pmnode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (sportsSample) scene.innerHTML = sbPracticeViewer(sportsbook);
  else if (sports) {
    scene.innerHTML = sportsbookViewer(state.sbRoute,state.sbActive);
    const map = scene.querySelector('.acquisition-map');
    const redraw = () => spaceAcquisitionConnectors(map,'data-sbnode');
    redraw();watch = new ResizeObserver(redraw);watch.observe(map);
    map.querySelectorAll('.acquisition-node').forEach(node=>watch.observe(node));
  }
  else if (crashSample) scene.innerHTML = crashViewer(crash);
  else if (baccaratSample) scene.innerHTML = baccaratViewer(baccarat);
  else if (blackjackSample) scene.innerHTML = blackjackViewer(blackjack);
  else if (rouletteSample) scene.innerHTML = rouletteViewer(roulette);
  else if (sample) scene.innerHTML = slotExampleViewer(state.slotStep,state.slotTab,state.slotLine,state.slotMetric,state.slotSpinning);
  else if (games) {
    scene.innerHTML = gamesViewer(state.gameRoute,gameVisibility(),state.gameActive);
    const map = scene.querySelector(".acquisition-map");
    const redraw = () => spaceAcquisitionConnectors(map,"data-game");
    redraw();
    watch = new ResizeObserver(redraw);
    watch.observe(map);
    map.querySelectorAll(".acquisition-node").forEach(node => watch.observe(node));
  }
  else if (explore && state.anatomyPath) scene.innerHTML = anatomyScene(state.anatomyPath);
  else scene.innerHTML = anatomyScene("players");
  const explanation = byId("explanation");
  const previousScroll = explanation.scrollTop;
  const expandedNotes = preserveExplanation ? [...explanation.querySelectorAll('details[open]')].map(note=>note.querySelector('summary')?.textContent) : [];
  const nextExplanation = acquisition ? acquisitionExplanation(state.trafficSource,trafficVisibility(),state.acquisitionActive)
    : finance ? financeExplanation(state.fnMode,state.fnActive,state.fnEdge) : support ? supportExplanation(state.suMode,state.suActive,state.suEdge) : crm ? crmExplanation(state.crMode,state.crActive,state.crEdge) : compliance ? complianceExplanation(state.cfMode,state.cfActive,state.cfEdge) : legal ? legalExplanation(state.lgMode,state.lgActive,state.lgEdge) : platform ? platformExplanation(state.pfMode,state.pfActive,state.pfEdge) : payments ? paymentsExplanation(state.pmMode,state.pmActive,state.pmEdge) : sportsSample ? sbPracticeExplanation(sportsbook) : sports ? sportsbookExplanation(state.sbRoute,state.sbActive) : crashSample ? crashExplanation(crash) : baccaratSample ? baccaratExplanation(baccarat) : blackjackSample ? blackjackExplanation(blackjack) : rouletteSample ? rouletteExplanation(roulette) : sample ? slotExampleExplanation(state.slotStep,state.slotTab,state.slotLine,state.slotMetric,state.slotSpinning) : games ? gamesExplanation(state.gameRoute,state.gameActive) : anatomyExplanation(state.anatomyPath || "players");
  // A null explanation means the table is animating, with no new decision to explain.
  // Leave the DOM, scroll position and expanded rules untouched until a stable step.
  if (nextExplanation !== null && (!(blackjackSample || baccaratSample || crashSample || sportsSample) || explanation.innerHTML !== nextExplanation)) {
    explanation.innerHTML = nextExplanation;
    if (preserveExplanation) explanation.querySelectorAll('details').forEach(note=>{if(expandedNotes.includes(note.querySelector('summary')?.textContent)) note.open = true;});
    explanation.scrollTop = preserveExplanation && !(blackjackSample || baccaratSample || crashSample || sportsSample) ? previousScroll : 0;
  }
  if (focus) document.querySelector(focus)?.focus({preventScroll:true});
}

document.addEventListener("click",event => {
  const exploreMenu=byId('atlas-explore');
  if(exploreMenu?.open&&!exploreMenu.contains(event.target))exploreMenu.open=false;
  const mobileNode=event.target.closest('[data-mobile-node]');
  if(mobileNode){
    const model=operatorDiagramModel(state.anatomyPath),id=mobileNode.dataset.mobileNode;
    state[model.activeKey]=state[model.activeKey]===id?null:id;
    if(model.edgeKey)state[model.edgeKey]=null;
    state.mobileEdge=null;
    render(`[data-mobile-node="${id}"]`);return;
  }
  const mobileEdge=event.target.closest('[data-mobile-edge]');
  if(mobileEdge){selectMobileEdge(mobileEdge.dataset.mobileEdge);return;}
  if(event.target.closest('[data-mobile-edge-close]')){selectMobileEdge(null);return;}
  const financeEdge=event.target.closest('[data-fnedge]');
  if(financeEdge){state.fnEdge=state.fnEdge===financeEdge.dataset.fnedge?null:financeEdge.dataset.fnedge;state.fnActive=null;render(`[data-fnedge="${financeEdge.dataset.fnedge}"]`);return;}
  const supportEdge=event.target.closest('[data-suedge]');
  if(supportEdge){state.suEdge=state.suEdge===supportEdge.dataset.suedge?null:supportEdge.dataset.suedge;state.suActive=null;render(`[data-suedge="${supportEdge.dataset.suedge}"]`);return;}
  const crmEdge=event.target.closest('[data-credge]');
  if(crmEdge){state.crEdge=state.crEdge===crmEdge.dataset.credge?null:crmEdge.dataset.credge;state.crActive=null;render(`[data-credge="${crmEdge.dataset.credge}"]`);return;}
  const complianceEdge=event.target.closest('[data-cfedge]');
  if(complianceEdge){state.cfEdge=state.cfEdge===complianceEdge.dataset.cfedge?null:complianceEdge.dataset.cfedge;state.cfActive=null;render(`[data-cfedge="${complianceEdge.dataset.cfedge}"]`);return;}
  const legalEdge=event.target.closest('[data-lgedge]');
  if(legalEdge){state.lgEdge=state.lgEdge===legalEdge.dataset.lgedge?null:legalEdge.dataset.lgedge;state.lgActive=null;render(`[data-lgedge="${legalEdge.dataset.lgedge}"]`);return;}
  const platformEdge=event.target.closest('[data-pfedge]');
  if(platformEdge){state.pfEdge=state.pfEdge===platformEdge.dataset.pfedge?null:platformEdge.dataset.pfedge;state.pfActive=null;render(`[data-pfedge="${platformEdge.dataset.pfedge}"]`);return;}
  const paymentEdge=event.target.closest('[data-pmedge]');
  if(paymentEdge){state.pmEdge=state.pmEdge===paymentEdge.dataset.pmedge?null:paymentEdge.dataset.pmedge;state.pmActive=null;render(`[data-pmedge="${paymentEdge.dataset.pmedge}"]`);return;}
  const button = event.target.closest("button");
  if (!button) return;
  if (button.disabled) return;
  if(button.dataset.navView){
    while(baccarat.busy)baccaratAdvance(baccarat);
    while(blackjack.busy)blackjackComplete(blackjack);
    if(roulette.phase==='spinning')rouletteFinish(roulette);
    if(selectAnatomyView(button.dataset.navSection,button.dataset.navView))render('#atlas-explore-toggle');
    return;
  }
  if(button.dataset.fnnode){state.fnActive=state.fnActive===button.dataset.fnnode?null:button.dataset.fnnode;state.fnEdge=null;render(`[data-fnnode="${button.dataset.fnnode}"]`);return;}
  if(button.dataset.sunode){state.suActive=state.suActive===button.dataset.sunode?null:button.dataset.sunode;state.suEdge=null;render(`[data-sunode="${button.dataset.sunode}"]`);return;}
  if(button.dataset.crnode){state.crActive=state.crActive===button.dataset.crnode?null:button.dataset.crnode;state.crEdge=null;render(`[data-crnode="${button.dataset.crnode}"]`);return;}
  if(button.dataset.cfnode){state.cfActive=state.cfActive===button.dataset.cfnode?null:button.dataset.cfnode;state.cfEdge=null;render(`[data-cfnode="${button.dataset.cfnode}"]`);return;}
  if(button.dataset.lgnode){state.lgActive=state.lgActive===button.dataset.lgnode?null:button.dataset.lgnode;state.lgEdge=null;render(`[data-lgnode="${button.dataset.lgnode}"]`);return;}
  if(button.dataset.pfmode){state.pfMode=button.dataset.pfmode;state.pfActive=null;state.pfEdge=null;render(`[data-pfmode="${state.pfMode}"]`);return;}
  if(button.dataset.pfnode){state.pfActive=state.pfActive===button.dataset.pfnode?null:button.dataset.pfnode;state.pfEdge=null;render(`[data-pfnode="${button.dataset.pfnode}"]`);return;}
  if(button.dataset.pmmode){state.pmMode=button.dataset.pmmode;state.pmActive=null;state.pmEdge=null;render(`[data-pmmode="${state.pmMode}"]`);return;}
  if(button.dataset.pmnode){state.pmActive=state.pmActive===button.dataset.pmnode?null:button.dataset.pmnode;state.pmEdge=null;render(`[data-pmnode="${button.dataset.pmnode}"]`);return;}
  if(button.dataset.sbroute){state.sbRoute=button.dataset.sbroute;state.sbActive=null;render(`[data-sbroute="${state.sbRoute}"]`);return;}
  if(button.dataset.sbnode){state.sbActive=state.sbActive===button.dataset.sbnode?null:button.dataset.sbnode;render(`[data-sbnode="${button.dataset.sbnode}"]`);return;}
  if(button.dataset.sbaction){
    const action=button.dataset.sbaction;
    if(action==='open'){if(!sbPracticeEnabled)return;state.sbPractice=true;render('#scene .sample-close');}
    else if(action==='close'){state.sbPractice=false;render('[data-sbaction="open"]');}
    else if(sbAction(sportsbook,action,button.dataset.sbvalue))render();
    return;
  }
  if (button.dataset.crash) {
    if (crashAction(crash,button.dataset.crash,button.dataset.crvalue,performance.now())) render();
    crashSchedule();
    return;
  }
  if (button.dataset.baccarat) {
    if (baccaratAction(baccarat,button.dataset.baccarat,button.dataset.bavalue)) render();
    return;
  }
  while (baccarat.busy) baccaratAdvance(baccarat);
  if (button.dataset.blackjack) {
    if (blackjackAction(blackjack,button.dataset.blackjack,button.dataset.bjvalue)) render();
    return;
  }
  while (blackjack.busy) blackjackComplete(blackjack);
  if (button.dataset.roulette) {
    if (rouletteAction(roulette,button.dataset.roulette,button.dataset.rvalue)) render();
    return;
  }
  if (roulette.phase === 'spinning') {
    if (rouletteFinish(roulette)) render();
  }
  state.slotSpinning = false;
  const {node,close,anatomy,location,acquisition,trafficSource,game,gameRoute,gameSample,sampleClose,slotNext,slotPrevious,slotTab,slotLine,slotMetric} = button.dataset;
  if (gameSample) {
    state.gameSample = gameSample;
    state.gameActive = "lobby";
    Object.assign(state,{slotStep:0,slotTab:"round",slotLine:0,slotMetric:"rtp"});
    render('#scene .sample-close');
  } else if (slotTab) {
    state.slotTab = slotTab;
    render(`[data-slot-tab="${slotTab}"]`);
  } else if (slotLine !== undefined) {
    state.slotLine = Number(slotLine);
    render(`[data-slot-line="${slotLine}"]`);
  } else if (slotMetric) {
    state.slotMetric = slotMetric;
    render(`[data-slot-metric="${slotMetric}"]`);
  } else if (sampleClose !== undefined) {
    const closedSample = state.gameSample;
    state.gameSample = null;
    state.gameActive = "lobby";
    state.slotSpinning = false;
    render(`[data-game-sample="${closedSample}"]`);
  } else if (slotNext !== undefined || slotPrevious !== undefined) {
    state.slotStep = slotPrevious !== undefined ? Math.max(0,state.slotStep-1) : (state.slotStep+1)%4;
    state.slotLine = 0;
    state.slotSpinning = slotNext !== undefined && state.slotStep === 2;
    render('#scene [data-slot-next]');

  } else if (gameRoute) {
    state.gameRoute = gameRoute;
    state.gameActive = null;
    render(`[data-game-route="${gameRoute}"]`);
  } else if (game) {
    state.gameSample = null;
    state.gameActive = state.gameActive === game ? null : game;
    const region = button.closest("#scene") ? "#scene" : "#department-nav";
    render(`${region} [data-game="${game}"]`);
  } else if (trafficSource && trafficSource !== state.trafficSource) {
    state.trafficSource = trafficSource;
    state.acquisitionActive = null;
    render(`[data-traffic-source="${trafficSource}"]`);
  } else if (acquisition) {
    state.acquisitionActive = state.acquisitionActive === acquisition ? null : acquisition;
    const region = button.closest("#scene") ? "#scene" : "#department-nav";
    render(`${region} [data-acquisition="${acquisition}"]`);
  } else if (anatomy !== undefined) {
    const section=anatomy.split('/')[0];
    if(anatomyViewGroups()[section]){
      const sameSection=state.anatomyPath.split('/')[0]===section;
      const expanded=state.navExpanded[section]??sameSection;
      state.navExpanded[section]=sameSection?!expanded:true;
    }
    state.gameSample = null;
    state.sbPractice = false;
    state.anatomyPath = anatomy;
    render(`[data-anatomy="${anatomy}"]`);
  } else if (location !== undefined || (node && state.flow === "explore")) {
    state.anatomyPath = location ?? node;
    render(state.anatomyPath ? `[data-anatomy="${state.anatomyPath}"]` : '[data-anatomy="players"]');
  } else if (node) {
    state.selected = state.selected === node ? null : node;
    render(`[data-node="${node}"]`);
  } else if (close !== undefined) {
    const previous = state.selected;
    state.selected = null;
    render(`[data-node="${previous}"]`);
  }
});
document.addEventListener('input',event=>{
  if(event.target.id==='sb-stake'){
    sbAction(sportsbook,'stake',event.target.value);
    const price=sportsbook.quote;
    const output=byId('sb-potential');
    if(output)output.textContent=price!==null&&Number.isFinite(sportsbook.stake)&&sportsbook.stake>=1?sbMoney(sportsbook.stake*price):'—';
  }
});
document.addEventListener('change',event=>{
  if(event.target.id==='cr-stake'||event.target.id==='cr-auto'){
    const action=event.target.id==='cr-stake'?'stake':'auto';
    crashAction(crash,action,event.target.value,performance.now());
  }
});
function highlightRouletteBet(event) {
  if (state.gameSample !== 'roulette' || roulette.phase === 'spinning') return;
  const bet=event.target.closest('[data-roulette="bet"]');
  const numbers=rouletteBets[bet?.dataset.rvalue]?.numbers ?? [];
  scene.querySelectorAll('.r-number').forEach(cell=>cell.classList.toggle('r-covered',numbers.includes(Number(cell.dataset.rvalue.slice(1)))));
}
scene.addEventListener('pointerover',highlightRouletteBet);
scene.addEventListener('focusin',highlightRouletteBet);
scene.addEventListener('pointerleave',()=>scene.querySelectorAll('.r-covered').forEach(cell=>cell.classList.remove('r-covered')));
document.addEventListener("animationend",event => {
  if (event.animationName === "ba-deal-complete" && event.target.matches('.ba-animation-gate')) {
    if (baccaratAdvance(baccarat) && state.gameSample === 'baccarat') render("", {preserveExplanation:true});
    return;
  }
  if (event.animationName === "bj-animation-complete" && event.target.matches('.bj-animation-gate')) {
    if (blackjackComplete(blackjack) && state.gameSample === 'blackjack') render("", {preserveExplanation:true});
    return;
  }
  if (event.animationName === "r-ball-orbit" && event.target.matches('.r-ball-orbit')) {
    if (rouletteFinish(roulette) && state.gameSample === 'roulette') render("", {preserveExplanation:true});
    return;
  }
  if (event.animationName !== "slot-reel-spin" || !event.target.matches('[data-slot-spin-end]') || !state.slotSpinning) return;
  state.slotSpinning = false;
  if (state.gameSample === "slots" && state.slotStep === 2 && state.slotTab === "round") render('#scene [data-slot-next]', {preserveExplanation:true});
});
document.addEventListener("keydown",event => {
  if(event.key==='Escape'&&byId('atlas-explore')?.open){
    event.preventDefault();byId('atlas-explore').open=false;byId('atlas-explore-toggle').focus();return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-mobile-edge]')){
    event.preventDefault();selectMobileEdge(event.target.dataset.mobileEdge);return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-fnedge]')){
    event.preventDefault();const id=event.target.dataset.fnedge;state.fnEdge=state.fnEdge===id?null:id;state.fnActive=null;render(`[data-fnedge="${id}"]`);return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-suedge]')){
    event.preventDefault();const id=event.target.dataset.suedge;state.suEdge=state.suEdge===id?null:id;state.suActive=null;render(`[data-suedge="${id}"]`);return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-credge]')){
    event.preventDefault();const id=event.target.dataset.credge;state.crEdge=state.crEdge===id?null:id;state.crActive=null;render(`[data-credge="${id}"]`);return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-cfedge]')){
    event.preventDefault();const id=event.target.dataset.cfedge;state.cfEdge=state.cfEdge===id?null:id;state.cfActive=null;render(`[data-cfedge="${id}"]`);return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-lgedge]')){
    event.preventDefault();const id=event.target.dataset.lgedge;state.lgEdge=state.lgEdge===id?null:id;state.lgActive=null;render(`[data-lgedge="${id}"]`);return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-pfedge]')){
    event.preventDefault();const id=event.target.dataset.pfedge;state.pfEdge=state.pfEdge===id?null:id;state.pfActive=null;render(`[data-pfedge="${id}"]`);return;
  }
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-pmedge]')){
    event.preventDefault();const id=event.target.dataset.pmedge;state.pmEdge=state.pmEdge===id?null:id;state.pmActive=null;render(`[data-pmedge="${id}"]`);return;
  }
  if(event.key==='Escape'&&state.flow==='explore'&&state.anatomyPath==='sports'&&state.sbPractice){state.sbPractice=false;render('[data-sbaction="open"]');return;}
  if (event.key === "Escape" && state.gameSample) {
    rouletteFinish(roulette);
    while (baccarat.busy) baccaratAdvance(baccarat);
    while (blackjack.busy) blackjackComplete(blackjack);
    const closedSample = state.gameSample;
    state.gameSample = null;
    state.gameActive = "lobby";
    state.slotSpinning = false;
    render(`[data-game-sample="${closedSample}"]`);
  }
});
function selectMobileEdge(id){
 const model=operatorDiagramModel(state.anatomyPath);
 const selected=model.edge===id?null:id;
 if(model.edgeKey)state[model.edgeKey]=selected;
 state.mobileEdge=selected;state[model.activeKey]=null;
 render(selected?'[data-mobile-edge-close]':'#scene .mobile-diagram-heading h2');
 if(selected)scene.querySelector('.mobile-edge-explanation').scrollIntoView({block:'nearest'});
}
byId('department-nav').addEventListener('focusout',event=>{
 const menu=byId('atlas-explore');
 if(menu?.open&&event.relatedTarget&&!menu.contains(event.relatedTarget))menu.open=false;
});
byId('department-nav').addEventListener('toggle',event=>{
 if(event.target.id!=='atlas-explore'||!event.target.open)return;
 const menu=event.target.querySelector('.atlas-explore-menu');
 const current=menu.querySelector('[aria-current="page"]');
 menu.scrollTop=current.offsetTop-menu.offsetTop-menu.clientHeight/2;
},true);
mobileDiagramMedia.addEventListener('change',()=>render());
render();
const refreshConnectionLabels=()=>{
 if(redrawMobile){redrawMobile();return;}
 const map=scene.querySelector('.acquisition-map');if(!map)return;
 const attribute=['data-fnnode','data-sunode','data-crnode','data-cfnode','data-lgnode','data-pfnode','data-pmnode','data-sbnode','data-game','data-acquisition'].find(a=>map.querySelector('.acquisition-node['+a+']'));
 if(attribute)spaceAcquisitionConnectors(map,attribute);
};
if(document.fonts){document.fonts.ready.then(refreshConnectionLabels);document.fonts.addEventListener('loadingdone',refreshConnectionLabels);}
