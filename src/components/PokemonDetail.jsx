import React from 'react';

const TYPE_COLORS = {
  fire: '#F08030', water: '#6890F0', grass: '#78C850', electric: '#F8D030',
  psychic: '#F85888', ice: '#98D8D8', dragon: '#7038F8', dark: '#705848',
  fairy: '#EE99AC', fighting: '#C03028', flying: '#A890F0', poison: '#A040A0',
  ground: '#E0C068', rock: '#B8A038', bug: '#A8B820', ghost: '#705898',
  steel: '#B8B8D0', normal: '#A8A878',
};

const STAT_LABELS = {
  hp: 'HP', attack: 'ATK', defense: 'DEF',
  'special-attack': 'SP.ATK', 'special-defense': 'SP.DEF', speed: 'SPD',
};

function StatBar({ name, value }) {
  const label = STAT_LABELS[name] || name;
  const pct = Math.min((value / 255) * 100, 100);
  const color = value >= 100 ? '#4ade80' : value >= 60 ? '#facc15' : '#f87171';
  return (
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      <div className="stat-bar-bg">
        <div className="stat-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function PokemonDetail({ data, loading, error, selected }) {
  if (!selected) {
    return (
      <div className="detail-empty">
        <div className="pokeball-bg">◉</div>
        <p>Select a Pokémon to view details</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner"></div>
        <p>Loading details…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error">
        <span className="error-icon">✕</span>
        <p>Failed to load Pokémon</p>
        <small>{error}</small>
      </div>
    );
  }

  if (!data) return null;

  const sprite =
    data.sprites?.other?.['official-artwork']?.front_default ||
    data.sprites?.front_default;

  return (
    <div className="detail-card">
      <div className="detail-header">
        <div className="detail-name-row">
          <h2 className="detail-name">{data.name}</h2>
          <span className="detail-id">#{String(data.id).padStart(3, '0')}</span>
        </div>
        <div className="type-badges">
          {data.types.map(t => (
            <span
              key={t.type.name}
              className="type-badge"
              style={{ background: TYPE_COLORS[t.type.name] || '#888' }}
            >
              {t.type.name}
            </span>
          ))}
        </div>
      </div>

      <div className="detail-body">
        <div className="sprite-wrap">
          {sprite ? (
            <img src={sprite} alt={data.name} className="detail-sprite" />
          ) : (
            <div className="no-sprite">No image</div>
          )}
        </div>

        <div className="detail-info">
          <div className="info-section">
            <h3 className="section-title">Abilities</h3>
            <div className="ability-list">
              {data.abilities.map(a => (
                <span key={a.ability.name} className={`ability-badge ${a.is_hidden ? 'hidden' : ''}`}>
                  {a.ability.name}
                  {a.is_hidden && <em> (hidden)</em>}
                </span>
              ))}
            </div>
          </div>

          <div className="info-section">
            <h3 className="section-title">Base Stats</h3>
            <div className="stats-list">
              {data.stats.map(s => (
                <StatBar key={s.stat.name} name={s.stat.name} value={s.base_stat} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
