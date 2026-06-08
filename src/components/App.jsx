import React, { useState, useEffect } from 'react';
import PokemonList from './PokemonList';
import PokemonDetail from './PokemonDetail';
import '../styles/global.css';

const API_BASE = 'https://pokeapi.co/api/v2';

export default function App() {
  const [pokemonList, setPokemonList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [listError, setListError] = useState(null);
  const [detailError, setDetailError] = useState(null);

  useEffect(() => {
    setListLoading(true);
    setListError(null);
    fetch(`${API_BASE}/pokemon?limit=20`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        setPokemonList(data.results);
        setListLoading(false);
      })
      .catch(err => {
        setListError(err.message);
        setListLoading(false);
      });
  }, []);

  const handleSelect = (name) => {
    setSelected(name);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    fetch(`${API_BASE}/pokemon/${name}`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        setDetail(data);
        setDetailLoading(false);
      })
      .catch(err => {
        setDetailError(err.message);
        setDetailLoading(false);
      });
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <span className="pokeball-icon">◉</span>
          <h1>Pokédex</h1>
        </div>
      </header>
      <main className="app-main">
        <section className="list-panel">
          <h2 className="panel-title">Pokémon</h2>
          <PokemonList
            list={pokemonList}
            selected={selected}
            loading={listLoading}
            error={listError}
            onSelect={handleSelect}
          />
        </section>
        <section className="detail-panel">
          <PokemonDetail
            data={detail}
            loading={detailLoading}
            error={detailError}
            selected={selected}
          />
        </section>
      </main>
    </div>
  );
}
