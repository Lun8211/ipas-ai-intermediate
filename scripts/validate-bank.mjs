import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const ROOT = process.cwd();

async function bundleAndLoad(entryRelPath) {
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, entryRelPath)],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    target: 'node20'
  });
  const code = result.outputFiles[0].text;
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', code);
  fn(require, mod, mod.exports);
  return mod.exports;
}

async function main() {
  const { ALL_QUESTIONS } = await bundleAndLoad('src/data/questions.ts');
  const { UNITS } = await bundleAndLoad('src/data/curriculum.ts');
  const { STUDY_GUIDES } = await bundleAndLoad('src/data/studyGuide.ts');
  const { FLASHCARDS } = await bundleAndLoad('src/data/flashcards.ts');
  const { QUEST_STAGES } = await bundleAndLoad('src/data/quests.ts');

  const unitToSubject = new Map(UNITS.map((u) => [u.code, u.subject]));

  // 1. Subject counts
  const bySubject = { L21: 0, L22: 0, L23: 0 };
  const codeBySubject = { L21: 0, L22: 0, L23: 0 };
  const sourceCounts = { 'official-style': 0, extended: 0 };
  const seenIds = new Set();
  const seenStems = new Set();

  for (const q of ALL_QUESTIONS) {
    assert.ok(!seenIds.has(q.id), `Duplicate question id: ${q.id}`);
    seenIds.add(q.id);

    assert.ok(!seenStems.has(q.stem), `Duplicate question stem on ${q.id}`);
    seenStems.add(q.stem);

    assert.ok(['L21', 'L22', 'L23'].includes(q.subject), `Invalid subject on ${q.id}`);
    assert.equal(
      unitToSubject.get(q.unit),
      q.subject,
      `Unit ${q.unit} does not belong to subject ${q.subject} (${q.id})`
    );
    assert.ok(q.indicator && q.indicator.startsWith(q.unit), `Indicator ${q.indicator} mismatch on ${q.id}`);

    assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
    const optSet = new Set(q.options.map((o) => o.trim()));
    assert.equal(optSet.size, 4, `Duplicate or empty option on ${q.id}`);
    for (const opt of q.options) {
      assert.ok(opt.trim().length > 0, `Empty option on ${q.id}`);
    }
    assert.ok([0, 1, 2, 3].includes(q.answerIndex), `Invalid answerIndex on ${q.id}`);
    assert.ok(q.explanation.trim().length >= 15, `Explanation too short on ${q.id}`);
    assert.ok(q.keyTakeaway.trim().length >= 5, `keyTakeaway too short on ${q.id}`);

    if (q.questionType === 'code') {
      assert.ok(q.codeSnippet && q.codeSnippet.trim().length > 5, `Code question ${q.id} missing codeSnippet`);
      codeBySubject[q.subject] += 1;
    }

    bySubject[q.subject] += 1;
    sourceCounts[q.source] += 1;
  }

  assert.ok(bySubject.L21 >= 55, `Expected L21 >= 55, got ${bySubject.L21}`);
  assert.ok(bySubject.L22 >= 55, `Expected L22 >= 55, got ${bySubject.L22}`);
  assert.ok(bySubject.L23 >= 55, `Expected L23 >= 55, got ${bySubject.L23}`);
  assert.ok(codeBySubject.L22 >= 12, `Expected L22 code Qs >= 12, got ${codeBySubject.L22}`);
  assert.ok(codeBySubject.L23 >= 12, `Expected L23 code Qs >= 12, got ${codeBySubject.L23}`);

  // 2. Study guide completeness (all 11 units)
  assert.equal(STUDY_GUIDES.length, 11, `Expected 11 study guide units, got ${STUDY_GUIDES.length}`);
  const guideUnitSet = new Set(STUDY_GUIDES.map((g) => g.unit));
  for (const u of UNITS) {
    assert.ok(guideUnitSet.has(u.code), `Study guide missing unit ${u.code}`);
  }

  // 3. Flashcards completeness (66 total, >= 6 per unit)
  const cardByUnit = {};
  const cardIds = new Set();
  for (const c of FLASHCARDS) {
    assert.ok(!cardIds.has(c.id), `Duplicate flashcard id ${c.id}`);
    cardIds.add(c.id);
    cardByUnit[c.unit] = (cardByUnit[c.unit] || 0) + 1;
  }
  for (const u of UNITS) {
    assert.ok((cardByUnit[u.code] || 0) >= 6, `Unit ${u.code} has fewer than 6 flashcards`);
  }

  // 4. Quest stages (7 stages)
  assert.equal(QUEST_STAGES.length, 7, `Expected 7 quest stages, got ${QUEST_STAGES.length}`);
  for (const st of QUEST_STAGES) {
    assert.ok(st.challenges.length >= 2, `Stage ${st.id} must have >= 2 challenges`);
    for (const ch of st.challenges) {
      if (ch.kind === 'mcq' || ch.kind === 'code') {
        assert.equal(ch.options.length, 4);
        assert.ok([0, 1, 2, 3].includes(ch.answerIndex));
      } else if (ch.kind === 'order') {
        assert.ok(ch.steps.length >= 3);
      } else if (ch.kind === 'match') {
        assert.ok(ch.pairs.length >= 3);
      }
    }
  }

  // 5. Privacy & secret guard: confirm no credentials or private keys leaked into src/
  const srcFiles = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else srcFiles.push(full);
    }
  };
  walk(path.join(ROOT, 'src'));
  const forbiddenPatterns = [
    /BEGIN (?:RSA |EC )?PRIVATE KEY/,
    /FIREBASE_TOKEN\s*=/,
    /4\/0A[a-zA-Z0-9_-]{20,}/
  ];
  for (const f of srcFiles) {
    const txt = fs.readFileSync(f, 'utf8');
    for (const re of forbiddenPatterns) {
      assert.ok(!re.test(txt), `Potential secret pattern (${re}) found in ${f}`);
    }
  }

  console.log('✅ Validation passed!');
  console.log(`   Questions: Total=${ALL_QUESTIONS.length} (L21=${bySubject.L21}, L22=${bySubject.L22}, L23=${bySubject.L23})`);
  console.log(`   Python Code Qs: L22=${codeBySubject.L22}, L23=${codeBySubject.L23}`);
  console.log(`   Sources: official-style=${sourceCounts['official-style']}, extended=${sourceCounts.extended}`);
  console.log(`   Study Guide Units: ${STUDY_GUIDES.length}, Flashcards: ${FLASHCARDS.length}, Quest Stages: ${QUEST_STAGES.length}`);
}

main().catch((err) => {
  console.error('❌ Validation failed:', err);
  process.exit(1);
});
