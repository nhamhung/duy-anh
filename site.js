const themeButton = document.querySelector("#theme");
const themeKey = "duy-anh-portfolio-theme";
const preference = window.matchMedia("(prefers-color-scheme: dark)");

function updateLabel() {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "Light" : "Dark";
  themeButton.textContent = next + " mode";
  return next.toLowerCase();
}

function applyPreference() {
  document.documentElement.dataset.theme = preference.matches ? "dark" : "light";
}

applyPreference();
let manualTheme = false;
try {
  const saved = localStorage.getItem(themeKey);
  if (saved === "light" || saved === "dark") {
    document.documentElement.dataset.theme = saved;
    manualTheme = true;
  }
} catch {
  // The theme still works when storage is unavailable.
}

themeButton.addEventListener("click", () => {
  manualTheme = true;
  document.documentElement.dataset.theme = updateLabel();
  try {
    localStorage.setItem(themeKey, document.documentElement.dataset.theme);
  } catch {
    // Keep the selected mode for the current page.
  }
  updateLabel();
});
preference.addEventListener("change", () => {
  if (!manualTheme) applyPreference();
  updateLabel();
});
updateLabel();
themeButton.hidden = false;

const menu = document.querySelector("#menu");
const links = document.querySelector("#links");
const narrow = matchMedia("(max-width: 780px)");
function showMenu(open) {
  menu.hidden = !narrow.matches;
  menu.setAttribute("aria-expanded",String(open));
  links.hidden = narrow.matches && !open;
}
showMenu(false);
narrow.addEventListener("change", () => showMenu(false));
menu.addEventListener("click", () => showMenu(links.hidden));
links.addEventListener("click", () => showMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && narrow.matches && !links.hidden) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".nav")) showMenu(false);
});

// Weighted, undirected edges. Each frame represents one decision by Dijkstra's algorithm.
const points = {A:[32,142], B:[123,48], C:[131,224], D:[230,100],
  E:[251,233], F:[352,47], G:[356,174], H:[450,123]};
const edges = [['A','B',4],['A','C',2],['B','C',1],['B','D',2],['C','D',6],
  ['C','E',5],['D','E',1],['D','F',5],['D','G',4],['E','G',2],['F','G',1],['F','H',2],['G','H',6]];
const vertices = Object.keys(points);
const byId = id => document.getElementById(id);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const nodeButtons = {};
const edgeGroups = [];
const svg = byId('edges');

for (const [a,b,cost] of edges) {
  const [x,y] = points[a], [u,v] = points[b];
  const group = document.createElementNS(svg.namespaceURI,'g');
  group.innerHTML = `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>
    <text x="${(x+u)/2}" y="${(y+v)/2+6}">${cost}</text>`;
  svg.append(group);
  edgeGroups.push(group);
}
byId('weights').textContent = edges.map(([a,b,w])=>a+' to '+b+': '+w).join('; ');
for (const [name,[x,y]] of Object.entries(points)) {
  const node = document.createElement('button');
  node.textContent = name;
  node.style.left = x/480*100+'%';
  node.style.top = y/278*100+'%';
  node.addEventListener('click',()=>selectNode(name));
  byId('nodes').append(node);
  nodeButtons[name] = node;
}

function solve(source, target) {
  const costs = Object.fromEntries(vertices.map(v=>[v,Infinity]));
  costs[source] = 0;
  const settled = new Set();
  const previous = {};
  const steps = [];
  function record(message, active, path = []) {
    steps.push({message, active, path, settled:[...settled], costs:{...costs}});
  }
  record('Start at '+source+' with cost 0. Find the cheapest route to '+target+'.');
  while (!settled.has(target)) {
    const current = vertices.filter(v=>!settled.has(v)).sort((a,b)=>costs[a]-costs[b])[0];
    settled.add(current);
    if (current === target) break;
    edges.forEach(([a,b,w],i)=>{
      if (a !== current && b !== current) return;
      const other = a === current ? b : a;
      if (settled.has(other)) return;
      const candidate = costs[current]+w;
      const old = costs[other];
      let decision = 'Keep '+old+'.';
      if (candidate < old) {
        costs[other] = candidate;
        previous[other] = i;
        decision = isFinite(old) ? 'Improve '+old+' to '+candidate+'.' : 'Set '+other+' to '+candidate+'.';
      }
      record(current+' → '+other+' : '+costs[current]+' + '+w+' = '+candidate+'. '+decision,i);
    });
  }
  const path = [], route = [target];
  while (route[0] !== source) {
    const index = previous[route[0]];
    path.push(index);
    route.unshift(edges[index].slice(0,2).find(n=>n!==route[0]));
  }
  record(route.join(' → ')+' · Minimum cost: '+costs[target],null,path.reverse());
  return steps;
}

