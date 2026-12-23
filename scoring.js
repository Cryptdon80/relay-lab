// Prep concept scoring engine. Deterministic, no network, no submission code.
(function(root){
const CONCEPTS=[
 {
  "id": "care-relay",
  "name": "Care Relay",
  "tag": "Handoff packet",
  "pitch": "A one screen handoff packet for a caregiver, clinic volunteer or family member: what changed, what is due next, what must never be missed, with a read back check before the baton passes.",
  "keywords": [
   "care",
   "health",
   "family",
   "community",
   "help",
   "support",
   "access",
   "wellbeing"
  ],
  "creativity": 84,
  "technical": 72,
  "practical": 93,
  "design": 88,
  "demoWow": 82,
  "pivot": 88,
  "hoursNeeded": 22,
  "complexity": 5,
  "risk": 4,
  "tracks": [
   "theme",
   "solo",
   "general"
  ],
  "demoMoment": "Pass a live packet from one persona to the next and watch the missed item get caught by the read back.",
  "killRisk": "Drifting into medical advice. Keep it to handoff clarity, never diagnosis.",
  "firstMove": "Seed three personas and one messy real handoff, then build the packet and read back loop only."
 },
 {
  "id": "shift-relay",
  "name": "Shift Relay",
  "tag": "Workplace handover",
  "pitch": "Shift handover for small teams where open risks carry a visible baton state: owned, waiting, or dropped, with an end of shift receipt.",
  "keywords": [
   "work",
   "team",
   "productivity",
   "business",
   "operations",
   "safety",
   "communication"
  ],
  "creativity": 78,
  "technical": 80,
  "practical": 90,
  "design": 84,
  "demoWow": 76,
  "pivot": 82,
  "hoursNeeded": 26,
  "complexity": 6,
  "risk": 5,
  "tracks": [
   "general",
   "theme"
  ],
  "demoMoment": "Drop a task mid handover and show the receipt naming exactly who owns it now.",
  "killRisk": "Looking like a generic task list. The baton state and receipt are the product.",
  "firstMove": "Model baton states first, then one board, then the receipt."
 },
 {
  "id": "study-relay",
  "name": "Study Relay",
  "tag": "Peer learning chain",
  "pitch": "Students pass an explanation along a chain. Each person must teach it back in their own words, and the chain shows where understanding broke.",
  "keywords": [
   "education",
   "learning",
   "students",
   "school",
   "knowledge",
   "youth",
   "teach"
  ],
  "creativity": 90,
  "technical": 70,
  "practical": 84,
  "design": 90,
  "demoWow": 88,
  "pivot": 76,
  "hoursNeeded": 24,
  "complexity": 5,
  "risk": 5,
  "tracks": [
   "theme",
   "solo",
   "pitch"
  ],
  "demoMoment": "Break the chain on purpose, then repair it with a better teach back live.",
  "killRisk": "Becoming a quiz app. The chain break visual is the memorable moment.",
  "firstMove": "Build the chain visual with seeded explanations before any accounts."
 },
 {
  "id": "relief-relay",
  "name": "Relief Relay",
  "tag": "Community aid routing",
  "pitch": "Neighbours post a need, helpers claim one leg at a time, and the need travels visibly until it is met, with no helper carrying the whole load.",
  "keywords": [
   "community",
   "aid",
   "relief",
   "climate",
   "crisis",
   "neighbours",
   "social",
   "good"
  ],
  "creativity": 88,
  "technical": 76,
  "practical": 86,
  "design": 86,
  "demoWow": 84,
  "pivot": 90,
  "hoursNeeded": 30,
  "complexity": 6,
  "risk": 6,
  "tracks": [
   "theme",
   "general",
   "pitch"
  ],
  "demoMoment": "Route one urgent need through three helpers in ninety seconds.",
  "killRisk": "Trust and safety scope. Demo with seeded local data and clear limits.",
  "firstMove": "One need, three legs, one map style board. No payments, no chat sprawl."
 },
 {
  "id": "memory-relay",
  "name": "Memory Relay",
  "tag": "Family story chain",
  "pitch": "A family passes a story prompt across generations. Each voice note adds one chapter, and the finished relay plays back as a single keepsake.",
  "keywords": [
   "family",
   "story",
   "memory",
   "culture",
   "connection",
   "creativity",
   "media"
  ],
  "creativity": 94,
  "technical": 68,
  "practical": 76,
  "design": 93,
  "demoWow": 92,
  "pivot": 70,
  "hoursNeeded": 28,
  "complexity": 6,
  "risk": 6,
  "tracks": [
   "pitch",
   "theme",
   "solo"
  ],
  "demoMoment": "Play a three generation relay that assembles itself on screen.",
  "killRisk": "Audio permissions eating the window. Ship text chapters with optional voice.",
  "firstMove": "Seed a finished relay first so the demo never starts empty."
 },
 {
  "id": "access-relay",
  "name": "Access Relay",
  "tag": "Accessible journey handoff",
  "pitch": "A journey plan that hands off between transport, venue and companion, flagging the exact leg where accessibility breaks.",
  "keywords": [
   "access",
   "accessibility",
   "transport",
   "travel",
   "inclusion",
   "disability",
   "city"
  ],
  "creativity": 86,
  "technical": 82,
  "practical": 88,
  "design": 82,
  "demoWow": 80,
  "pivot": 84,
  "hoursNeeded": 34,
  "complexity": 7,
  "risk": 7,
  "tracks": [
   "theme",
   "general"
  ],
  "demoMoment": "Show a step free route break at one leg, then reroute around it live.",
  "killRisk": "Real transit data. Use a seeded city slice and say so plainly.",
  "firstMove": "Seed one neighbourhood with honest data labels, then the break detector."
 }
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function themeFit(c,theme){
 const words=String(theme||"").toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);
 if(!words.length)return 55;
 let hits=0;words.forEach(w=>{if(c.keywords.some(k=>k.includes(w)||w.includes(k)))hits++});
 return clamp(38+62*(hits/words.length)+c.pivot*0.18,0,100);
}
function scoreOne(c,inp){
 const fit=themeFit(c,inp.theme);
 const buildability=clamp(100-Math.max(0,c.hoursNeeded-inp.hours)*2.4-(c.complexity-5)*3+(inp.team-1)*7,5,100);
 const demo=clamp(c.demoWow*0.72+inp.demo*2.8,0,100);
 const riskFit=clamp(100-Math.abs(c.risk-inp.risk)*8,10,100);
 const trackBoost=(c.tracks.includes(inp.track)?8:0);
 const parts=[
  {label:"Creativity",value:c.creativity},{label:"Technical",value:c.technical},
  {label:"Practical",value:c.practical},{label:"Theme fit",value:fit},
  {label:"Buildable",value:buildability},{label:"Demo",value:demo}];
 let total=c.creativity*.18+c.technical*.17+c.practical*.19+c.design*.12+fit*.14+buildability*.12+demo*.08;
 total=clamp((total+trackBoost*.35+(riskFit-70)*.04)*0.94-2,0,100);
 const why=total>=78?"Strong across the rubric with a demo judges can grasp in under a minute.":
  total>=68?"Credible pick. Protect the core loop and cut every side feature early.":
  "Risky under these inputs. Only pick it if the theme fit is unmistakable at kickoff.";
 return {...c,total,parts,why,fit,buildability};
}
function rank(inp){return CONCEPTS.map(c=>scoreOne(c,inp)).sort((a,b)=>b.total-a.total)}
const api={CONCEPTS,rank,scoreOne,themeFit};
if(typeof module!=="undefined"&&module.exports)module.exports=api;root.LabScoring=api;
})(typeof window!=="undefined"?window:globalThis);
