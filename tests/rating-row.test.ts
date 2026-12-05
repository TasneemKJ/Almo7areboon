import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultProfile } from '../src/game/save.ts';
import { preferencesHtml } from '../src/ui/preferences-screen.ts';
import { rateGame } from '../src/ui/app-bridge.ts';

const src = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const mix = { effects: 100, atmosphere: 100 };

test('Settings has «قيّم اللعبة» / "Rate the game" in the app only, above the Support and Privacy row (title and pause alike)', () => {
  for (const shelf of [false, true]) {
    const html = preferencesHtml(defaultProfile(), true, mix, true, '', { inApp: true }, shelf);
    assert.match(html, /<div class="preferences-rate"><button class="big-button secondary" data-command="rate-game">Rate the game<\/button><\/div>/);
    assert.ok(html.indexOf('data-command="rate-game"') < html.indexOf('data-command="open-support"'), 'the rate row sits above the small print');
    assert.match(src('src/ui/preferences-screen.ts'), /قيّم اللعبة/, 'the Arabic label is the one the brief gives');
  }
  const web = preferencesHtml(defaultProfile(), true, mix, true, '', { inApp: false }, false);
  assert.doesNotMatch(web, /rate-game|Rate the game/, 'never on the web');
});

test('the rate row posts writeReview and never requestReview; off the app it posts nothing', () => {
  const calls: string[] = [];
  const app = { inApp: true, post(type: string) { calls.push(type); return true; }, requestReview() { calls.push('requestReview'); return true; } };
  assert.equal(rateGame(app as never), true);
  assert.deepEqual(calls, ['writeReview']);
  const web = { inApp: false, post(type: string) { calls.push(type); return true; } };
  assert.equal(rateGame(web as never), false);
  assert.deepEqual(calls, ['writeReview'], 'nothing posted off the app');
});

test('the rate command is wired: a store command in listeners, handled by the store flow through rateGame', () => {
  assert.match(src('src/app/store-flow.ts'), /export const STORE_COMMANDS = \[[^\]]*'rate-game'/);
  assert.match(src('src/app/store-flow.ts'), /case 'rate-game': rateGame\(bridge\); return true;/);
});

test('the App Store ID is in the iOS config (TasGameConfig.appStoreID) and matches studio/game.json', () => {
  const config = readFileSync(new URL('../ios/Almo7areboon/Almo7areboonConfig.swift', import.meta.url), 'utf8');
  const game = JSON.parse(readFileSync(new URL('../studio/game.json', import.meta.url), 'utf8')) as { appId: string };
  assert.equal(game.appId, '6834161789');
  assert.match(config, /appStoreID: "6834161789"/);
});
