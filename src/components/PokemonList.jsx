import React from 'react';

export default function PokemonList({ list, selected, loading, error, onSelect }) {
  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner"></div>
        <p>Loading Pokémon…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error">
        <span className="error-icon">✕</span>
        <p>Failed to load list</p>
        <small>{error}</small>
      </div>
    );
  }

  return (
    <ul className="pokemon-list">
      {list.map((p) => {
        const id = p.url.split('/').filter(Boolean).pop();
        return (
          <li
            key={p.name}
            className={`pokemon-list-item ${selected === p.name ? 'active' : ''}`}
            onClick={() => onSelect(p.name)}
          >
            <img
              className="list-sprite"
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
              alt={p.name}
              loading="lazy"
            />
            <span className="list-id">#{id.padStart(3, '0')}</span>
            <span className="list-name">{p.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
