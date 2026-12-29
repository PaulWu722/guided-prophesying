const assert = require('assert'), SY = require('./site/parse.js');
const p = SY.parse('第二週 • 綱目\n甲\ncode\n讀經：歌二8\n週　一\n壹　大點\n一　中點\n1　小點\nWeek Two\nI. x');
assert.strictEqual(p.title, '甲');
assert.deepStrictEqual(p.outline.map(x => [x.lv, x.day]), [[1, '一'], [2, '一'], [3, '一']]);
assert.strictEqual(p.outline[2].text, '小點');
console.log('ok');
