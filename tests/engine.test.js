import test from 'node:test';
import assert from 'node:assert/strict';
import { EVIDENCE, DIAGNOSTIC, PATH_STEPS } from '../src/data.js';
import { POEMS, VOLUMES, KINDS, LIBRARY_INFO } from '../src/poems/index.js';
import { emptyMastery, updateMastery, buildPath, retrieveEvidence, composeLocalAnswer, sceneInterpretation, calculateProgress, tokenize, searchPoems, filterPoems, queryPoems, poemSpeechText, summarizeLibrary } from '../src/engine.js';

test('BKT 答对后掌握度上升', () => {
  assert.ok(updateMastery(0.4, true) > 0.4);
});

test('BKT 答错后掌握度下降且仍在合法区间', () => {
  const value = updateMastery(0.7, false);
  assert.ok(value < 0.7);
  assert.ok(value >= 0 && value <= 1);
});

test('极端先验不会导致除零或越界', () => {
  for (const prior of [0, 1, 0.02, 0.98]) {
    for (const correct of [true, false]) {
      const value = updateMastery(prior, correct);
      assert.ok(Number.isFinite(value));
      assert.ok(value >= 0 && value <= 1);
    }
  }
});

test('路径优先推荐最薄弱知识点', () => {
  const mastery = { ...emptyMastery(), imagery: 0.9, structure: 0.15 };
  const path = buildPath(mastery, PATH_STEPS);
  assert.equal(path[0].knowledge, 'structure');
});

test('焦虑状态只缩短任务，不改变知识顺序', () => {
  const mastery = emptyMastery();
  const normal = buildPath(mastery, PATH_STEPS, 'calm');
  const anxious = buildPath(mastery, PATH_STEPS, 'anxious');
  assert.deepEqual(normal.map(x => x.id), anxious.map(x => x.id));
  assert.ok(anxious[0].minutes <= normal[0].minutes);
});

test('检索能找到重章叠句证据', () => {
  const results = retrieveEvidence('三章重复有什么作用？', EVIDENCE);
  assert.ok(results.length > 0);
  assert.ok(['E02', 'E03'].includes(results[0].id));
});

test('检索能找到伊人多义证据', () => {
  const results = retrieveEvidence('伊人为什么可以解释为理想？', EVIDENCE);
  assert.ok(results.some(item => item.id === 'E06'));
});

test('无证据时明确拒答而不是编造', () => {
  const results = retrieveEvidence('量子计算机的芯片制程', EVIDENCE);
  const answer = composeLocalAnswer('量子计算机的芯片制程', results);
  assert.equal(answer.citations.length, 0);
  assert.match(answer.text, /找不到足够依据/);
});

test('回答携带可核查引文', () => {
  const results = retrieveEvidence('白露如何变化', EVIDENCE);
  const answer = composeLocalAnswer('白露如何变化', results);
  assert.ok(answer.citations.length > 0);
  assert.ok(answer.citations[0].id.startsWith('E'));
});

test('情境参数会改变解释文本', () => {
  const a = sceneInterpretation({ distance: 10, mist: 10, repetition: 1 });
  const b = sceneInterpretation({ distance: 90, mist: 90, repetition: 3 });
  assert.notEqual(a, b);
  assert.match(b, /阻隔感增强/);
});

test('分词支持中文关键词', () => {
  assert.ok(tokenize('重章叠句的作用').includes('重章'));
});

test('诊断题答案索引有效', () => {
  DIAGNOSTIC.forEach(item => {
    assert.ok(item.options[item.answer]);
  });
});

test('平均掌握度计算正确', () => {
  assert.equal(calculateProgress(emptyMastery(0.5)), 50);
});

// ---------- 古诗库测试 ----------

test('古诗库共 85 首，六个册别齐全', () => {
  assert.equal(POEMS.length, 85);
  assert.equal(LIBRARY_INFO.total, 85);
  assert.deepEqual(VOLUMES.map(v => v.id), ['七上', '七下', '八上', '八下', '九上', '九下']);
  const sum = VOLUMES.reduce((total, v) => total + v.count, 0);
  assert.equal(sum, 85);
});

