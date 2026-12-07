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
  // 0. Ensure no hardcoded self-written question banks remain
  for (const legacyFile of ['src/data/l21Questions.ts', 'src/data/l22Questions.ts', 'src/data/l23Questions.ts']) {
    assert.ok(!fs.existsSync(path.join(ROOT, legacyFile)), `Legacy hardcoded question bank still exists: ${legacyFile}`);
  }

  // 1. Validate live remote JSON adapters (questions, concepts, exam-dates, webp images)
  const {
    adaptRemoteQuestions,
    adaptRemoteConcepts,
    adaptRemoteExamDates,
    resolveQuestionImageUrl,
    QUESTIONS_JSON_URL,
    CONCEPTS_JSON_URL,
    EXAM_DATES_JSON_URL
  } = await bundleAndLoad('src/data/remoteBank.ts');
  const { UNITS } = await bundleAndLoad('src/data/curriculum.ts');
  const { STUDY_GUIDES } = await bundleAndLoad('src/data/studyGuide.ts');
  const { FLASHCARDS } = await bundleAndLoad('src/data/flashcards.ts');
  const { QUEST_STAGES } = await bundleAndLoad('src/data/quests.ts');

  assert.equal(QUESTIONS_JSON_URL, 'https://yazelin.github.io/ipas-ai-quiz/questions.json');
  assert.equal(CONCEPTS_JSON_URL, 'https://yazelin.github.io/ipas-ai-quiz/concepts.json');
  assert.equal(EXAM_DATES_JSON_URL, 'https://yazelin.github.io/ipas-ai-quiz/exam-dates.json');
  assert.equal(
    resolveQuestionImageUrl('114-2-m-s2-q39', 'assets/114-2-m-s2-q39.webp'),
    'https://yazelin.github.io/ipas-ai-quiz/assets/114-2-m-s2-q39.webp'
  );

  const sampleRawQuestions = {
    meta: {
      title: 'iPAS AI 應用規劃師 模擬考練習',
      defaultTimeLimitMin: 90,
      guides: {
        '科目1：人工智慧基礎概論': 'https://example.com/basic.pdf',
        '科目1：人工智慧技術應用規劃': 'https://example.com/l21.pdf',
        '科目2：大數據處理分析與應用': 'https://example.com/l22.pdf',
        '科目3：機器學習技術與應用': 'https://example.com/l23.pdf'
      }
    },
    questions: [
      {
        id: '114-4-b-s1-q1',
        level: '初級',
        round: '114年第四次',
        subject: '科目1：人工智慧基礎概論',
        chapter: '人工智慧概念',
        topic: 'AI治理',
        question: '初級範例題目',
        options: ['A', 'B', 'C', 'D'],
        answer: 0,
        explanation: '應被過濾掉的初級題目'
      },
      {
        id: '114-2-m-s1-q1',
        level: '中級',
        round: '114年第二次',
        subject: '科目1：人工智慧技術應用規劃',
        chapter: 'AI技術應用（NLP/CV/生成式/多模態）',
        topic: '情感分析',
        question: '某電商企業情感分析題幹',
        options: ['選A', '選B', '選C', '選D'],
        answer: 1,
        explanation: '完整官方題庫解析'
      },
      {
        id: '114-2-m-s2-q39',
        level: '中級',
        round: '114年第二次',
        subject: '科目2：大數據處理分析與應用',
        chapter: '統計與機率基礎',
        topic: '卜瓦松分佈',
        question: '附圖程式碼展示資料處理，請問下列敘述何者正確？',
        options: ['選項1', '選項2', '選項3', '選項4'],
        answer: 2,
        explanation: 'Poisson 分佈解析',
        image: 'assets/114-2-m-s2-q39.webp'
      },
      {
        id: 'lg-m-s3-q1',
        level: '中級',
        round: '學習指引',
        subject: '科目3：機器學習技術與應用',
        chapter: '科目3：機器學習技術與應用',
        topic: '',
        source: '學習指引',
        question: '如何使用 Scikit-learn Pipeline 避免資料洩漏與進行交叉驗證？',
        options: ['作法A', '作法B', '作法C', '作法D'],
        answer: 0,
        explanation: 'Pipeline 學習指引解析'
      }
    ]
  };

  const adapted = adaptRemoteQuestions(sampleRawQuestions);
  assert.equal(adapted.questions.length, 3, 'Should keep only 中級 questions');
  assert.equal(adapted.meta.guides.L21, 'https://example.com/l21.pdf');
  assert.equal(adapted.meta.guides.L22, 'https://example.com/l22.pdf');
  assert.equal(adapted.meta.guides.L23, 'https://example.com/l23.pdf');

  const unitToSubject = new Map(UNITS.map((u) => [u.code, u.subject]));
  for (const q of adapted.questions) {
    assert.equal(unitToSubject.get(q.unit), q.subject);
  }
  assert.equal(adapted.questions[0].source, 'past-exam');
  assert.equal(adapted.questions[1].imageUrl, 'https://yazelin.github.io/ipas-ai-quiz/assets/114-2-m-s2-q39.webp');
  assert.equal(adapted.questions[2].source, 'study-guide');
  assert.equal(adapted.questions[2].unit, 'L233');

  const sampleConcepts = adaptRemoteConcepts({
    cards: [
      { level: '初級', subject: '科目1：人工智慧基礎概論', chapter: '概念', title: '弱AI', body: '說明' },
      { level: '中級', subject: '科目2：大數據處理分析與應用', chapter: '統計', title: 'P-value', body: '中級說明' }
    ]
  });
  assert.equal(sampleConcepts.length, 1);
  assert.equal(sampleConcepts[0].subject, 'L22');

  const sampleDates = adaptRemoteExamDates({
    note: '官方日期',
    pass: '單科70',
    brochure: 'https://example.com/brochure.pdf',
    exams: { 初級: ['2026-03-21'], 中級: ['2026-05-23', '2026-11-14'] },
    after: { '2026-05-23': { score: '2026-06-12', cert: '2026-07-31' } }
  });
  assert.ok(sampleDates && sampleDates.exams['中級'].length === 2);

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
    /4\/0A[a-zA-Z0-9_-]{20,}/,
    /SUPER_ADMIN_EMAIL/,
    /@gmail\.com/i
  ];
  for (const f of srcFiles) {
    const txt = fs.readFileSync(f, 'utf8');
    for (const re of forbiddenPatterns) {
      assert.ok(!re.test(txt), `Potential secret pattern (${re}) found in ${f}`);
    }
  }

  console.log('✅ Validation passed!');
  console.log(`   Remote Adapters: questions=${adapted.questions.length} sample verified, concepts=${sampleConcepts.length}, examDates=${sampleDates.exams['中級'].length}`);
  console.log(`   Study Guide Units: ${STUDY_GUIDES.length}, Flashcards: ${FLASHCARDS.length}, Quest Stages: ${QUEST_STAGES.length}`);
}

main().catch((err) => {
  console.error('❌ Validation failed:', err);
  process.exit(1);
});
