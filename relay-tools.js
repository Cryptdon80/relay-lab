/* RelayLab prep tools, 2026-12-24. Strategy lab for the event window.
   Theme stress test, head to head duel, demo script, hour planner, pitch timer.
   All numbers come from the deterministic engine in scoring.js. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!window.LabScoring) return;
  function inputs() {
    return { theme: $("theme").value, track: $("track").value, hours: +$("hours").value,
      team: +$("team").value, demo: +$("demo").value, risk: +$("risk").value };
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* Theme stress test: rank every concept under six pretend themes. */
  var THEMES = ["community care", "education learning students", "family story connection",
    "work team productivity", "climate crisis relief", "access health support"];
  function stress() {
    var base = inputs(), stats = {};
    THEMES.forEach(function (theme) {
      window.LabScoring.rank(Object.assign({}, base, { theme: theme })).forEach(function (r, i) {
        var s = stats[r.id] || (stats[r.id] = { name: r.name, ranks: [], wins: 0, worst: 0 });
        s.ranks.push(i + 1); if (i === 0) s.wins++; s.worst = Math.max(s.worst, i + 1);
      });
    });
    var rows = Object.values(stats).map(function (s) {
      s.avg = s.ranks.reduce(function (a, b) { return a + b; }, 0) / s.ranks.length; return s;
    }).sort(function (a, b) { return a.avg - b.avg || b.wins - a.wins; });
    $("stressOut").innerHTML = rows.map(function (s) {
      return '<div class="stress-row"><div><b>' + esc(s.name) + '</b><br><span>Average rank ' +
        s.avg.toFixed(1) + ' of 6, worst rank ' + s.worst + '</span></div><b>' +
        (s.wins ? s.wins + (s.wins === 1 ? " theme win" : " theme wins") : "no win") + "</b></div>";
    }).join("") + '<p style="margin:12px 0 0;color:#d6daf5">Most theme proof: <b style="color:#fff">' +
      esc(rows[0].name) + "</b>. It survives the widest range of secret themes under your current hours, team and risk settings.</p>";
  }

  /* Head to head: top two under current inputs, axis by axis. */
  function duel() {
    var ranked = window.LabScoring.rank(inputs()), a = ranked[0], b = ranked[1];
    var axes = a.parts.map(function (p, i) {
      var bv = b.parts[i].value;
      return '<div class="duel-axis"><span class="' + (p.value >= bv ? "win" : "") + '">' + p.value.toFixed(0) +
        '</span><span>' + esc(p.label) + '</span><span class="' + (bv > p.value ? "win" : "") + '">' + bv.toFixed(0) + "</span></div>";
    }).join("");
    var winsA = a.parts.filter(function (p, i) { return p.value >= b.parts[i].value; }).length;
    $("duelOut").innerHTML = '<div class="duel-head"><span>' + esc(a.name) + " " + a.total.toFixed(1) +
      '</span><span>vs</span><span>' + esc(b.name) + " " + b.total.toFixed(1) + "</span></div>" + axes +
      '<p style="margin:12px 0 0;color:#d6daf5">' + esc(a.name) + " takes " + winsA + " of 6 axes and leads by " +
      (a.total - b.total).toFixed(1) + " points. Fallback stays warm: if the theme punishes " + esc(a.name) +
      ", " + esc(b.name) + " is one pivot away.</p>";
  }

  /* Ninety second demo script for the current top pick. */
  function script() {
    var top = window.LabScoring.rank(inputs())[0];
    var steps = [
      ["0:00", "Open on the painful moment, no logo slide. Say who is stuck and what just went wrong."],
      ["0:10", "Introduce " + top.name + " in one sentence: " + top.pitch],
      ["0:25", "Live core loop: " + top.demoMoment],
      ["0:55", "Show the receipt or proof state. Name exactly what the system caught that a human would miss."],
      ["1:15", "State the limit plainly: " + top.killRisk],
      ["1:25", "Close with the first move you shipped in the window: " + top.firstMove]
    ];
    $("scriptOut").innerHTML = steps.map(function (s) {
      return '<div class="script-step"><b>' + s[0] + "</b><span>" + esc(s[1]) + "</span></div>";
    }).join("");
    return top;
  }

  function refreshTools() { stress(); duel(); script(); }
  ["theme", "track", "hours", "team", "demo", "risk"].forEach(function (id) {
    $(id).addEventListener("input", refreshTools);
  });
  document.querySelectorAll("[data-preset]").forEach(function (b) {
    b.addEventListener("click", function () { setTimeout(refreshTools, 30); });
  });
  refreshTools();

  /* Export the full prep pack as a file. */
  $("exportBtn").addEventListener("click", function () {
    var inp = inputs(), ranked = window.LabScoring.rank(inp), top = ranked[0];
    var lines = ["STRATEGY PACK FOR THE EVENT WINDOW.", "Theme input: " + (inp.theme || "not set"),
      "Target: " + inp.track + ", " + inp.hours + " build hours, team of " + inp.team, "",
      "Ranking:"].concat(ranked.map(function (r, i) {
        return (i + 1) + ". " + r.name + " " + r.total.toFixed(1) + "/100. " + r.why;
      })).concat(["", "Top pick: " + top.name, "Pitch: " + top.pitch,
        "Demo moment: " + top.demoMoment, "First move in window: " + top.firstMove,
        "Kill risk: " + top.killRisk, "",
        "Event code must be written fresh inside the official window."]);
    var blob = new Blob([lines.join("\n")], { type: "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "relaylab-prep-pack.txt"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    $("exportMsg").textContent = "Prep pack downloaded.";
  });

  /* Hour budget planner. */
  $("planBtn").addEventListener("click", function () {
    var total = +$("planTotal").value || 0, sleep = +$("planSleep").value || 0,
      video = +$("planVideo").value || 0, breaks = +$("planBreaks").value || 0;
    var build = total - sleep - video - breaks;
    var verdict = build < 0 ? "That plan is already over the window. Cut scope before kickoff, not sleep during it."
      : build < 16 ? "Tight. Pick a concept needing under " + Math.max(8, Math.floor(build)) + " hours and freeze features early."
      : "Workable. Protect the video block and shoot the demo twice.";
    $("planOut").textContent = "Build time left: " + build.toFixed(1) + " hours of " + total +
      ".\nSleep " + sleep + "h, video and writeup " + video + "h, meals and breaks " + breaks + "h.\n" + verdict;
    var hours = $("hours");
    if (build > 0) { hours.value = Math.max(8, Math.min(72, Math.round(build)));
      hours.dispatchEvent(new Event("input", { bubbles: true })); }
  });

  /* Sixty second pitch timer with checkpoints. No audio recorded. */
  var timer = null, left = 60;
  var MARKS = { 60: "Problem. One sentence, one person, one painful moment.",
    45: "Demo. Show the handoff moment working, not slides about it.",
    25: "Proof. Show the receipt, the catch, the number that changed.",
    10: "Close. Limit stated plainly, then the ask.", 0: "Time. Stop clean. That is the pitch." };
  function tick() {
    $("timerOut").textContent = left + " seconds left. " + (MARKS[left] || "Keep going.");
    if (left <= 0) { clearInterval(timer); timer = null; return; }
    left--;
  }
  $("timerStart").addEventListener("click", function () {
    clearInterval(timer); left = 60; tick(); timer = setInterval(tick, 1000);
  });
  $("timerStop").addEventListener("click", function () {
    clearInterval(timer); timer = null;
    $("timerOut").textContent = "Stopped at " + left + " seconds left. Ready to run it again.";
  });

  /* Save inputs and gates on this device only. */
  var KEY = "relaylab-prep-v1";
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) {
      ["theme", "track", "hours", "team", "demo", "risk"].forEach(function (id) {
        if (saved[id] !== undefined && $(id)) $(id).value = saved[id];
      });
      document.querySelectorAll(".gate").forEach(function (g, i) { g.checked = !!(saved.gates || [])[i]; });
      $("theme").dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelectorAll(".gate").forEach(function (g) {
        g.dispatchEvent(new Event("change", { bubbles: true })); });
      refreshTools();
    }
  } catch (e) { /* storage unavailable, lab still works */ }
  function save() {
    try {
      var data = inputs();
      data.gates = Array.from(document.querySelectorAll(".gate")).map(function (g) { return g.checked; });
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) { /* ignore */ }
  }
  ["theme", "track", "hours", "team", "demo", "risk"].forEach(function (id) {
    $(id).addEventListener("input", save);
  });
  document.querySelectorAll(".gate").forEach(function (g) { g.addEventListener("change", save); });
  $("resetBtn").addEventListener("click", function () {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    $("exportMsg").textContent = "Saved prep cleared on this device.";
  });
})();
