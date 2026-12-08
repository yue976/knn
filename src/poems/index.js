// 统编版初中语文古诗词库汇总入口。
// 数据按册分为六个文件，此处统一导出，供检索、筛选与浏览使用。

import { GRADE_7A } from './grade7a.js';
import { GRADE_7B } from './grade7b.js';
import { GRADE_8A } from './grade8a.js';
import { GRADE_8B } from './grade8b.js';
import { GRADE_9A } from './grade9a.js';
import { GRADE_9B } from './grade9b.js';

// 册别顺序与教材一致：七上 → 七下 → 八上 → 八下 → 九上 → 九下
export const VOLUMES = [
  { id: '七上', label: '七年级上册', count: GRADE_7A.length },
  { id: '七下', label: '七年级下册', count: GRADE_7B.length },
  { id: '八上', label: '八年级上册', count: GRADE_8A.length },
  { id: '八下', label: '八年级下册', count: GRADE_8B.length },
  { id: '九上', label: '九年级上册', count: GRADE_9A.length },
  { id: '九下', label: '九年级下册', count: GRADE_9B.length }
];

export const POEMS = [
  ...GRADE_7A,
  ...GRADE_7B,
  ...GRADE_8A,
  ...GRADE_8B,
  ...GRADE_9A,
  ...GRADE_9B
];

// 供筛选使用的取值集合，按出现顺序排列
export const DYNASTIES = [...new Set(POEMS.map(poem => poem.dynasty))];
export const GENRES = [...new Set(POEMS.map(poem => poem.genre))];
export const KINDS = ['课内', '课外诵读'];

// 供搜索使用的意象索引
export const IMAGERY_INDEX = [...new Set(POEMS.flatMap(poem => poem.imagery))].sort((a, b) => a.localeCompare(b, 'zh-CN'));

export const LIBRARY_INFO = {
  total: POEMS.length,
  volumes: VOLUMES.length,
  source: '统编版义务教育教科书·语文（七至九年级）古诗词曲',
  copyright: '公版古诗文',
  note: '原文以教材为准；译文、注释、意象、情感与赏析要点为学习辅助内容。'
};
