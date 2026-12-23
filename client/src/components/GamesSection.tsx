import { useEffect, useState } from 'react';
import { ArrowLeft, Gamepad2, Play } from 'lucide-react';
import { api } from '../api';
import { BUILT_IN_GAMES, type BuiltInGame } from '../games/registry';
import type { SiteSettings, StaticGame } from '../types';
import { CloudsHeartEmptySvg, FloatingCloudSvg, PastelStarSvg, SparkleSvg } from './KawaiiArt';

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
      <section className="kawaii-card kawaii-card-pink">
        <div className="kawaii-card-banner banner-pink">
          <button
            type="button"
            className="nav-pill nav-pill-home"
            style={{ position: 'relative', zIndex: 2 }}
            onClick={() => setActiveBuiltIn(null)}
          >
            <ArrowLeft size={15} /> Back to Games
          </button>
          <h2 className="panel-title">{activeBuiltIn.title}</h2>
        </div>
        <div className="kawaii-card-body">
          <GameComp playerNames={playerNames} />
        </div>
      </section>
    );
  }

  if (activeStatic) {
    return (
      <section className="kawaii-card kawaii-card-pink">
        <div className="kawaii-card-banner banner-pink">
          <button
            type="button"
            className="nav-pill nav-pill-home"
            style={{ position: 'relative', zIndex: 2 }}
            onClick={() => setActiveStatic(null)}
          >
            <ArrowLeft size={15} /> Back to Games
          </button>
          <h2 className="panel-title">{activeStatic.title}</h2>
        </div>
        <div className="kawaii-card-body">
          <iframe
            src={activeStatic.url}
            title={activeStatic.title}
            style={{
              width: '100%',
              height: '68vh',
              border: '2px solid var(--pink-border)',
              borderRadius: 16,
              background: '#ffffff',
            }}
          />
        </div>
      </section>
    );
  }

  const totalGames = BUILT_IN_GAMES.length + staticGames.length;

  return (
    <section className="kawaii-card kawaii-card-blue">
      <div className="kawaii-card-banner banner-blue">
        <div className="panel-title-wrap">
          <div className="panel-badge badge-blue" style={{ color: '#2b679b' }}>
            <Gamepad2 size={22} strokeWidth={2.2} />
          </div>
          <div>
            <h2 className="panel-title">Mini Arcade</h2>
            <p className="panel-subtitle">Browser games hosted right here on your server</p>
          </div>
        </div>

        <div className="banner-decor" aria-hidden="true">
          <FloatingCloudSvg className="banner-blue-cloud-top" />
          <FloatingCloudSvg className="banner-blue-cloud-corner" />
          <PastelStarSvg color="yellow" className="banner-blue-star" />
          <SparkleSvg color="#ffffff" className="banner-blue-sparkle-1" />
        </div>
      </div>

      <div className="kawaii-card-body">
        {loading ? (
          <div className="empty-banner empty-banner-blue">
            <span>Checking available games...</span>
            <CloudsHeartEmptySvg className="empty-banner-art empty-banner-art-clouds" />
          </div>
        ) : totalGames === 0 ? (
          <div className="empty-banner empty-banner-blue" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
            <strong style={{ color: 'var(--blue-text)', fontSize: '0.98rem' }}>
              Games shelf is ready!
            </strong>
            <span style={{ lineHeight: 1.5 }}>
              Add React/Canvas games in <code>client/src/games/registry.ts</code>, or drop any
              standalone HTML5/Phaser/Godot web build into{' '}
              <code>data/games/&lt;slug&gt;/index.html</code> and it will automatically appear here.
            </span>
          </div>
        ) : (
          <div className="photo-grid">
            {BUILT_IN_GAMES.map((game) => (
              <div key={game.slug} className="photo-card" style={{ padding: 16 }}>
                <h3 style={{ marginBottom: 6, color: 'var(--blue-text)' }}>{game.title}</h3>
                <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  {game.description}
                </p>
                <button
                  type="button"
                  className="btn btn-add-pink btn-sm"
                  onClick={() => setActiveBuiltIn(game)}
                >
                  <Play size={14} /> Play
                </button>
              </div>
            ))}

            {staticGames.map((game) => (
              <div key={game.slug} className="photo-card" style={{ padding: 16 }}>
                <h3 style={{ marginBottom: 6, color: 'var(--blue-text)' }}>{game.title}</h3>
                <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  {game.description}
                </p>
                <button
                  type="button"
                  className="btn btn-add-pink btn-sm"
                  onClick={() => setActiveStatic(game)}
                >
                  <Play size={14} /> Play
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
