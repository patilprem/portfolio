/** A sliding puzzle of three by three. The list holds the piece at each place, and the last piece is the gap. */
export const gap = 8;
export const whole = [0, 1, 2, 3, 4, 5, 6, 7, gap];
/** The pieces that slide out when the page opens. The same moves, backwards, solve it. The face stays whole. */
export const opening = [7, 6, 3];

export const column = (place: number) => place % 3;
export const row = (place: number) => Math.floor(place / 3);
export const solved = (places: number[]) => places.every((piece, place) => piece === place);

const touch = (a: number, b: number) => Math.abs(column(a) - column(b)) + Math.abs(row(a) - row(b)) === 1;

/** The pieces beside the gap. */
export const movable = (places: number[]) => places.filter((_, place) => touch(place, places.indexOf(gap)));

/** Slides a piece into the gap. If it is not beside the gap, nothing changes. */
export const move = (places: number[], piece: number) =>
  movable(places).includes(piece) ? places.map((other) => (other === piece ? gap : other === gap ? piece : other)) : places;

/** Mixed by real moves, so it can always be solved. */
export const shuffled = () => {
  let places = whole;
  let last = gap;
  for (let i = 0; i < 60 || solved(places); i += 1) {
    const choices = movable(places).filter((piece) => piece !== last);
    last = choices[Math.floor(Math.random() * choices.length)]!;
    places = move(places, last);
  }
  return places;
};
