// 2026-12-08, owner: no hype, no announced feelings (L5; outside reader's list).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = ['ui/app-shell', 'ui/smithy-screen', 'ui/company-film', 'ui/chronicle-screen', 'app/navigation', 'game/chronicle']
  .map((f) => readFileSync(new URL(`../src/${f}.ts`, import.meta.url), 'utf8')).join('\n');
test('slogans and announced feelings are gone', () => {
  for (const s of ['سريّتك. طريقك.', 'YOUR ROAD', 'سيشعر الحدّاد', 'bored tonight', 'لكنها لا تنسى', 'do not forget', 'سريّتك تنتظرك', 'الشجاعة ما زالت تنمو', 'finding their courage', 'اقلب الموازين', 'TURN THE TIDE', 'تغيّر كلّ شيء', 'نجوا بأرواحهم'])
    assert.ok(!src.includes(s), s);
});
