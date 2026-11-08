/*
 * session.js — Live run state for one delivery of an exercise instance.
 *
 * Pure functions only: no DOM, no storage. ui/sync.js persists and broadcasts.
 *
 *   create(exercise)            new session (with a frozen snapshot of the instance)
 *   apply(session, cmd, now)    reducer: returns the next session state
 *   slides(session)             effective slide list (branches, skips, postpones applied)
 *   project(session, now)       AUDIENCE projection — the only thing the stage ever sees
 *   facilitatorView(...)        facilitator-only projection for the presenter / private overlay
 *
 * Confidentiality boundary: project() copies only public, released content of
 * the current slide, already localised to the session language. Facilitator
 * notes, true reliability, future injects and unrevealed hidden facts never
 * leave this module through it.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const t = (key, vars, lang) => BK.t(key, vars, lang);
  const B = () => BK.engine.branching;
  const isBranching = (sess) => sess.instance.format === "branching";
  const isCustom = (sess) => sess.instance.format === "custom";
  /** Decision deadline setting: when the countdown runs out, the decision is made for the room. */
  const deadlineOn = (sess) => !!(sess && sess.instance.settings && sess.instance.settings.decisionDeadline);
  /** A slide whose discussion countdown the click/arrow "advance" rule respects (with deadlines, choices too). */
  const timedSlide = (slide, sess) => !!slide && (slide.type === "discussion" || (slide.type === "custom" && slide.timer > 0) || (slide.type === "choice" && deadlineOn(sess)));
  /** Minutes a branching choice gets when the decision deadline is on. */
  const CHOICE_DEADLINE_MINUTES = 3;

  // Inject types that carry a system-assigned severity (shown on stage); human messages do not.
  const SYSTEM_TYPES = new Set(["siemAlert", "edrAlert", "authLog", "networkEvidence", "logExcerpt", "backupReport", "ticket", "forensicFinding", "threatIntel", "advisory", "statusPage"]);

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  // ---- Creation ---------------------------------------------------------------------------

  function create(exercise, now) {
    const t0 = now || Date.now();
    const instance = clone(exercise);
    const injects = {};
    const branching = instance.format === "branching";
    (branching ? instance.pages : instance.stages).forEach((s) =>
      s.injects.forEach((i) => {
        if (i.enabled !== false) injects[i.id] = { state: "pending", stageId: s.id, releasedAt: null };
      })
    );
    const first = branching ? { id: "title" } : instance.slides[0];
    const startPage = branching ? B().landing(instance, instance.start, []).pageId : null;
    return Object.assign({
      id: BK.dom.uid("ses"),
      kind: "session",
      exerciseId: exercise.id,
      title: instance.title,
      createdAt: new Date(t0).toISOString(),
      updatedAt: new Date(t0).toISOString(),
      rev: 1,
      status: "running",
      lang: instance.settings.lang,
      stageTheme: instance.settings.stageTheme,
      position: { slideId: first.id, step: 0, index: 0 },
      injects,
      decisions: {},
      reconsider: {},
      observations: [],
      actions: [],
      meters: {},
      complications: [],
      activeComplication: null,
      deadlines: {},
      activeDeadline: null,
      challenges: {},
      activeChallenge: null,
      interrupts: {},
      activeInterrupt: null,
      objectives: {},
      scorecard: {},
      notes: "",
      paused: false,
      pausedTimers: null,
      screen: "normal",
      clock: { elapsedMs: 0, runningSince: t0 },
      timer: { stageId: null, durationMs: 0, remainingMs: 0, runningSince: null },
      recoveredAt: null,
      log: [{ at: new Date(t0).toISOString(), type: "start" }],
      instance
    }, branching ? { route: [{ pageId: startPage, at: new Date(t0).toISOString(), option: null, num: B().passageNum(B().page(instance, startPage), []) }], flags: [] } : {});
  }

  // ---- Pressure meters -------------------------------------------------------------------------------
  // The story's world, not the team's performance: three 0–5 meters with a starting value, moved by the
  // facilitator (sess.meters holds the adjustments) and, in branching runs, by the effects of chosen options.

  const METERS = [{ id: "trust", start: 4 }, { id: "regulator", start: 1 }, { id: "media", start: 1 }];
  const METER_MAX = 5;

  function optionEffects(sess) {
    const sum = {};
    if (!isBranching(sess)) return sum;
    sess.route.forEach((r) => {
      const pg = r.option && B().page(sess.instance, r.pageId);
      const opt = pg && pg.choice && pg.choice.options.find((o) => o.key === r.option);
      Object.entries((opt && opt.effects) || {}).forEach(([k, v]) => (sum[k] = (sum[k] || 0) + v));
    });
    return sum;
  }

  /** Current meter values, clamped to 0–5. */
  function meterValues(sess) {
    const fx = optionEffects(sess);
    const adj = sess.meters || {};
    return METERS.map((m) => ({ id: m.id, value: Math.max(0, Math.min(METER_MAX, m.start + (adj[m.id] || 0) + (fx[m.id] || 0))) }));
  }

  // ---- Complication deck -----------------------------------------------------------------------------

  /** Draw the next card: seeded from the exercise seed and the number drawn so far, never a repeat. */
  function drawComplication(sess, at, key) {
    const deck = BK.data.complications.cards;
    const used = new Set((sess.complications || []).map((c) => c.id));
    const left = deck.filter((c) => !used.has(c.id));
    if (!left.length) return null;
    const rng = BK.rng.create(sess.instance.seed + "/complications/" + used.size);
    const card = left[rng.int(0, left.length - 1)];
    sess.complications = (sess.complications || []).concat({ id: card.id, key: key || null, drawnAt: new Date(at).toISOString(), shownAt: null });
    return card;
  }

  /** "auto" mode: one card ready (not shown) at each new stage after the first, or every fourth choice. */
  function autoComplication(sess, at) {
    if (sess.instance.settings.complications !== "auto" || sess.status === "ended") return;
    let key = null;
    if (isBranching(sess)) {
      const n = Math.floor(sess.route.filter((r) => r.option).length / 4);
      if (n >= 1) key = "choices-" + n;
    } else if (isCustom(sess)) {
      // Custom decks have no stages: one card per timed (discussion) slide after the first.
      const { list, idx, slide } = locate(sess);
      if (timedSlide(slide) && list.slice(0, idx).some(timedSlide)) key = slide.id;
    } else {
      const { slide } = locate(sess);
      const stage = slide && slide.stageId ? stageById(sess, slide.stageId) : null;
      if (stage && stage.index >= 1) key = stage.id;
    }
    if (key && !(sess.complications || []).some((c) => c.key === key)) drawComplication(sess, at, key);
  }

  const RECONSIDER_VERDICTS = ["keep", "reverse", "unsure"];

  /**
   * What a reconsider slide shows: the earlier decision as the room recorded it (option and own words),
   * the new pressure, and the verdict once given. Public: it is the room's own record.
   */
  function reconsiderContent(sess, stage, lang) {
    const inst = sess.instance;
    const src = inst.stages.find((x) => x.decision && x.decision.id === stage.reconsider.decision);
    const d = src && src.decision;
    const log = d && sess.decisions[d.id];
    const opt = log && log.option && d ? d.options.find((o) => o.key === log.option) : null;
    const v = (sess.reconsider || {})[stage.id] || null;
    return {
      stageNumber: stageNumber(sess, stage.id),
      fromStageNumber: src ? stageNumber(sess, src.id) : null,
      fromStageTitle: src ? L(src.title, lang) : "",
      question: d ? L(d.question, lang) : "",
      recorded: !!log,
      option: opt ? { key: opt.key, text: L(opt.text, lang) } : null,
      text: log ? log.text || "" : "",
      pressure: L(stage.reconsider.pressure, lang),
      verdict: v ? v.verdict : null,
      note: v ? v.note : ""
    };
  }

  // ---- Decision points: deadlines and challenge cards -----------------------------------------------
  // A decision point is a discussion stage's decision (keyed by decision id) or a branching page's
  // choice (keyed by page id). Both features read only public data: question, options, owner, names.

  /** The decision point for a key, with the option the room chose (live, so a changed decision counts). */
  function decisionPoint(sess, key) {
    const inst = sess.instance;
    const log = sess.decisions[key] || null;
    if (isBranching(sess)) {
      const pg = B().page(inst, key);
      if (!pg || !pg.choice) return null;
      const ceo = (inst.entities.people || {}).ceo;
      return { key, question: pg.choice.question, options: pg.choice.options, interrupts: pg.interrupts || [], log, chosen: log ? pg.choice.options.find((o) => o.key === log.option) || null : null, owner: ceo ? ceo.name : null, ownerRole: ceo ? "ceo" : null, num: B().seenNum(sess, key) };
    }
    if (isCustom(sess)) return null;
    const st = inst.stages.find((x) => x.decision && x.decision.id === key);
    if (!st) return null;
    const d = st.decision;
    return { key, question: d.question, options: d.options, interrupts: d.interrupts || [], log, chosen: log && log.option ? d.options.find((o) => o.key === log.option) || null : null, owner: d.authorityName || null, ownerRole: d.authority || null, stageId: st.id };
  }

  /** The option the clock picks when the room runs out of time: seeded, so a re-run picks the same one. */
  function deadlinePick(sess, key, options) {
    if (!options.length) return null;
    return options[BK.rng.create(sess.instance.seed + "/deadline/" + key).int(0, options.length - 1)];
  }

  /** What the room sees when time ran out: the question and the option chosen for them. */
  function deadlineContent(sess, key, lang) {
    const dl = (sess.deadlines || {})[key];
    const dp = dl && decisionPoint(sess, key);
    if (!dp) return null;
    const opt = dp.options.find((o) => o.key === dl.option);
    return { key, branching: isBranching(sess), question: L(dp.question, lang), owner: dp.owner || "", option: opt ? { key: opt.key, text: L(opt.text, lang) } : null };
  }

  const CHALLENGE_OUTCOMES = ["held", "changed", "unsure"];

  /**
   * A challenge card's content: one of the three pushback cards written for the option the room chose
   * (entry.option, entry.index). Public: authored for the room, like the options themselves.
   */
  function challengeContent(sess, key, lang) {
    const entry = (sess.challenges || {})[key];
    const dp = entry && decisionPoint(sess, key);
    const opt = dp && dp.options.find((o) => o.key === entry.option);
    const card = opt && (opt.pushback || [])[entry.index];
    if (!card) return null;
    return { key, option: { key: opt.key, text: L(opt.text, lang) }, index: entry.index, title: L(card.title, lang), text: L(card.text, lang), question: L(dp.question, lang), outcome: entry.outcome, shown: !!entry.shownAt };
  }

  /** The three challenges written for the option the room has chosen at a decision point (may be empty). */
  function challengeChoices(sess, key, lang) {
    const dp = decisionPoint(sess, key);
    if (!dp || !dp.chosen) return [];
    return (dp.chosen.pushback || []).map((c, index) => ({ index, title: L(c.title, lang), text: L(c.text, lang) }));
  }

  // ---- Interrupts ---------------------------------------------------------------------------------
  // Twists the facilitator plays at decision points the room has reached. Each is triggered by what
  // the room chose there, or did not choose; until the room has decided, both are offered with their
  // trigger, so the facilitator can step in mid-discussion. A played outcome is shown to the room and
  // its fact stays in play; it can reopen the decision and move the pressure meters.

  /** Decision points reached so far, current first: discussion decisions up to this stage, or visited branching pages. */
  function reachedPoints(sess) {
    if (isCustom(sess)) return [];
    if (isBranching(sess)) {
      const seen = [];
      sess.route.filter((r) => !r.auto).forEach((r) => seen.includes(r.pageId) || seen.push(r.pageId));
      return seen.reverse().filter((id) => (B().page(sess.instance, id) || {}).choice);
    }
    const { slide } = locate(sess);
    const stage = slide && slide.stageId ? stageById(sess, slide.stageId) : null;
    const upto = stage ? stage.index : -1;
    return sess.instance.stages.filter((s, i) => i <= upto && s.decision).map((s) => s.decision.id).reverse();
  }

  const authoredKey = (o) => (o ? o.authored || o.key : null);

  /** Whether an interrupt fits what the room chose at its decision point (null while undecided). */
  function interruptApplies(ir, dp) {
    if (!dp.chosen) return null;
    const k = authoredKey(dp.chosen);
    return ir.when && ir.when.chosen ? ir.when.chosen === k : !!(ir.when && ir.when.notChosen) && ir.when.notChosen !== k;
  }

  /** Every interrupt the facilitator can play now (or has played), for the presenter. */
  function interruptOptions(sess, lang) {
    const out = [];
    reachedPoints(sess).forEach((key, n) => {
      const dp = decisionPoint(sess, key);
      if (!dp) return;
      (dp.interrupts || []).forEach((ir) => {
        const used = (sess.interrupts || {})[key + "/" + ir.id] || null;
        const fits = interruptApplies(ir, dp);
        if (fits === false && !used) return;
        const trig = dp.options.find((o) => authoredKey(o) === (ir.when.chosen || ir.when.notChosen));
        out.push({
          key,
          id: ir.id,
          ref: key + "/" + ir.id,
          current: n === 0,
          decided: fits !== null,
          question: L(dp.question, lang),
          where: dp.stageId ? stageNumber(sess, dp.stageId) : dp.num,
          trigger: { kind: ir.when.chosen ? "chosen" : "notChosen", option: trig ? L(trig.text, lang) : "" },
          title: L(ir.title, lang),
          used: used ? used.outcome : null,
          outcomes: (ir.outcomes || []).map((o, index) => ({ index, label: L(o.label, lang), text: L(o.text, lang), fact: L(o.fact, lang), reopen: !!o.reopen, meters: o.meters || {} }))
        });
      });
    });
    return out;
  }

  /** A played interrupt's content: title, what the room is told, and the fact that stays in play. */
  function interruptContent(sess, ref, lang) {
    const entry = (sess.interrupts || {})[ref];
    const dp = entry && decisionPoint(sess, entry.key);
    const ir = dp && (dp.interrupts || []).find((x) => x.id === entry.id);
    const o = ir && ir.outcomes[entry.outcome];
    if (!o) return null;
    return { ref, key: entry.key, title: L(ir.title, lang), label: L(o.label, lang), text: L(o.text, lang), fact: L(o.fact, lang), reopened: !!entry.reopened, at: entry.at, where: dp.stageId ? stageNumber(sess, dp.stageId) : dp.num, question: L(dp.question, lang) };
  }

  /** Facts in play from played interrupts, oldest first (public: the room has been told them). */
  function standingFacts(sess, lang) {
    return Object.keys(sess.interrupts || {})
      .map((ref) => interruptContent(sess, ref, lang))
      .filter(Boolean)
      .sort((a, b) => (a.at < b.at ? -1 : 1))
      .map((c) => c.fact);
  }

  /** Move the room to a played challenge or interrupt: it is shown in place of the next slide. */
  function goToPlayed(sess, id) {
    const fresh = slides(sess);
    const i = fresh.findIndex((x) => x.id === id);
    if (i >= 0) moveTo(sess, fresh, i, true);
  }

  /** At most this many challenges and interrupts are offered for one choice. */
  const OFFER_MAX = 3;

  /**
   * What the facilitator can add right after the room's choice: the challenges written for the chosen
   * option and the interrupts that fit it (each with its outcomes), at most three of each, none played.
   */
  function choiceOffer(sess, key, lang) {
    const dp = decisionPoint(sess, key);
    if (!dp || !dp.chosen || sess.instance.settings.challenges === false) return null;
    const played = (sess.challenges || {})[key];
    const challenges = played && played.option === dp.chosen.key ? [] : challengeChoices(sess, key, lang).slice(0, OFFER_MAX);
    const interrupts = (dp.interrupts || [])
      .filter((ir) => interruptApplies(ir, dp) === true && !(sess.interrupts || {})[key + "/" + ir.id])
      .slice(0, OFFER_MAX)
      .map((ir) => ({ id: ir.id, title: L(ir.title, lang), outcomes: (ir.outcomes || []).map((o, index) => ({ index, label: L(o.label, lang), text: L(o.text, lang), fact: L(o.fact, lang), reopen: !!o.reopen })) }));
    if (!challenges.length && !interrupts.length) return null;
    return { key, question: L(dp.question, lang), option: { key: isBranching(sess) ? "" : dp.chosen.key, text: L(dp.chosen.text, lang) }, challenges, interrupts };
  }

  const ACTION_STATUS = ["open", "progress", "done", "dropped"];
  const ACTION_PRIORITY = ["high", "medium", "low"];

  /** Keep an action's fields to known strings so storage, exports and imports agree. */
  function normaliseAction(a) {
    const str = (v, max) => String(v == null ? "" : v).slice(0, max);
    return {
      id: str(a.id, 80),
      text: str(a.text, 1000).trim(),
      owner: str(a.owner, 200),
      due: /^\d{4}-\d{2}-\d{2}$/.test(a.due || "") ? a.due : "",
      verify: str(a.verify, 1000),
      priority: ACTION_PRIORITY.includes(a.priority) ? a.priority : "medium",
      status: ACTION_STATUS.includes(a.status) ? a.status : "open",
      source: ["manual", "suggested", "observation"].includes(a.source) ? a.source : "manual",
      sourceRef: str(a.sourceRef, 80),
      createdAt: str(a.createdAt, 40),
      doneAt: a.doneAt ? str(a.doneAt, 40) : null
    };
  }

  // ---- Clocks -----------------------------------------------------------------------------

  function elapsedMs(sess, now) {
    const c = sess.clock;
    return c.elapsedMs + (c.runningSince ? Math.max(0, now - c.runningSince) : 0);
  }

  function timerRemaining(sess, now) {
    const tm = sess.timer;
    return tm.runningSince ? tm.remainingMs - Math.max(0, now - tm.runningSince) : tm.remainingMs;
  }

  function stopClock(sess, now) {
    sess.clock.elapsedMs = elapsedMs(sess, now);
    sess.clock.runningSince = null;
  }

  function stopTimer(sess, now) {
    sess.timer.remainingMs = timerRemaining(sess, now);
    sess.timer.runningSince = null;
  }

  // ---- Effective slides -----------------------------------------------------------------------

  function stageById(sess, id) {
    return sess.instance.stages.find((s) => s.id === id) || null;
  }

  function branchActive(sess, cond) {
    const d = sess.decisions[cond.decision];
    return !!d && (!cond.option || d.option === cond.option);
  }

  /** Branch injects of a stage made active by recorded decisions. */
  function activeBranchInjects(sess, stage) {
    const ids = new Set();
    stage.branches.forEach((b) => {
      if (branchActive(sess, b.when)) b.addInjects.forEach((id) => ids.add(id));
    });
    return stage.branchInjects.filter((i) => ids.has(i.id));
  }

  function findInject(sess, id) {
    for (const s of isBranching(sess) ? sess.instance.pages : sess.instance.stages) {
      const hit = s.injects.find((i) => i.id === id) || (s.branchInjects || []).find((i) => i.id === id);
      if (hit) return hit;
    }
    return null;
  }

  /** Injects currently belonging to a stage (postpones moved in/out, skips removed, branches added), in time order. */
  function stageInjects(sess, stageId) {
    const out = [];
    sess.instance.stages.forEach((s) =>
      s.injects.forEach((i) => {
        const st = sess.injects[i.id];
        if (st && st.stageId === stageId && st.state !== "skipped") out.push(i);
      })
    );
    const stage = stageById(sess, stageId);
    if (stage) activeBranchInjects(sess, stage).forEach((i) => out.push(i));
    return out.sort((a, b) => a.at - b.at);
  }

  function publicStageInjects(sess, stageId) {
    return stageInjects(sess, stageId).filter((i) => i.visibility === "public");
  }

  const AFTER_INJECTS = new Set(["data", "twist", "discussion", "decision"]);

  /** Effective slide list with index. Recomputed from the instance and session state. */
  /**
   * The slide list, with every challenge and interrupt the facilitator played inserted as its own
   * slide right after the choice it answers (discussion: the stage's decision; branching: the page's
   * choice), in the order they were played.
   */
  function slides(sess) {
    const list = baseSlides(sess);
    if (isCustom(sess)) return list;
    const after = {};
    const add = (anchor, item) => (after[anchor] = (after[anchor] || []).concat(item));
    const anchorOf = (key) => {
      if (isBranching(sess)) return { anchor: "choice:" + key, extra: { pageId: key } };
      const st = sess.instance.stages.find((x) => x.decision && x.decision.id === key);
      return st ? { anchor: "decision:" + st.id, extra: { stageId: st.id } } : null;
    };
    const played = [];
    Object.keys(sess.challenges || {}).forEach((key) => {
      const ch = sess.challenges[key];
      if (ch && ch.shownAt) played.push({ at: ch.shownAt, key, slide: { id: "played:c:" + key, type: "played", kind: "challenge", key } });
    });
    Object.keys(sess.interrupts || {}).forEach((ref) => {
      const it = sess.interrupts[ref];
      if (it) played.push({ at: it.at, key: it.key, slide: { id: "played:i:" + ref, type: "played", kind: "interrupt", key: it.key, ref } });
    });
    played.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).forEach((p) => {
      const a = anchorOf(p.key);
      if (a) add(a.anchor, Object.assign(p.slide, a.extra));
    });
    if (!played.length) return list;
    const out = [];
    list.forEach((s) => {
      out.push(s);
      (after[s.id] || []).forEach((x) => out.push(x));
    });
    return out.map((s, index) => Object.assign({}, s, { index }));
  }

  function baseSlides(sess) {
    if (isBranching(sess)) return B().slides(sess);
    if (isCustom(sess)) return sess.instance.slides.map((s, index) => ({ id: s.id, type: "custom", index, timer: s.timerMinutes || 0 }));
    const audience = sess.instance.settings.audience;
    const wanted = BK.engine.slides.injectSlideWanted;
    const out = [];
    const insertedFor = new Set();

    const insertMoved = (stageId) => {
      if (insertedFor.has(stageId)) return;
      insertedFor.add(stageId);
      Object.keys(sess.injects).forEach((id) => {
        const st = sess.injects[id];
        const inj = findInject(sess, id);
        if (st.stageId === stageId && inj && inj.stageId !== stageId && st.state !== "skipped" && wanted(inj, audience)) {
          out.push({ id: "inject:" + stageId + ":" + id, type: "inject", stageId, injectId: id, moved: true });
        }
      });
    };

    sess.instance.slides.forEach((sl) => {
      if (sl.stageId && AFTER_INJECTS.has(sl.type)) insertMoved(sl.stageId);
      if (sl.type === "inject") {
        if (sl.condition && !branchActive(sess, sl.condition)) return;
        if (!sl.condition) {
          const st = sess.injects[sl.injectId];
          if (!st || st.state === "skipped" || st.stageId !== sl.stageId) return;
        }
      }
      out.push(sl);
    });
    return out.map((s, index) => Object.assign({}, s, { index }));
  }

  /** Number of reveal steps on a slide (0 = no steps). */
  function stepCount(sess, slide) {
    if (isBranching(sess)) return B().stepCount(sess, slide);
    if (slide.type === "timeline") return publicStageInjects(sess, slide.stageId).length;
    if (slide.type === "discussion") {
      const s = stageById(sess, slide.stageId);
      return s ? s.questions.length + s.challenges.length : 0;
    }
    return 0;
  }

  function locate(sess) {
    const list = slides(sess);
    let idx = list.findIndex((s) => s.id === sess.position.slideId);
    if (idx < 0) idx = Math.min(sess.position.index || 0, list.length - 1);
    return { list, idx, slide: list[idx] };
  }

  // ---- Release bookkeeping ------------------------------------------------------------------------

  function release(sess, id, now) {
    const st = sess.injects[id] || (sess.injects[id] = { state: "pending", stageId: (findInject(sess, id) || {}).stageId, releasedAt: null });
    if (st.state !== "released") {
      st.state = "released";
      st.releasedAt = new Date(now).toISOString();
      st.releasedAtElapsed = elapsedMs(sess, now);
      sess.log.push({ at: st.releasedAt, type: "release", injectId: id });
    }
  }

  /** Landing on a slide releases what it shows; entering a discussion arms that stage's timer. */
  /** The branching page a countdown belongs to (page discussion: the page id; choice deadline: "choice:<page>"). */
  const timerPage = (id) => (id && id.startsWith("choice:") ? id.slice(7) : id);

  function onPosition(sess, now) {
    const { slide } = locate(sess);
    if (!slide) return;
    if (slide.type === "inject") release(sess, slide.injectId, now);
    if (slide.type === "timeline") publicStageInjects(sess, slide.stageId).slice(0, sess.position.step).forEach((i) => release(sess, i.id, now));
    if (slide.type === "discussion" && slide.pageId && sess.timer.stageId !== slide.pageId) {
      const pg = B().page(sess.instance, slide.pageId);
      const ms = ((pg.discuss && pg.discuss.minutes) || 4) * 60000;
      sess.timer = { stageId: slide.pageId, durationMs: ms, remainingMs: ms, runningSince: null };
    } else if (slide.type === "custom" && slide.timer > 0 && sess.timer.stageId !== slide.id) {
      const ms = slide.timer * 60000;
      sess.timer = { stageId: slide.id, durationMs: ms, remainingMs: ms, runningSince: null };
    } else if (slide.type === "discussion" && !slide.pageId && sess.timer.stageId !== slide.stageId) {
      const stage = stageById(sess, slide.stageId);
      const ms = (stage.discussionMinutes || 5) * 60000;
      sess.timer = { stageId: slide.stageId, durationMs: ms, remainingMs: ms, runningSince: null };
    } else if (slide.type === "choice" && deadlineOn(sess) && sess.timer.stageId !== slide.id && sess.status !== "ended") {
      // Decision deadline: the current choice gets its own countdown, running from the moment it shows.
      const cur = sess.route[sess.route.length - 1];
      if (cur.pageId === slide.pageId && !cur.option) {
        const ms = CHOICE_DEADLINE_MINUTES * 60000;
        sess.timer = { stageId: slide.id, durationMs: ms, remainingMs: ms, runningSince: sess.paused ? null : now };
      }
    } else if (!isBranching(sess) && slide.stageId && sess.timer.stageId !== slide.stageId) {
      // Moving into another stage always gives that stage a fresh countdown, stopped: the previous one
      // (still running, or already past zero) never carries over. Earlier slides of a stage already show
      // (and can start) that stage's discussion time, instead of 00:00.
      const stage = stageById(sess, slide.stageId);
      const ms = ((stage && stage.discussionMinutes) || 5) * 60000;
      sess.timer = { stageId: slide.stageId, durationMs: ms, remainingMs: ms, runningSince: null };
    } else if (isBranching(sess) && slide.pageId && timerPage(sess.timer.stageId) !== slide.pageId) {
      // Branching: the same on a new page. Its discussion time is ready when it has a discussion stop.
      const pg = B().page(sess.instance, slide.pageId);
      const ms = sess.instance.settings.mode === "hybrid" && pg && pg.discuss ? ((pg.discuss.minutes) || 4) * 60000 : 0;
      sess.timer = { stageId: ms ? slide.pageId : null, durationMs: ms, remainingMs: ms, runningSince: null };
    }
  }

  function releasedCount(sess, stageId) {
    return publicStageInjects(sess, stageId).filter((i) => sess.injects[i.id] && sess.injects[i.id].state === "released").length;
  }

  function moveTo(sess, list, idx, forward) {
    const slide = list[Math.max(0, Math.min(list.length - 1, idx))];
    const n = stepCount(sess, slide);
    let step = 0;
    if (n > 0) step = forward ? Math.max(1, slide.type === "timeline" ? releasedCount(sess, slide.stageId) : 1) : n;
    sess.position = { slideId: slide.id, step: Math.min(step, n), index: slide.index };
    // A challenge or interrupt is about the moment it was played: moving to another slide takes it off the stage.
    sess.activeChallenge = null;
    sess.activeInterrupt = null;
  }

  // ---- Reducer ------------------------------------------------------------------------------------

  /**
   * Apply a command and return the next state. Commands:
   *  next | advance | prev | first | last | gotoStage{index} | gotoSlide{slideId} | gotoInject{injectId}
   *  timerToggle | timerReset | timerAdd{ms} | pauseToggle | screen{value} | langToggle | lang{value}
   *  themeToggle | theme{value} | release{injectId} | postpone{injectId} | skip{injectId} | unskip{injectId}
   *  decision{decisionId, entry} | recover | end
   *  choose{option} | unchoose                      (branching exercises only)
   */
  function apply(prev, cmd, now) {
    const sess = clone(prev);
    const at = now || Date.now();
    const ended = sess.status === "ended";
    const { list, idx, slide } = locate(sess);

    switch (cmd.type) {
      case "advance":
        // A click on the stage: once every question on a discussion slide is showing, the first
        // click starts the countdown instead of leaving the slide; a click while it runs moves on.
        if (timedSlide(slide, sess) && !sess.paused && !ended && !sess.timer.runningSince && sess.position.step >= stepCount(sess, slide) && timerRemaining(sess, at) > 0) {
          sess.timer.runningSince = at;
          break;
        }
      // falls through
      case "next": {
        sess.activeDeadline = null;
        sess.activeChallenge = null;
        sess.activeInterrupt = null;
        const n = stepCount(sess, slide);
        if (sess.position.step < n) sess.position.step++;
        else if (idx < list.length - 1) moveTo(sess, list, idx + 1, true);
        break;
      }
      case "prev": {
        sess.activeDeadline = null;
        sess.activeChallenge = null;
        sess.activeInterrupt = null;
        const min = slide && slide.type === "timeline" ? 1 : slide && stepCount(sess, slide) ? 1 : 0;
        if (sess.position.step > min) sess.position.step--;
        else if (idx > 0) moveTo(sess, list, idx - 1, false);
        break;
      }
      case "first": moveTo(sess, list, 0, true); break;
      case "last": moveTo(sess, list, list.length - 1, true); break;
      case "choose":
      case "unchoose": {
        // cmd.option is the option key; cmd.nth (1-based, offered order) is accepted too.
        if (!isBranching(sess) || ended) break;
        // Choosing works from any slide of the current page (the presenter's buttons); undo works anywhere.
        if (cmd.type === "choose" && !(slide && slide.pageId === sess.route[sess.route.length - 1].pageId)) break;
        let key = cmd.option;
        if (cmd.type === "choose" && cmd.nth) {
          const opt = B().offered(B().page(sess.instance, slide.pageId).choice, sess.flags)[cmd.nth - 1];
          key = opt && opt.key;
        }
        const target = cmd.type === "choose" ? B().choose(sess, key, at) : B().unchoose(sess, at);
        if (!target) break;
        const fresh = slides(sess);
        const i = fresh.findIndex((x) => x.id === target);
        if (i >= 0) moveTo(sess, fresh, i, true);
        break;
      }
      case "gotoStage": {
        // A branching run has no stages: the digit keys choose option 1–4 on a choice slide instead.
        if (isBranching(sess)) {
          if (ended || cmd.index > 3 || !(slide && slide.type === "choice" && slide.pageId === sess.route[sess.route.length - 1].pageId)) break;
          const pg = B().page(sess.instance, slide.pageId);
          const opt = B().offered(pg.choice, sess.flags)[cmd.index];
          const target = opt && B().choose(sess, opt.key, at);
          const fresh = target && slides(sess);
          const i = fresh ? fresh.findIndex((x) => x.id === target) : -1;
          if (i >= 0) moveTo(sess, fresh, i, true);
          break;
        }
        const stage = sess.instance.stages[cmd.index];
        if (!stage) break;
        const target = list.findIndex((s) => s.stageId === stage.id);
        if (target >= 0) moveTo(sess, list, target, true);
        break;
      }
      case "gotoSlide": {
        const target = list.findIndex((s) => s.id === cmd.slideId);
        if (target >= 0) moveTo(sess, list, target, true);
        break;
      }
      case "gotoInject": {
        const target = list.findIndex((s) => s.injectId === cmd.injectId);
        if (target >= 0) moveTo(sess, list, target, true);
        break;
      }
      case "timerToggle":
        if (sess.paused || ended) break;
        if (sess.timer.runningSince) stopTimer(sess, at);
        else if (timerRemaining(sess, at) > 0) sess.timer.runningSince = at;
        break;
      case "timerReset":
        stopTimer(sess, at);
        sess.timer.remainingMs = sess.timer.durationMs;
        break;
      case "timerAdd": {
        const running = !!sess.timer.runningSince;
        stopTimer(sess, at);
        sess.timer.remainingMs = Math.max(0, sess.timer.remainingMs + cmd.ms);
        sess.timer.durationMs = Math.max(sess.timer.durationMs, sess.timer.remainingMs);
        if (running && sess.timer.remainingMs > 0) sess.timer.runningSince = at;
        break;
      }
      case "pauseToggle":
        if (ended) break;
        if (!sess.paused) {
          sess.pausedTimers = { clock: !!sess.clock.runningSince, timer: !!sess.timer.runningSince };
          stopClock(sess, at);
          stopTimer(sess, at);
          sess.paused = true;
          sess.status = "paused";
        } else {
          const p = sess.pausedTimers || { clock: true, timer: false };
          if (p.clock) sess.clock.runningSince = at;
          if (p.timer && sess.timer.remainingMs > 0) sess.timer.runningSince = at;
          sess.paused = false;
          sess.pausedTimers = null;
          sess.status = "running";
        }
        sess.log.push({ at: new Date(at).toISOString(), type: sess.paused ? "pause" : "resume" });
        break;
      case "screen":
        sess.screen = sess.screen === cmd.value ? "normal" : cmd.value;
        break;
      case "langToggle":
        sess.lang = sess.lang === "sv" ? "en" : "sv";
        break;
      case "lang":
        sess.lang = cmd.value;
        break;
      case "themeToggle":
        sess.stageTheme = BK.theme.resolved(sess.stageTheme) === "dark" ? "light" : "dark";
        break;
      case "theme":
        sess.stageTheme = cmd.value;
        break;
      case "release": {
        release(sess, cmd.injectId, at);
        const target = list.findIndex((s) => s.injectId === cmd.injectId);
        if (target >= 0) moveTo(sess, list, target, true);
        break;
      }
      case "postpone": {
        const st = sess.injects[cmd.injectId];
        const stages = sess.instance.stages;
        const i = stages.findIndex((s) => s.id === (st && st.stageId));
        if (st && st.state !== "released" && i >= 0 && i < stages.length - 1) {
          st.stageId = stages[i + 1].id;
          st.state = "postponed";
          sess.log.push({ at: new Date(at).toISOString(), type: "postpone", injectId: cmd.injectId, to: st.stageId });
        }
        break;
      }
      case "skip": {
        const st = sess.injects[cmd.injectId];
        const inj = findInject(sess, cmd.injectId);
        if (st && inj && inj.optional && st.state !== "released") {
          st.state = "skipped";
          sess.log.push({ at: new Date(at).toISOString(), type: "skip", injectId: cmd.injectId });
        }
        break;
      }
      case "unskip": {
        const st = sess.injects[cmd.injectId];
        if (st && st.state === "skipped") st.state = "pending";
        break;
      }
      case "reconsider": {
        // The room's verdict on an earlier decision, faced again under new pressure (one per stage).
        const st = stageById(sess, cmd.stageId);
        if (!st || !st.reconsider || !RECONSIDER_VERDICTS.includes(cmd.verdict)) break;
        sess.reconsider = Object.assign({}, sess.reconsider || {});
        sess.reconsider[st.id] = { decisionId: st.reconsider.decision, verdict: cmd.verdict, note: String(cmd.note == null ? "" : cmd.note).slice(0, 2000), at: new Date(at).toISOString() };
        sess.log.push({ at: new Date(at).toISOString(), type: "reconsider", stageId: st.id, decisionId: st.reconsider.decision, verdict: cmd.verdict });
        break;
      }
      case "deadline": {
        // The countdown ran out with nothing decided: the decision owner (or, in a branching run, the
        // story) chooses for the room. Sent by the presenter; it checks the clock itself.
        if (ended || sess.paused || !deadlineOn(sess) || !sess.timer.durationMs || timerRemaining(sess, at) > 0) return prev;
        if (isBranching(sess)) {
          const cur = sess.route[sess.route.length - 1];
          if (!slide || slide.type !== "choice" || sess.timer.stageId !== slide.id || slide.pageId !== cur.pageId || cur.option) return prev;
          const pick = deadlinePick(sess, cur.pageId, B().offered(B().page(sess.instance, cur.pageId).choice, sess.flags));
          if (!pick) return prev;
          sess.deadlines = Object.assign({}, sess.deadlines || {}, { [cur.pageId]: { option: pick.key, at: new Date(at).toISOString() } });
          sess.activeDeadline = cur.pageId;
          sess.log.push({ at: new Date(at).toISOString(), type: "deadline", decisionId: cur.pageId, option: pick.key });
          const target = B().choose(sess, pick.key, at);
          const fresh = slides(sess);
          const i = fresh.findIndex((x) => x.id === target);
          if (i >= 0) moveTo(sess, fresh, i, true);
          break;
        }
        const st = stageById(sess, sess.timer.stageId);
        const d = st && st.decision;
        if (!d || sess.decisions[d.id] || (sess.deadlines || {})[d.id]) return prev;
        const pick = deadlinePick(sess, d.id, d.options);
        sess.deadlines = Object.assign({}, sess.deadlines || {}, { [d.id]: { option: pick ? pick.key : null, at: new Date(at).toISOString() } });
        sess.decisions[d.id] = { option: pick ? pick.key : null, text: "", rationale: "", dissent: "", openQuestions: "", owner: d.authority || null, at: new Date(at).toISOString() };
        sess.activeDeadline = d.id;
        sess.log.push({ at: new Date(at).toISOString(), type: "deadline", decisionId: d.id, option: pick ? pick.key : null });
        break;
      }
      case "deadlineHide":
        sess.activeDeadline = null;
        break;
      case "challengeShow": {
        // Put one of the chosen option's three challenges on the stage (cmd.index 0–2).
        const dp = decisionPoint(sess, cmd.key);
        const card = dp && dp.chosen && (dp.chosen.pushback || [])[cmd.index];
        if (ended || !card) return prev;
        const before = (sess.challenges || {})[cmd.key];
        const same = before && before.option === dp.chosen.key && before.index === cmd.index;
        sess.challenges = Object.assign({}, sess.challenges || {}, {
          [cmd.key]: { option: dp.chosen.key, index: cmd.index, shownAt: same && before.shownAt ? before.shownAt : new Date(at).toISOString(), outcome: same ? before.outcome : null }
        });
        sess.log.push({ at: new Date(at).toISOString(), type: "challenge", decisionId: cmd.key, option: dp.chosen.key, index: cmd.index });
        goToPlayed(sess, "played:c:" + cmd.key);
        break;
      }
      case "challengeChange": {
        // The room changes its mind after a challenge: record the new option (branching: undo the
        // choice and take the new one). Later consequences follow the new choice.
        const ch = (sess.challenges || {})[cmd.key];
        const dp = ch && decisionPoint(sess, cmd.key);
        const to = dp && dp.options.find((o) => o.key === cmd.option);
        if (ended || !to || !dp.chosen || to.key === dp.chosen.key) return prev;
        const from = dp.chosen.key;
        if (isBranching(sess)) {
          const last = sess.route.slice().reverse().find((r) => r.option);
          if (!last || last.pageId !== cmd.key) return prev;
          B().unchoose(sess, at);
          const offered = B().offered(B().page(sess.instance, cmd.key).choice, sess.flags);
          if (!offered.some((o) => o.key === to.key)) return prev;
          const target = B().choose(sess, to.key, at);
          const fresh = slides(sess);
          const i = fresh.findIndex((x) => x.id === target);
          if (i >= 0) moveTo(sess, fresh, i, true);
        } else {
          sess.decisions[cmd.key] = Object.assign({}, sess.decisions[cmd.key], { option: to.key, at: new Date(at).toISOString() });
        }
        const entry = sess.challenges[cmd.key];
        entry.outcome = "changed";
        entry.from = entry.from || from;
        entry.changedTo = to.key;
        sess.activeChallenge = null;
        sess.log.push({ at: new Date(at).toISOString(), type: "challengeChange", decisionId: cmd.key, from, to: to.key });
        break;
      }
      case "interruptFire": {
        const ref = cmd.key + "/" + cmd.id;
        const dp = decisionPoint(sess, cmd.key);
        const ir0 = dp && (dp.interrupts || []).find((x) => x.id === cmd.id);
        if (ended || !ir0 || interruptApplies(ir0, dp) !== true || (sess.interrupts || {})[ref] || !ir0.outcomes[cmd.outcome]) return prev;
        const ir = dp.interrupts.find((x) => x.id === cmd.id);
        const o = ir.outcomes[cmd.outcome];
        const entry = { key: cmd.key, id: cmd.id, outcome: cmd.outcome, at: new Date(at).toISOString(), reopened: false };
        // The pressure meters move as the outcome says (clamped like a facilitator adjustment).
        Object.entries(o.meters || {}).forEach(([m, v]) => {
          const meter = METERS.find((x) => x.id === m);
          if (!meter || !Number.isInteger(v)) return;
          const cur = meterValues(sess).find((x) => x.id === m).value;
          const next = Math.max(0, Math.min(METER_MAX, cur + v));
          sess.meters = Object.assign({}, sess.meters || {}, { [m]: ((sess.meters || {})[m] || 0) + (next - cur) });
        });
        // Reopen: the room has to decide again (branching: only the most recent choice can be reopened).
        if (o.reopen && dp.log) {
          if (isBranching(sess)) {
            const last = sess.route.slice().reverse().find((r) => r.option);
            if (last && last.pageId === cmd.key) {
              const target = B().unchoose(sess, at);
              const fresh = slides(sess);
              const i = fresh.findIndex((x) => x.id === target);
              if (i >= 0) moveTo(sess, fresh, i, false);
              entry.reopened = true;
            }
          } else if (dp.log.option) {
            sess.decisions[cmd.key] = Object.assign({}, dp.log, { option: null, reopenedFrom: dp.log.option, at: new Date(at).toISOString() });
            entry.reopened = true;
          }
        }
        sess.interrupts = Object.assign({}, sess.interrupts || {}, { [ref]: entry });
        sess.log.push({ at: new Date(at).toISOString(), type: "interrupt", decisionId: cmd.key, id: cmd.id, outcome: cmd.outcome });
        goToPlayed(sess, "played:i:" + ref);
        break;
      }
      case "interruptShow":
        if (!(sess.interrupts || {})[cmd.ref]) return prev;
        sess.activeInterrupt = cmd.ref;
        break;
      case "interruptHide":
        sess.activeInterrupt = null;
        break;
      case "challengeHide":
        sess.activeChallenge = null;
        break;
      case "challengeOutcome": {
        const ch = (sess.challenges || {})[cmd.key];
        if (!ch || !CHALLENGE_OUTCOMES.includes(cmd.outcome)) return prev;
        ch.outcome = cmd.outcome;
        break;
      }
      case "decision":
        sess.decisions[cmd.decisionId] = Object.assign({}, sess.decisions[cmd.decisionId] || {}, cmd.entry, { at: new Date(at).toISOString() });
        sess.log.push({ at: new Date(at).toISOString(), type: "decision", decisionId: cmd.decisionId });
        break;
      case "observationAdd": {
        const stageSlide = slide && slide.stageId ? slide.stageId : null;
        sess.observations.push(Object.assign({ id: BK.dom.uid("obs"), createdAt: new Date(at).toISOString(), stageId: stageSlide, status: "open", priority: "medium", observation: "" }, cmd.entry));
        break;
      }
      case "observationUpdate": {
        const o = sess.observations.find((x) => x.id === cmd.id);
        if (o) Object.assign(o, cmd.patch, { id: o.id });
        break;
      }
      case "observationRemove":
        sess.observations = sess.observations.filter((x) => x.id !== cmd.id);
        break;
      // Improvement plan: actions with an owner, a due date, how completion is verified, and a status.
      case "actionAdd":
        sess.actions = (sess.actions || []).concat(normaliseAction(Object.assign({ id: BK.dom.uid("act"), createdAt: new Date(at).toISOString() }, cmd.entry)));
        break;
      case "actionUpdate": {
        const a = (sess.actions || []).find((x) => x.id === cmd.id);
        if (a) {
          const before = a.status;
          Object.assign(a, normaliseAction(Object.assign({}, a, cmd.patch, { id: a.id })));
          if (a.status === "done" && before !== "done") a.doneAt = new Date(at).toISOString();
          if (a.status !== "done") a.doneAt = null;
        }
        break;
      }
      case "actionRemove":
        sess.actions = (sess.actions || []).filter((x) => x.id !== cmd.id);
        break;
      case "meterAdjust": {
        const m = METERS.find((x) => x.id === cmd.meter);
        if (!m) break;
        const cur = meterValues(sess).find((x) => x.id === m.id).value;
        const next = Math.max(0, Math.min(METER_MAX, cur + (cmd.delta > 0 ? 1 : -1)));
        sess.meters = Object.assign({}, sess.meters || {}, { [m.id]: ((sess.meters || {})[m.id] || 0) + (next - cur) });
        break;
      }
      case "complicationDraw":
        if (!ended) drawComplication(sess, at, null);
        break;
      case "complicationShow": {
        const c = (sess.complications || []).find((x) => x.id === cmd.id);
        if (c) {
          sess.activeComplication = c.id;
          c.shownAt = c.shownAt || new Date(at).toISOString();
          sess.log.push({ at: new Date(at).toISOString(), type: "complication", id: c.id });
        }
        break;
      }
      case "complicationHide":
        sess.activeComplication = null;
        break;
      case "complicationDiscard":
        // Only a card the room has not seen can go back in the deck.
        sess.complications = (sess.complications || []).filter((x) => x.id !== cmd.id || x.shownAt);
        break;
      case "objective":
        sess.objectives[cmd.objectiveId] = { status: cmd.status, note: cmd.note || "", at: new Date(at).toISOString() };
        break;
      case "score":
        sess.scorecard = sess.scorecard || {};
        sess.scorecard[cmd.criterionId] = { rating: cmd.rating, comment: cmd.comment || "", at: new Date(at).toISOString() };
        break;
      case "notes":
        sess.notes = String(cmd.text || "");
        break;
      case "recover":
        // Nobody was running the exercise: restore everything but leave timers paused.
        stopClock(sess, at);
        stopTimer(sess, at);
        sess.recoveredAt = new Date(at).toISOString();
        break;
      case "end":
        stopClock(sess, at);
        stopTimer(sess, at);
        sess.paused = false;
        sess.status = "ended";
        sess.log.push({ at: new Date(at).toISOString(), type: "end" });
        break;
      default:
        return prev;
    }

    // Keep position valid if the slide list changed (skip, postpone, branch).
    const after = locate(sess);
    if (after.slide) {
      sess.position.slideId = after.slide.id;
      sess.position.index = after.slide.index;
      sess.position.step = Math.min(sess.position.step, stepCount(sess, after.slide));
    }
    onPosition(sess, at);
    autoComplication(sess, at);
    sess.rev = (prev.rev || 0) + 1;
    sess.updatedAt = new Date(at).toISOString();
    return sess;
  }

  // ---- Audience projection (stage) ----------------------------------------------------------------

  function L(obj, lang) {
    return obj == null ? "" : BK.loc(obj, lang);
  }

  function localiseDeep(v, lang) {
    if (v == null || typeof v !== "object") return v;
    if (Array.isArray(v)) return v.map((x) => localiseDeep(x, lang));
    if (BK.engine.template.isText(v)) return BK.loc(v, lang);
    const out = {};
    Object.keys(v).forEach((k) => (out[k] = localiseDeep(v[k], lang)));
    return out;
  }

  /** Public view of one inject: never reliability classification, notes, expected responses or tests. */
  /** The card currently shown to the room (title and text only; the facilitator note stays out). */
  function publicComplication(sess, lang) {
    const card = sess.activeComplication && BK.data.complications.get(sess.activeComplication);
    return card ? { id: card.id, category: t("complication.cat." + card.cat, null, lang), title: L(card.title, lang), text: L(card.text, lang) } : null;
  }

  /**
   * A played challenge or interrupt, as the room sees it: what happened, and (challenge) the room's
   * current choice to stand by or change, or (interrupt) whether the decision is open again.
   */
  function playedContent(sess, slide, lang) {
    if (slide.kind === "challenge") {
      const c = challengeContent(sess, slide.key, lang);
      const dp = decisionPoint(sess, slide.key);
      return c ? { kind: "challenge", title: c.title, text: c.text, choice: dp && dp.chosen ? { key: isBranching(sess) ? "" : dp.chosen.key, text: L(dp.chosen.text, lang) } : null } : { kind: "challenge" };
    }
    const c = interruptContent(sess, slide.ref, lang);
    if (!c) return { kind: "interrupt" };
    // When the twist reopens the decision, the room sees what it can choose from again (question + options).
    let again = null;
    const dp = c.reopened && decisionPoint(sess, slide.key);
    if (dp) {
      const opts = isBranching(sess) ? B().offered({ options: dp.options }, B().flagsAt(sess, slide.key)) : dp.options;
      again = { question: L(dp.question, lang), options: opts.map((o) => ({ key: o.key, text: L(o.text, lang) })) };
    }
    return { kind: "interrupt", title: c.title, text: c.text, reopened: c.reopened, again };
  }

  /** A person source as { name, title } so artefacts can lay the two out separately; null otherwise. */
  function speaker(inj, lang) {
    const label = L(inj.sourceLabel, lang);
    if (!inj.sourceRole || !label) return null;
    const cut = label.indexOf(", ");
    // The label lower-cases a Swedish title to sit mid-sentence; on its own line it starts with a capital.
    const title = cut > 0 ? label.slice(cut + 2) : "";
    return { name: cut > 0 ? label.slice(0, cut) : label, title: title.charAt(0).toUpperCase() + title.slice(1) };
  }

  function publicInject(inj, lang) {
    return {
      id: inj.id,
      type: inj.type,
      typeLabel: t("injectType." + inj.type, null, lang),
      time: L(inj.atLabel, lang),
      source: L(inj.sourceLabel, lang),
      sourceKind: inj.sourceRole ? "person" : inj.source || null,
      speaker: speaker(inj, lang),
      headline: L(inj.headline, lang),
      content: L(inj.content, lang),
      meta: localiseDeep(inj.meta, lang),
      statedReliability: L(inj.statedReliability, lang),
      severity: SYSTEM_TYPES.has(inj.type) ? inj.severity : null,
      severityLabel: SYSTEM_TYPES.has(inj.type) ? t("severity." + inj.severity, null, lang) : null,
      roleNotPresent: !!inj.roleNotPresent
    };
  }

  function stageNumber(sess, stageId) {
    return sess.instance.stages.findIndex((s) => s.id === stageId) + 1;
  }

  function slideContent(sess, slide, step, lang) {
    const inst = sess.instance;
    const e = inst.entities;
    const stage = slide.stageId ? stageById(sess, slide.stageId) : null;
    const base = { type: slide.type, id: slide.id, step };
    if (slide.type === "played") return Object.assign(base, playedContent(sess, slide, lang));
    if (isCustom(sess)) {
      // The audience gets the slide's content; its facilitator notes stay out.
      const src = inst.slides.find((s) => s.id === slide.id);
      if (!src) return base;
      const copy = JSON.parse(JSON.stringify(src));
      delete copy.notes;
      return Object.assign(base, { slide: copy, timerMinutes: copy.timerMinutes || 0, variant: copy.kind === "blocks" && copy.layout === "twist" ? "twist" : null });
    }
    if (isBranching(sess)) {
      const own = B().slideContent(sess, slide, step, lang, base);
      if (own) return own;
    }

    switch (slide.type) {
      case "title":
        return Object.assign(base, {
          title: L(inst.title, lang),
          scenarioTitle: L(inst.scenarioTitle, lang),
          orgName: e.org.name,
          category: t("category." + inst.category, null, lang),
          categoryId: inst.category,
          emblem: inst.emblem,
          seed: inst.seed,
          date: BK.i18n.fmt.date(new Date(sess.createdAt), lang),
          banner: t("app.exerciseBanner", null, lang)
        });
      case "briefing":
        return Object.assign(base, {
          // The audience sees the teaser, never the objective itself, so the briefing does not
          // give the plot away. Custom objectives are the operator's own words and show as written.
          objectives: inst.objectives.map((o) => L(o.teaser || o.text, lang)),
          minutes: inst.pacing.totalMinutes,
          stageCount: inst.stages.length,
          choiceRange: inst.pacing.choiceRange || null,
          rules: [1, 2, 3, 4].map((n) => t((isBranching(sess) ? "stage.branchRule" : "stage.rule") + n, null, lang)),
          rounds: isBranching(sess) ? [] : [1, 2, 3, 4].map((n) => t("stage.round" + n, null, lang))
        });
      case "context": {
        const platform = BK.data.sectors.PLATFORM;
        return Object.assign(base, {
          orgName: e.org.name,
          sector: t("sector." + e.org.sector, null, lang),
          model: L(e.org.model, lang),
          city: e.org.city,
          headcount: BK.i18n.fmt.number(e.org.headcount, lang),
          sites: e.org.sites,
          services: Object.values(e.org.services).map((s) => ({ id: s.id, name: L(s.name, lang), deps: s.deps.map((d) => ({ id: d, label: L(platform[d], lang) })) })),
          roster: Object.values(e.people)
            .filter((p) => p.present)
            .map((p) => ({ initials: p.initials, name: p.name, role: L(p.roleLabel, lang) }))
        });
      }
      case "situation": {
        const appended = stage.branches.filter((b) => b.narrativeAppend && branchActive(sess, b.when)).map((b) => L(b.narrativeAppend, lang));
        return Object.assign(base, {
          stageNumber: stageNumber(sess, stage.id),
          stageCount: inst.stages.length,
          clock: L(stage.clockLabel, lang),
          title: L(stage.title, lang),
          narrative: [L(stage.narrative, lang)].concat(appended).join(" ")
        });
      }
      case "timeline": {
        const all = publicStageInjects(sess, stage.id);
        const earlier = inst.stages.slice(0, stage.index).reduce((n, s) => n + publicStageInjects(sess, s.id).filter((i) => sess.injects[i.id] && sess.injects[i.id].state === "released").length, 0);
        return Object.assign(base, {
          stageNumber: stageNumber(sess, stage.id),
          clock: L(stage.clockLabel, lang),
          // Only revealed items are projected; the stage cannot know what comes next.
          items: all.slice(0, step).map((i) => {
            const p = publicInject(i, lang);
            return { id: p.id, time: p.time, typeLabel: p.typeLabel, type: p.type, headline: p.headline || p.content, source: p.source };
          }),
          earlierCount: earlier
        });
      }
      case "inject": {
        const inj = findInject(sess, slide.injectId);
        return Object.assign(base, { stageNumber: stageNumber(sess, slide.stageId), num: slide.pageId ? B().seenNum(sess, slide.pageId) : null, inject: publicInject(inj, lang) });
      }
      case "data": {
        const pg = slide.pageId ? B().page(inst, slide.pageId) : null;
        const chart = pg ? pg.chart : stage.charts.find((c) => c.id === slide.chartId);
        const released = (id) => sess.injects[id] && sess.injects[id].state === "released";
        return Object.assign(base, {
          stageNumber: pg ? 0 : stageNumber(sess, stage.id),
          num: pg ? B().seenNum(sess, pg.id) : null,
          label: t("stage.exerciseData", null, lang),
          chart: {
            id: chart.id,
            type: chart.type,
            title: L(chart.title, lang),
            caption: L(chart.caption, lang),
            unit: L(chart.unit, lang),
            data: localiseDeep(chart.data, lang),
            markers: chart.markers.filter((m) => released(m.injectId)).map((m) => ({ at: m.at, label: L(m.label, lang), severity: m.severity }))
          },
          currency: inst.currency,
          lang
        });
      }
      case "twist":
        return Object.assign(base, {
          stageNumber: stageNumber(sess, stage.id),
          heading: t("stage.newInformation", null, lang),
          twist: L(stage.twist, lang),
          assumption: L(stage.assumptionChallenged, lang)
        });
      case "discussion": {
        const items = stage.questions
          .map((q) => ({ kind: "question", text: L(q.text, lang), targets: q.targets, roleNotPresent: q.roleNotPresent }))
          .concat(stage.challenges.map((c) => ({ kind: "challenge", text: L(c.text, lang) })));
        return Object.assign(base, { stageNumber: stageNumber(sess, stage.id), title: L(stage.title, lang), items: items.slice(0, step), total: items.length });
      }
      case "decision": {
        const d = stage.decision;
        return Object.assign(base, {
          stageNumber: stageNumber(sess, stage.id),
          question: L(d.question, lang),
          options: d.options.map((o) => ({ key: o.key, text: L(o.text, lang) })),
          authority: d.authorityName,
          authorityNotPresent: d.authorityNotPresent
        });
      }
      case "reconsider":
        return Object.assign(base, reconsiderContent(sess, stage, lang));
      case "recap": {
        const prevStage = inst.stages[stage.index - 1];
        const d = prevStage && prevStage.decision;
        const log = d && sess.decisions[d.id];
        const opt = log && log.option ? d.options.find((o) => o.key === log.option) : null;
        return Object.assign(base, {
          stageNumber: stageNumber(sess, stage.id),
          question: d ? L(d.question, lang) : "",
          recorded: !!log,
          option: opt ? { key: opt.key, text: L(opt.text, lang) } : null,
          text: log ? log.text || "" : ""
        });
      }
      case "debrief":
        return Object.assign(base, {
          rootCause: L(inst.groundTruth.rootCause, lang),
          resolution: inst.resolution ? L(inst.resolution.text, lang) : "",
          lessons: (inst.debrief.keyLessons || []).map((x) => L(x, lang)),
          assumptions: (inst.debrief.assumptionsVsReality || []).map((a) => ({ assumption: L(a.assumption, lang), reality: L(a.reality, lang) })),
          mitre: inst.frameworks.mitre,
          nistCsf: inst.frameworks.nistCsf,
          iso27001: inst.frameworks.iso27001,
          seedLine: t("stage.seedLine", { seed: inst.seed, id: inst.templateId, version: inst.templateVersion }, lang)
        });
      default:
        return base;
    }
  }

  function progress(sess, list, idx, lang) {
    if (isBranching(sess)) return B().progress(sess, list, idx);
    if (isCustom(sess)) return { custom: true, stageIndex: -1, stageCount: 0, slideNumber: idx + 1, slideCount: list.length, clock: "" };
    const slide = list[idx];
    const stage = slide && slide.stageId ? stageById(sess, slide.stageId) : null;
    return {
      stageIndex: stage ? stage.index : -1,
      stageCount: sess.instance.stages.length,
      slideNumber: idx + 1,
      slideCount: list.length,
      clock: stage ? L(stage.clockLabel, lang) : ""
    };
  }

  /** The audience projection. Everything the stage renders comes from here. */
  function project(sess, now) {
    const lang = sess.lang;
    const { list, idx, slide } = locate(sess);
    return {
      sessionId: sess.id,
      rev: sess.rev,
      lang,
      theme: sess.stageTheme,
      paused: sess.paused,
      ended: sess.status === "ended",
      screen: sess.screen,
      progress: progress(sess, list, idx, lang),
      timer: { remainingMs: Math.max(0, timerRemaining(sess, now)), durationMs: sess.timer.durationMs, running: !!sess.timer.runningSince, active: timedSlide(slide, sess) },
      meters: sess.instance.settings.meters ? meterValues(sess).map((m) => ({ id: m.id, value: m.value, max: METER_MAX, label: t("meter." + m.id, null, lang) })) : null,
      complication: publicComplication(sess, lang),
      deadline: sess.activeDeadline ? deadlineContent(sess, sess.activeDeadline, lang) : null,
      facts: standingFacts(sess, lang),
      slide: slideContent(sess, slide, sess.position.step, lang)
    };
  }

  /** Projection of an arbitrary slide/step (presenter "next slide" preview only). */
  function projectSlide(sess, slideId, step, now) {
    const list = slides(sess);
    const idx = list.findIndex((s) => s.id === slideId);
    if (idx < 0) return null;
    const p = project(sess, now);
    p.progress = progress(sess, list, idx, sess.lang);
    p.slide = slideContent(sess, list[idx], step, sess.lang);
    // Moving on clears the deadline and challenge cards, so the preview of what comes next shows neither.
    p.deadline = null;
    return p;
  }

  /** Where "next" would land, for the presenter preview. */
  function nextPosition(sess) {
    const { list, idx, slide } = locate(sess);
    const n = stepCount(sess, slide);
    if (sess.position.step < n) return { slideId: slide.id, step: sess.position.step + 1 };
    if (idx < list.length - 1) {
      const nx = list[idx + 1];
      const m = stepCount(sess, nx);
      return { slideId: nx.id, step: m ? 1 : 0 };
    }
    return null;
  }

  // ---- Facilitator view (presenter + private overlay) ------------------------------------------------

  function facilitatorView(sess, now, langArg) {
    const lang = langArg || sess.lang;
    const inst = sess.instance;
    const { slide, idx, list } = locate(sess);
    if (isBranching(sess)) return branchingFacilitatorView(sess, now, lang, list, idx, slide);
    if (isCustom(sess)) {
      const src = slide && inst.slides.find((s) => s.id === slide.id);
      const elapsedMin = elapsedMs(sess, now) / 60000;
      return {
        lang,
        custom: { notes: src ? src.notes || "" : "", timerMinutes: src ? src.timerMinutes || 0 : 0, slides: inst.slides.map((s, i) => ({ id: s.id, index: i, title: BK.engine.custom.slideLabel(s, lang), current: i === idx })) },
        slideIndex: idx,
        slideCount: list.length,
        slideType: slide && slide.type,
        stage: null,
        slideNotes: null,
        decision: null,
        decisionLog: null,
        hiddenFacts: [],
        injects: [],
        roleInjects: [],
        pacing: { elapsedMin, totalMin: inst.pacing.totalMinutes, state: elapsedMin > inst.pacing.totalMinutes ? "behind" : "onTime", delta: Math.max(0, Math.round(elapsedMin - inst.pacing.totalMinutes)), suggestSkip: false },
        stages: []
      };
    }
    const stage = slide && slide.stageId ? stageById(sess, slide.stageId) : null;
    const stageIdx = stage ? stage.index : -1;
    const elapsedMin = elapsedMs(sess, now) / 60000;
    const plan = inst.pacing;
    const status = stage ? BK.engine.pacing.status(plan, stageIdx, elapsedMin) : { state: "onTime", delta: 0 };

    let slideNotes = null;
    if (slide && slide.type === "inject") {
      const inj = findInject(sess, slide.injectId);
      slideNotes = {
        reliability: inj.reliability,
        facilitatorNote: L(inj.facilitatorNote, lang),
        expectedResponse: L(inj.expectedResponse, lang),
        tests: inj.tests.map((id) => {
          const o = inst.objectives.find((x) => x.id === id);
          return o ? L(o.text, lang) : id;
        })
      };
    }

    const injects = stage
      ? stageInjects(sess, stage.id).map((i, n, arr) => {
          const st = sess.injects[i.id] || { state: "pending" };
          const planStage = plan.stages[stageIdx];
          const suggestedAt = planStage.start + ((n + 1) * planStage.minutes) / (arr.length + 1);
          return {
            id: i.id,
            time: L(i.atLabel, lang),
            label: L(i.headline, lang) || L(i.content, lang),
            type: i.type,
            visibility: i.visibility,
            reliability: i.reliability,
            optional: i.optional,
            state: st.state,
            moved: i.stageId !== stage.id,
            branch: stage.branchInjects.some((b) => b.id === i.id),
            hasSlide: list.some((s) => s.injectId === i.id),
            suggested: inst.settings.injectRelease === "timer" && st.state !== "released" && elapsedMin >= suggestedAt
          };
        })
      : [];

    const roleInjects = stage
      ? stageInjects(sess, stage.id)
          .filter((i) => i.visibility.startsWith("role:"))
          .map((i) => {
            const role = i.visibility.slice(5);
            const person = inst.entities.people[role];
            return { id: i.id, role: person ? L(person.roleLabel, lang) + " — " + person.name : role, content: L(i.content, lang) };
          })
      : [];

    return {
      lang,
      slideIndex: idx,
      slideCount: list.length,
      slideType: slide && slide.type,
      stage: stage
        ? {
            index: stageIdx,
            title: L(stage.title, lang),
            notes: L(stage.facilitator.notes, lang),
            expected: L(stage.facilitator.expected, lang),
            hints: (stage.facilitator.hints || []).map((h) => L(h, lang)),
            hintPolicy: stage.facilitator.hintPolicy
          }
        : null,
      slideNotes,
      decision: stage && stage.decision ? localiseDeep(stage.decision, lang) : null,
      decisionLog: stage && stage.decision ? sess.decisions[stage.decision.id] || null : null,
      reconsider: stage && stage.reconsider ? Object.assign({ stageId: stage.id }, reconsiderContent(sess, stage, lang)) : null,
      hiddenFacts: inst.hiddenFacts.map((hf) => {
        const n = hf.revealStage === "debrief" ? null : stageNumber(sess, hf.revealStage);
        return { id: hf.id, text: L(hf.text, lang), stageNumber: n, revealed: n !== null && stageIdx + 1 >= n };
      }),
      injects,
      roleInjects,
      pacing: {
        elapsedMin,
        totalMin: plan.totalMinutes,
        state: status.state,
        delta: status.delta,
        suggestSkip: !!status.suggestSkip
      },
      stages: inst.stages.map((s, i) => ({ index: i, title: L(s.title, lang), current: i === stageIdx }))
    };
  }

  /** Shared parts (inject notes and release list) plus the branching panel. */
  function branchingFacilitatorView(sess, now, lang, list, idx, slide) {
    const inst = sess.instance;
    const pg = slide && slide.pageId ? B().page(inst, slide.pageId) : null;
    let slideNotes = null;
    if (slide && slide.type === "inject") {
      const inj = findInject(sess, slide.injectId);
      slideNotes = {
        reliability: inj.reliability,
        facilitatorNote: L(inj.facilitatorNote, lang),
        expectedResponse: L(inj.expectedResponse, lang),
        tests: inj.tests.map((id) => {
          const o = inst.objectives.find((x) => x.id === id);
          return o ? L(o.text, lang) : id;
        })
      };
    }
    const injects = pg
      ? pg.injects.map((i) => {
          const st = sess.injects[i.id] || { state: "pending" };
          return {
            id: i.id,
            time: L(i.atLabel, lang),
            label: L(i.headline, lang) || L(i.content, lang),
            type: i.type,
            visibility: i.visibility,
            reliability: i.reliability,
            optional: false,
            state: st.state,
            moved: false,
            branch: false,
            hasSlide: list.some((s) => s.injectId === i.id),
            suggested: false
          };
        })
      : [];
    const roleInjects = pg
      ? pg.injects
          .filter((i) => i.visibility.startsWith("role:"))
          .map((i) => {
            const person = inst.entities.people[i.visibility.slice(5)];
            return { id: i.id, role: person ? L(person.roleLabel, lang) + " — " + person.name : i.visibility.slice(5), content: L(i.content, lang) };
          })
      : [];
    const base = { lang, slideIndex: idx, slideCount: list.length, slideType: slide && slide.type, stage: null, slideNotes, decision: null, decisionLog: null, hiddenFacts: [], injects, roleInjects };
    return B().facilitatorView(sess, now, lang, list, idx, base);
  }

  /**
   * Scorecard criteria: the template's evaluation criteria for every decision in
   * the instance (branching: one per choice made, so the session is needed).
   * A facilitator assessment — never a maturity or compliance score.
   */
  function criteria(instance, session) {
    if (instance.format === "branching") return B().criteria(instance, session);
    if (instance.format === "custom") return [];
    const out = [];
    instance.stages.forEach((s) => {
      if (!s.decision) return;
      (s.decision.evaluation || []).forEach((text, i) => out.push({ id: s.decision.id + "-e" + (i + 1), decisionId: s.decision.id, stageId: s.id, text }));
    });
    return out;
  }

  BK.engine.session = {
    criteria,
    decisionPoint,
    deadlineContent,
    challengeContent,
    challengeChoices,
    choiceOffer,
    OFFER_MAX,
    interruptOptions,
    interruptContent,
    standingFacts,
    CHALLENGE_OUTCOMES,
    CHOICE_DEADLINE_MINUTES,
    ACTION_STATUS,
    normaliseAction,
    METERS,
    meterValues,
    findInject,
    create,
    apply,
    slides,
    stepCount,
    locate,
    project,
    projectSlide,
    nextPosition,
    facilitatorView,
    elapsedMs,
    timerRemaining,
    stageInjects,
    hasRunningTimers: (s) => !!(s.clock.runningSince || s.timer.runningSince),
    isBranching
  };
})();