test('各册篇目数与教材一致', () => {
  const expected = { 七上: 12, 七下: 14, 八上: 18, 八下: 13, 九上: 11, 九下: 17 };
  VOLUMES.forEach(volume => assert.equal(volume.count, expected[volume.id]));
});

test('每首诗字段完整且 id 唯一', () => {
  const ids = new Set();
  POEMS.forEach(poem => {
    assert.ok(poem.id && !ids.has(poem.id), `${poem.title} id 缺失或重复`);
    ids.add(poem.id);
    assert.ok(poem.title && poem.author && poem.dynasty && poem.genre);
    assert.ok(poem.volume && poem.volumeLabel && KINDS.includes(poem.kind));
    assert.ok(Array.isArray(poem.lines) && poem.lines.length > 0);
    assert.ok(poem.translation && poem.emotion && poem.appreciation);
    assert.ok(Array.isArray(poem.imagery) && poem.imagery.length > 0);
    assert.ok(Array.isArray(poem.notes) && poem.notes.length > 0);
    poem.notes.forEach(note => assert.ok(note.term && note.meaning));
  });
});

test('蒹葭收录在八年级下册课内', () => {
  const poem = POEMS.find(item => item.id === 'jian-jia');
  assert.ok(poem);
  assert.equal(poem.volume, '八下');
  assert.equal(poem.kind, '课内');
  assert.match(poem.lines.join(''), /所谓伊人/);
  assert.match(poem.lines.join(''), /宛在水中央/);
});

test('检索可按标题、作者与诗句找到古诗', () => {
  assert.equal(searchPoems('观沧海', POEMS)[0].title, '观沧海');
  assert.ok(searchPoems('杜甫', POEMS).length >= 5);
  assert.ok(searchPoems('海内存知己', POEMS).some(p => p.title === '送杜少府之任蜀州'));
});

test('检索无匹配时返回空数组而不编造', () => {
  assert.deepEqual(searchPoems('量子计算机芯片制程', POEMS), []);
  assert.deepEqual(searchPoems('', POEMS), []);
});

test('检索结果标注命中位置', () => {
  const [first] = searchPoems('明月', POEMS);
  assert.ok(first.matched.length > 0);
  assert.ok(first.score > 0);
});

test('筛选按册别与课内外生效', () => {
  const seven = filterPoems(POEMS, { volume: '七上' });
  assert.equal(seven.length, 12);
  assert.ok(seven.every(p => p.volume === '七上'));
  const inClass = filterPoems(POEMS, { kind: '课内' });
  assert.ok(inClass.length > 0);
  assert.ok(inClass.every(p => p.kind === '课内'));
  const both = filterPoems(POEMS, { volume: '八下', kind: '课外诵读' });
  assert.ok(both.every(p => p.volume === '八下' && p.kind === '课外诵读'));
});

test('筛选默认不参与过滤', () => {
  assert.equal(filterPoems(POEMS).length, 85);
  assert.equal(filterPoems(POEMS, { volume: 'all', kind: 'all' }).length, 85);
});

test('检索在筛选范围内进行', () => {
  const scoped = queryPoems(POEMS, { keyword: '杜甫', filters: { volume: '八上' } });
  assert.equal(scoped.searching, true);
  assert.ok(scoped.results.every(p => p.volume === '八上'));
  const empty = queryPoems(POEMS, { keyword: '', filters: { volume: '九下' } });
  assert.equal(empty.searching, false);
  assert.equal(empty.results.length, 17);
});

test('朗读文本包含标题、朝代、作者与原文', () => {
  const text = poemSpeechText(POEMS.find(p => p.id === 'jian-jia'));
  assert.match(text, /蒹葭/);
  assert.match(text, /先秦/);
  assert.match(text, /诗经/);
  assert.equal(poemSpeechText(null), '');
});

test('古诗库概况统计正确', () => {
  const summary = summarizeLibrary(POEMS);
  assert.equal(summary.total, 85);
  assert.equal(summary.byVolume['七上'], 12);
  assert.equal(summary.byKind['课内'] + summary.byKind['课外诵读'], 85);
  assert.ok(summary.imageryCount > 100);
  assert.ok(summary.authorCount > 30);
});
