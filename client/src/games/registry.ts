import type { ComponentType } from 'react';

export interface BuiltInGame {
  slug: string;
  title: string;
  description: string;
  badge?: string;
  component: ComponentType<{ playerNames: string[] }>;
}

/**
 * Register future React / HTML5 Canvas browser games here.
 * Any game added to this array automatically appears in the Games tab
 * and can read/write high scores via `/api/games/:slug/scores`.
 *
 * You can also host standalone HTML5/Phaser/Godot web builds by dropping
 * them into `data/games/<slug>/index.html` on the server — they are
 * auto-discovered and protected by the site password.
 */
export const BUILT_IN_GAMES: BuiltInGame[] = [];
