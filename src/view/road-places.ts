import type { Side, Unit } from '../game/types.ts';
/**
 * One body in one place. Six of six blind players on 2026-12-24: "a mush of overlapping bodies"; measured, 43% of fighters were drawn mostly inside a friend (scripts/qa-gate/heap.ts).
 * View only: the rules keep their own positions, reach and blows, and every battle ends as it did. Here each fighter gets a place on the drawn road: rows stand like bricks, each a
 * step before the one behind it, and nobody is drawn in the place of the friend ahead, in his own row or the next. Who strikes stands in front and keeps his spot; who waits steps back.
 */
export const PLACES = { /** art points one row stands before the one behind it */ row: 16, /** least room to the friend ahead in the same row, and in the next */ same: 31, next: 15.5, /** a place is never behind this, nor past its mirror: the gates */ gate: 44 } as const;
type Body = Pick<Unit, 'id' | 'x' | 'lane' | 'side' | 'hp' | 'sign' | 'charger'>;
const art = (x: number) => x * .45, WIDTH = 450;
/** Drawn x (art points) of every fighter on the road, by id. A sign's own man stands where the rules put him. */
export function placesOnRoad(units: readonly Body[]): Map<number, number> {
  const places = new Map<number, number>();
  for (const side of ['player', 'enemy'] as Side[]) {
    const forward = side === 'player' ? 1 : -1, want = (u: Body) => art(u.x) + (u.lane - 1) * PLACES.row, end = side === 'player' ? PLACES.gate : WIDTH - PLACES.gate, taken: { lane: number; x: number }[] = [];
    for (const u of units.filter(u => u.side === side && u.hp > 0 && !u.sign && !u.charger).sort((a, b) => (want(b) - want(a)) * forward || a.id - b.id)) {
      let x = want(u);
      for (const t of taken) { const rows = Math.abs(t.lane - u.lane); if (rows > 1) continue; const room = rows ? PLACES.next : PLACES.same; if ((t.x - x) * forward < room) x = t.x - room * forward; }
      if ((x - end) * forward < 0) x = Math.abs(want(u) - end) < Math.abs(x - end) ? want(u) : end; // no room left before our own gate: there they come out one by one
      taken.push({ lane: u.lane, x }); places.set(u.id, x);
    }
  }
  return places;
}

const memo = new WeakMap<object, { time: number; count: number; places: Map<number, number> }>();
type Road = { readonly time: number; readonly units: readonly Unit[] };
/** The places of this moment, worked out once a frame for everything that follows a fighter. */
export function roadPlaces(state: Road): Map<number, number> {
  const last = memo.get(state); if (last && last.time === state.time && last.count === state.units.length) return last.places;
  const places = placesOnRoad(state.units); memo.set(state, { time: state.time, count: state.units.length, places }); return places;
}
/** Where a fighter is drawn. */
export const drawnX = (state: Road, unit: Pick<Unit, 'id' | 'x'>): number => roadPlaces(state).get(unit.id) ?? art(unit.x);
/** Where something that happened to a fighter is drawn, when only his spot in the rules is known: at his place, or in his row. */
export function drawnSpot(state: Road, x: number, lane: number): number {
  const whose = state.units.find(u => u.lane === lane && Math.abs(u.x - x) < .5); return whose ? drawnX(state, whose) : art(x) + (Math.max(0, Math.min(2, lane)) - 1) * PLACES.row;
}

/** Points a second a body may slide to a new place: a quick step, never a jump. Farther than AFAR it is another scene (a new battle, a turned phone) and it is simply there. */
export const STEP = 90, AFAR = 90;
export function glide(from: number, to: number, dt: number, smooth: number): number {
  const gap = to - from; if (Math.abs(gap) > AFAR || smooth >= 1) return to;
  const most = STEP * Math.max(0, dt); return from + Math.max(-most, Math.min(most, gap * smooth));
}
