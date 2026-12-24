import type { ImageMetadata } from 'astro';

export interface Piece {
  kind: string;
  /** Width divided by height. */
  ratio: number;
  /** Prem's real work goes here. Until then a marked placeholder shows. */
  image?: ImageMetadata;
  alt?: string;
  /** Colours of the placeholder. */
  paper: string;
  ink: string;
  /** Where it lies on the board: left and top in percent, width in percent, and its turn in degrees. */
  at: [left: number, top: number, width: number, turn: number];
}

export const pieces: Piece[] = [
  { kind: 'Social post', ratio: 1, paper: 'var(--cobalt)', ink: 'var(--white)', at: [3, 8, 23, -5] },
  { kind: 'Story', ratio: 9 / 16, paper: 'var(--lavender)', ink: 'var(--ink)', at: [28, 2, 15, 3] },
  { kind: 'Logo', ratio: 4 / 3, paper: 'var(--white)', ink: 'var(--cobalt)', at: [45, 10, 18, -3] },
  { kind: 'Social post', ratio: 4 / 5, paper: 'var(--butter)', ink: 'var(--ink)', at: [65, 3, 19, 4] },
  { kind: 'Motion graphic', ratio: 9 / 16, paper: 'var(--charcoal)', ink: 'var(--white)', at: [83, 24, 14, -4] },
  { kind: 'Social post', ratio: 1, paper: 'var(--powder)', ink: 'var(--cobalt)', at: [9, 55, 19, 4] },
  { kind: 'Social post', ratio: 1, paper: 'var(--cobalt)', ink: 'var(--butter)', at: [40, 46, 24, 3] },
  { kind: 'Logo', ratio: 1, paper: 'var(--white)', ink: 'var(--ink)', at: [65, 56, 16, -6] },
];
