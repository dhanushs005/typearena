export const passages = {
  Easy: [
    'Morning light came through the tall kitchen window while the kettle began to hum on the stove. Outside, a delivery truck stopped at the corner and two sparrows hopped along the brick wall looking for crumbs.',
    'The old wooden ferry crossed the harbor in twenty minutes. Passengers leaned against the green railing, watching small fishing boats rock gently in the wake as fog lifted off the distant hills.',
    'Every Saturday morning the street market filled with canvas tents and wooden crates of fruit. Neighbors stopped to compare tomatoes, trade bread recipes, and carry paper bags back up the hill.',
    'Rain tapped lightly on the tin roof of the workshop all afternoon. Inside, freshly planed cedar smelled sharp and warm while brass hinges sat lined up neatly along the edge of the workbench.',
    'At low tide the wet sand stretched far past the pier, reflecting orange clouds in shallow pools. A dog chased gulls along the waterline until a wave rolled in and sent everyone back toward the dunes.',
    'The library reading room stayed quiet except for the turn of heavy pages and the soft tick of the wall clock. Sunlight moved slowly across the oak tables as afternoon settled over the courtyard.',
  ],
  Medium: [
    'Mechanical keyboards rely on individual spring-loaded switches beneath each keycap rather than a single rubber sheet. Different switch designs alter actuation force, travel distance, and acoustic pitch, which is why two boards with identical layouts can feel completely different under your fingers.',
    'Before lighthouses used electric beacons, keepers trimmed multi-wick oil lamps by hand and wound heavy clockwork weights every few hours. Those weights turned large glass Fresnel lenses across mercury baths so ships miles offshore could tell one headland apart from another.',
    'Sourdough fermentation depends on wild yeast and lactic acid bacteria living together in flour and water. Cooler proofing slows yeast activity while allowing bacteria more time to produce organic acids, shifting the final loaf toward a sharper tang and an open, chewy crumb.',
    'Early cartographers drew coastlines from compass bearings, lead-line soundings, and dead reckoning logbooks kept aboard wooden ships. Small errors in longitude stacked up over long crossings until accurate marine chronometers finally allowed navigators to fix their east-west position at sea.',
    'City trees lower street temperatures by shading asphalt and releasing moisture through their leaves. Narrow root trenches and compacted soil cut their lifespan sharply, so modern streetscape plans use structural soil cells beneath sidewalks to hold both water and pedestrian paving.',
    'Vinyl records store sound as a continuous physical groove pressed into PVC. As a diamond stylus tracks tiny lateral and vertical deflections along the spiral wall, a cartridge converts mechanical vibration into voltage changes that an amplifier sends out to the speakers.',
  ],
  Hard: [
    'In 1869, Dmitri Mendeleev arranged 63 known elements by atomic weight and noticed repeating chemical properties every few columns. Rather than force mismatched elements into occupied slots, he left blank spaces and predicted the density, melting point, and oxide ratios of gallium, scandium, and germanium years before anyone isolated them.',
    'Suspended cable-stayed bridges carry deck loads directly from angled steel stays to tall concrete or steel pylons, reducing the massive anchorages required by traditional suspension spans. Engineers tune individual cable tensions within tight tolerances (often +/- 1.5%) so wind-induced vortex shedding never excites resonant oscillations.',
    'Acoustic concert halls balance early lateral reflections against overall reverberation time: too much absorption leaves strings thin and dry, whereas excessive decay blurs fast orchestral passages. Variable canopies, timber-slatted walls, and upholstered seating help keep decay close to 1.9 seconds whether the auditorium is full or empty.',
    'PostgreSQL implements Multi-Version Concurrency Control (MVCC) so readers never block writers and writers never block readers. Instead of overwriting rows in place, updates append new tuple versions tagged with transaction IDs; background vacuum workers later reclaim dead space once older snapshots finish.',
    'Photographers shooting film in harsh midday sun often meter for shadow detail and pull development by 20% to tame highlight contrast. Because negative emulsions tolerate overexposure far better than underexposure, preserving silver density in dark regions avoids muddy, grain-heavy prints later in the darkroom.',
    'Submarine fiber-optic cables cross ocean basins at depths exceeding 6,000 meters, wrapped in copper conductors, steel armor wires, and polyethylene insulation. Optical repeaters spaced every 60 to 80 kilometers amplify attenuated laser pulses inline using erbium-doped fiber pumped by shore-fed high-voltage DC.',
  ],
  Code: [
    'export function debounce(fn, wait = 200) { let timer = null; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), wait); }; }',
    'const groupBy = (items, key) => items.reduce((acc, item) => { const k = item[key]; (acc[k] ??= []).push(item); return acc; }, {});',
    'async function fetchJson(url, signal) { const res = await fetch(url, { signal }); if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); }',
    'function clamp(value, min, max) { if (Number.isNaN(value)) return min; return Math.min(Math.max(value, min), max); }',
    'const formatDuration = (sec) => { const m = Math.floor(sec / 60); const s = sec % 60; return `${m}:${String(s).padStart(2, "0")}`; };',
    'function binarySearch(nums, target) { let lo = 0, hi = nums.length - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (nums[mid] === target) return mid; nums[mid] < target ? (lo = mid + 1) : (hi = mid - 1); } return -1; }',
  ],
}

export function getRandomPassage(level = 'Medium', exclude = '', duration = 30) {
  const list = passages[level] || passages.Medium
  const count = duration >= 120 ? 3 : duration >= 60 || (level === 'Code' && duration >= 30) ? 2 : 1
  const excludeFirst = exclude.split(' ')[0] ? list.find(p => exclude.startsWith(p)) : ''
  const pool = list.filter(p => p !== exclude && p !== excludeFirst)
  const source = pool.length ? pool : list

  const picked = []
  const available = [...source]
  for (let i = 0; i < Math.min(count, list.length); i += 1) {
    const candidates = available.length ? available : list.filter(p => !picked.includes(p))
    const index = Math.floor(Math.random() * candidates.length)
    const choice = candidates[index]
    picked.push(choice)
    const pos = available.indexOf(choice)
    if (pos !== -1) available.splice(pos, 1)
  }

  return picked.join(' ')
}