let source='A', target='H', picking='', frames, index, timer, playing;
function render(play=false) {
  clearTimeout(timer);
  const frame = picking ? {path:[], settled:[], costs:{}} : frames[index];
  const done = index === frames.length-1;
  playing = play && !done && !picking;
  const pair = edges[frame.active]?.slice(0,2) || [];
  edgeGroups.forEach((g,i)=>{
    const pathIndex = frame.path.indexOf(i);
    // Draw each edge in the direction of travel, including routes from right to left.
    if (frame.active === i || pathIndex >= 0) {
      const [a,b] = edges[i];
      const forward = frame.costs[a] < frame.costs[b];
      const [x,y] = points[forward ? a : b];
      const [u,v] = points[forward ? b : a];
      const line = g.querySelector('line');
      for (const [key,n] of Object.entries({x1:x,y1:y,x2:u,y2:v})) line.setAttribute(key,n);
    }
    g.classList.toggle('current',frame.active===i);
    g.classList.toggle('best',pathIndex>=0);
    g.style.setProperty('--delay',pathIndex*120+'ms');
  });
  for (const [v,button] of Object.entries(nodeButtons)) {
    const endpoint = v===source ? 'Start' : v===target ? 'End' : '';
    const cost = frame.costs[v];
    button.classList.toggle('settled',frame.settled.includes(v));
    button.classList.toggle('selected',Boolean(endpoint));
    button.classList.toggle('destination',v===target);
    button.classList.toggle('active',pair.includes(v));
    button.classList.toggle('best',frame.path.some(i=>edges[i].slice(0,2).includes(v)));
    button.setAttribute('aria-label', [v,endpoint,Number.isFinite(cost)?'Cost '+cost:'Unvisited'].filter(Boolean).join(', '));
  }
  byId('route').textContent = (source||'?')+' → '+(target||'?');
  byId('readout').setAttribute('aria-live',playing?'off':'polite');
  byId('readout').textContent = picking ? 'Choose a '+picking+' node on the graph.' : frame.message;
  byId('play').textContent = playing?'Pause':done?'Done':index?'Resume':'Play';
  byId('step').disabled = byId('play').disabled = done || Boolean(picking);
  byId('choose').textContent = picking ? 'Cancel' : 'Change endpoints';
  if (playing) timer=setTimeout(()=>{ index++; render(true); },1050);
}

function reset(play) {
  picking='';
  frames=solve(source,target);
  index=0;
  render(play);
}
let original;
function choose() {
  if (picking) {
    [source,target]=original;
    picking='';
  } else {
    original=[source,target];
    source=target=null;
    picking='start';
  }
  render();
}
function selectNode(v) {
  if (!picking) choose();
  if (picking==='start') {
    source=v;
    picking='destination';
    render();
  } else if (v!==source) {
    target=v;
    reset(!motion.matches);
  } else {
    byId('readout').textContent='Choose a different destination from '+source+'.';
  }
}
byId('choose').onclick=()=>{choose(); if(picking)nodeButtons.A.focus({preventScroll:true});};
byId('demo').addEventListener('keydown',e=>{if(e.key==='Escape'&&picking){choose();byId('choose').focus();}});
byId('play').onclick=()=>render(!playing);
byId('step').onclick=()=>{index++;render();};
byId('replay').onclick=()=>{if(picking)choose();reset(!motion.matches);};
byId('try-graph').onclick=()=>{source='A';target='H';reset(false);byId('step').focus({preventScroll:true});};
motion.addEventListener('change',()=>render(false));
reset(!motion.matches);

// Thumbnails and the new-tab link use the same flattened, redacted image.
const viewer = document.querySelector('#certificate');
const scan = viewer.querySelector('.scan');
const photo = viewer.querySelector('img');
const zoomLevels = [1, 1.5, 2, 3, 4];
let zoomIndex = 0;
function sizePhoto(level) {
  if (!photo.naturalWidth || !viewer.open) return;
  const centreX = photo.width > scan.clientWidth ? (scan.scrollLeft + scan.clientWidth / 2) / photo.width : 0.5;
  const centreY = photo.height > scan.clientHeight ? (scan.scrollTop + scan.clientHeight / 2) / photo.height : 0.5;
  zoomIndex = level;
  const fit = Math.min((scan.clientWidth - 16) / photo.naturalWidth, (scan.clientHeight - 16) / photo.naturalHeight);
  photo.style.width = Math.floor(photo.naturalWidth * fit * zoomLevels[level])+'px';
  viewer.querySelector('output').textContent = zoomLevels[level]*100+'%';
  viewer.querySelector('#shrink').disabled = level===0;
  viewer.querySelector('#grow').disabled = level===zoomLevels.length-1;
  scan.scrollLeft = level ? centreX * photo.width - scan.clientWidth/2 : 0;
  scan.scrollTop = level ? centreY * photo.height - scan.clientHeight/2 : 0;
}
photo.addEventListener('load',()=>sizePhoto(0));
new ResizeObserver(()=>sizePhoto(zoomIndex)).observe(scan);
document.querySelectorAll('a.proof').forEach(link=>{
  link.addEventListener('click',event=>{
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewer.querySelector('#proof-title').textContent = link.dataset.title;
    viewer.querySelector('#separate').href = link.href;
    photo.alt = 'Certificate for Nguyen Duy Anh — '+link.dataset.title;
    photo.src = link.href;
    viewer.showModal();
    sizePhoto(0);
  });
});
viewer.querySelector('#dismiss').onclick = ()=>viewer.close();
viewer.querySelector('#grow').onclick = ()=>sizePhoto(zoomIndex+1);
viewer.querySelector('#shrink').onclick = ()=>sizePhoto(zoomIndex-1);
viewer.querySelector('#fit').onclick = ()=>sizePhoto(0);
viewer.addEventListener('click',event=>{if(event.target===viewer) viewer.close();});
