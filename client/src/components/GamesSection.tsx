import { useEffect, useState } from 'react';
import { ArrowLeft, Gamepad2, Play } from 'lucide-react';
import { api } from '../api';
import { BUILT_IN_GAMES, type BuiltInGame } from '../games/registry';
import type { SiteSettings, StaticGame } from '../types';

interface GamesSectionProps {
  settings: SiteSettings;
}

export function GamesSection({ settings }: GamesSectionProps) {
  const [staticGames, setStaticGames] = useState<StaticGame[]>([]);
  const [activeBuiltIn, setActiveBuiltIn] = useState<BuiltInGame | null>(null);
  const [activeStatic, setActiveStatic] = useState<StaticGame | null>(null);
  const [loading, setLoading] = useState(true);

  const playerNames = [settings.partner_1_name, settings.partner_2_name].filter(Boolean);

  useEffect(() => {
    api
      .getStaticGames()
      .then(setStaticGames)
      .catch(() => setStaticGames([]))
      .finally(() => setLoading(false));
  }, []);

  if (activeBuiltIn) {
    const GameComp = activeBuiltIn.component;
    return (
      <section className="panel panel-lavender">
        <div className="panel-header">
          <button type="button" className="icon-btn" onClick={() => setActiveBuiltIn(null)}>
            <ArrowLeft size={16} /> Back to Games
          </button>
          <h2 className="panel-title">{activeBuiltIn.title}</h2>
        </div>
        <GameComp playerNames={playerNames} />
      </section>
    );
  }

  if (activeStatic) {
    return (
      <section className="panel panel-lavender">
        <div className="panel-header">
          <button type="button" className="icon-btn" onClick={() => setActiveStatic(null)}>
            <ArrowLeft size={16} /> Back to Games
          </button>
          <h2 className="panel-title">{activeStatic.title}</h2>
        </div>
        <iframe
          src={activeStatic.url}
          title={activeStatic.title}
          style={{
            width: '100%',
            height: '68vh',
            border: '1px solid var(--lavender-border)',
            borderRadius: 14,
            background: '#ffffff',
          }}
        />
      </section>
    );
  }

  const totalGames = BUILT_IN_GAMES.length + staticGames.length;

  return (
    <section className="panel panel-lavender">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <div className="panel-badge">
            <Gamepad2 size={20} />
          </div>
          <div>
            <h2 className="panel-title">Mini Arcade</h2>
            <p className="panel-subtitle">Browser games hosted right here on your server</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Checking available games...</div>
      ) : totalGames === 0 ? (
        <div className="empty-state">
          <p style={{ marginTop: 0, fontWeight: 700, color: 'var(--lavender-text)' }}>
            Games shelf is ready!
          </p>
          <p style={{ maxWidth: 520, margin: '8px auto 0', lineHeight: 1.5 }}>
            Add React/Canvas games in <code>client/src/games/registry.ts</code>, or drop any
            standalone HTML5/Phaser/Godot web build into <code>data/games/&lt;slug&gt;/index.html</code>{' '}
            and it will automatically appear here behind your password wall.
          </p>
        </div>
      ) : (
        <div className="photo-grid">
          {BUILT_IN_GAMES.map((game) => (
            <div key={game.slug} className="photo-card" style={{ padding: 16 }}>
              <h3 style={{ marginBottom: 6 }}>{game.title}</h3>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {game.description}
              </p>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => setActiveBuiltIn(game)}
              >
                <Play size={14} /> Play
              </button>
            </div>
          ))}

          {staticGames.map((game) => (
            <div key={game.slug} className="photo-card" style={{ padding: 16 }}>
              <h3 style={{ marginBottom: 6 }}>{game.title}</h3>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {game.description}
              </p>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => setActiveStatic(game)}
              >
                <Play size={14} /> Play
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
