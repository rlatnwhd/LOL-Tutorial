import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import champions from 'virtual:champion-catalog';
import videoCatalog from '../data/ability-videos.json';
import combatProfiles from '../data/combat-profiles.json';
import { combos } from './combos';
import { AramBuildPanel } from './AramBuildPanel';
import opggCombos from '../data/opgg-combos.json';
import { isAramCombo } from './aram-combos';
import { searchChampions } from './champion-search';
import './style.css';

const asset = (path) => `${import.meta.env.BASE_URL}assets/${path}`;
const art = (id) => asset(`splash/${id}_0.jpg`);
const portrait = (champion) => asset(`champion/${champion.image.full}`);
const roles = {
  Assassin: '암살자', Mage: '마법사', Fighter: '전사',
  Marksman: '원딜', Tank: '탱커', Support: '서포터',
};
const filterGroups = [
  { id: 'roles', label: '역할군', options: Object.entries(roles) },
  { id: 'ranges', label: '공격 거리', options: [['Melee', '근거리'], ['Ranged', '원거리']] },
  { id: 'damage', label: '주 피해 유형', options: [['AP', 'AP'], ['AD', 'AD']] },
];
const initialFilters = { roles: [], ranges: [], damage: [] };
const combatIcons = { Melee: 'melee.png', Ranged: 'ranged.svg', AP: 'ap.svg', AD: 'ad.svg' };
const slots = ['P', 'Q', 'W', 'E', 'R'];
const opggPlaylist = 'https://www.youtube.com/playlist?list=PLf19SdmLZmHAGTgRuMD_03AnrHvDPzTAU';
const roster = [...champions].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
const plainText = (html) => new DOMParser()
  .parseFromString(html.replace(/<br\s*\/?\s*>/gi, ' '), 'text/html').body.textContent;

function AbilityVideo({ champion, slot, name }) {
  const [variant, setVariant] = useState(0);
  const [failed, setFailed] = useState(false);
  const entry = videoCatalog[champion.key];
  const clips = entry?.skills[slot] ?? [];
  const code = champion.key.padStart(4, '0');
  const url = `https://lol.dyn.riotcdn.net/x/videos/champion-abilities/${code}/ability_${code}_${slot}${clips[variant]}`;
  const officialPage = entry
    ? `https://www.leagueoflegends.com/ko-kr/champions/${entry.slug}/`
    : 'https://www.leagueoflegends.com/ko-kr/champions/';

  return <div className="ability-media slide-in">
    <div className="media-frame">
      {clips.length && !failed ? <video key={url} autoPlay controls muted loop playsInline aria-label={`${name} 시연 영상`}>
        <source src={`${url}.webm`} type="video/webm" />
        <source src={`${url}.mp4`} type="video/mp4" onError={() => setFailed(true)} />
      </video> : <p role="status">{failed ? '영상을 불러오지 못했습니다.' : '공개된 공식 시연 영상을 찾지 못했습니다.'}</p>}
    </div>
    <div className="media-meta">
      <span>공식 스킬 시연</span>
      {clips.length > 1 && <div className="variants" aria-label="시연 영상 선택">
        {clips.map((clip, index) => <button key={clip} aria-pressed={variant === index} onClick={() => { setFailed(false); setVariant(index); }}>영상 {index + 1}</button>)}
      </div>}
      <a href={officialPage} target="_blank" rel="noreferrer">라이엇 공식 페이지</a>
    </div>
  </div>;
}

function ComboSequence({ steps, abilities }) {
  return <div className="skill-info slide-in">
    <h3>콤보 순서</h3>
    <ol className="combo-sequence" aria-label={steps.map((step) => step === '평' ? '평타' : step).join(' → ')}>
      {steps.map((keys, index) => <li key={index}>
        <span className="combo-step">
          <span className="combo-icons">
            {Array.from(keys, (key, keyIndex) => {
              const image = abilities[slots.indexOf(key)]?.image;
              return <img key={keyIndex} alt="" width="28" height="28" src={asset(image ? `${image.group}/${image.full}` : 'filters/ad.svg')} />;
            })}
          </span>
          <span>{keys}</span>
        </span>
        {index < steps.length - 1 && <span className="combo-arrow" aria-hidden="true">→</span>}
      </li>)}
    </ol>
  </div>;
}

function ChampionDetail({ champion, onClose, onNavigate, canNavigate }) {
  const dialog = useRef(null);
  const [skill, setSkill] = useState(0);
  const [comboIndex, setComboIndex] = useState(0);
  const [comboSource, setComboSource] = useState('local');
  const abilities = [champion.passive, ...champion.spells];
  const ability = abilities[skill];
  const slot = slots[skill];
  const localClips = combos[champion.id] ?? [];
  const opggClips = (opggCombos[champion.id] ?? []).filter(isAramCombo);
  const hasCombos = localClips.length > 0 || opggClips.length > 0;
  const isOpgg = comboSource === 'opgg' || !localClips.length;
  const championCombos = isOpgg ? opggClips : localClips;
  const showCombo = skill === 'combo';
  const showBuild = skill === 'build';
  const combo = championCombos?.[comboIndex];

  function navigate(direction) {
    setSkill(0);
    setComboIndex(0);
    setComboSource('local');
    onNavigate(direction);
  }

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return <dialog ref={dialog} className="detail-dialog" aria-labelledby="detail-title" onClose={onClose} onClick={(event) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }}>
    <div className="detail">
      <div className="detail-toolbar">
        <div className="detail-navigation">
          <button aria-label="이전 챔피언" disabled={!canNavigate} onClick={() => navigate(-1)}>‹</button>
          <button aria-label="다음 챔피언" disabled={!canNavigate} onClick={() => navigate(1)}>›</button>
        </div>
        <button className="close" aria-label="챔피언 상세 닫기" autoFocus onClick={() => dialog.current.close()}>×</button>
      </div>
      <div className="detail-hero">
        <div className="detail-art art-slide" key={champion.id} style={{ backgroundImage: `url(${art(champion.id)})` }} />
        <div className="detail-title slide-in" key={champion.name}>
          <p className="eyebrow">{champion.tags.map((tag) => roles[tag]).join(' · ')}</p>
          <h2 id="detail-title">{champion.name}</h2>
          <p>{champion.title}</p>
        </div>
      </div>
      <div className={showBuild ? 'detail-body detail-body--build' : showCombo ? 'detail-body detail-body--combo' : 'detail-body'}>
        <div className="abilities">
          <div className="skills" aria-label="스킬 선택">
            {abilities.map((item, index) => <button key={index} aria-pressed={skill === index} aria-label={`${slots[index]} ${item.name}`} onClick={() => setSkill(index)}>
              <img src={asset(`${item.image.group}/${item.image.full}`)} alt="" />
              <span>{slots[index]}</span>
            </button>)}
            {hasCombos && <button className="combo-button" aria-pressed={showCombo} onClick={() => setSkill('combo')}>콤보</button>}
            <button className="combo-button" aria-pressed={showBuild} onClick={() => setSkill('build')}>템트리</button>
          </div>
          {showBuild ? null : showCombo ? <>
            {localClips.length > 0 && opggClips.length > 0 && <div className="combo-sources" role="group" aria-label="영상 출처">
              <button aria-pressed={!isOpgg} onClick={() => { if (isOpgg) { setComboSource('local'); setComboIndex(0); } }}>저장한 영상 <span>{localClips.length}</span></button>
              <button aria-pressed={isOpgg} onClick={() => { if (!isOpgg) { setComboSource('opgg'); setComboIndex(0); } }}>OP.GG <span>{opggClips.length}</span></button>
            </div>}
            {(isOpgg || championCombos.length > 1) && <div className="combo-picker" role="group" aria-label="콤보 선택">
              {championCombos.map(({ video, steps, youtubeId, title }, index) => <button key={video ?? youtubeId} aria-pressed={comboIndex === index} onClick={() => setComboIndex(index)}>
                <strong>{title ?? `콤보 ${index + 1}`}</strong>
                {steps && <span>{steps.join(' → ')}</span>}
              </button>)}
            </div>}
            {combo.steps && <ComboSequence key={combo.video} steps={combo.steps} abilities={abilities} />}
          </> : <div className="skill-info slide-in" key={`${champion.id}-${slot}`}>
            <h3>{ability.name}</h3>
            <p>{plainText(ability.description)}</p>
          </div>}
        </div>
        {showBuild ? <AramBuildPanel key={champion.id} champion={champion} /> : showCombo ? <div className="ability-media combo-media slide-in" key={combo.video ?? combo.youtubeId}>
          <div className="media-frame">
            {combo.youtubeId ? <iframe
              src={`https://www.youtube-nocookie.com/embed/${combo.youtubeId}?autoplay=1&mute=1&playsinline=1&controls=0&loop=1&playlist=${combo.youtubeId}`}
              title={combo.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            /> : <video src={combo.video} autoPlay controls muted loop playsInline aria-label={`${champion.name} 콤보 영상`} />}
          </div>
          <div className="media-meta">
            <span>{isOpgg ? 'OP.GG · 콤보 시연' : '콤보 시연'}</span>
            <a href={combo.youtubeId ? `https://www.youtube.com/watch?v=${combo.youtubeId}` : opggPlaylist} target="_blank" rel="noreferrer">{isOpgg ? 'YouTube에서 재생' : 'OP.GG 재생목록'}</a>
          </div>
        </div> : <AbilityVideo key={`${champion.id}-${slot}`} champion={champion} slot={slot} name={ability.name} />}
      </div>
    </div>
  </dialog>;
}

function App() {
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const active = Object.values(filters).some((values) => values.length);
  const filtered = searchChampions(roster.filter((champion) => {
    const [range, damage] = combatProfiles[champion.key];
    return (!filters.roles.length || filters.roles.some((role) => champion.tags.includes(role)))
      && (!filters.ranges.length || filters.ranges.includes(range))
      && (!filters.damage.length || filters.damage.some((type) => damage.includes(type)));
  }), query);
  const currentIndex = filtered.findIndex((champion) => champion.id === selected);
  const resultKey = filtered.map((champion) => champion.id).join(',');

  function toggleFilter(group, value) {
    setFilters((previous) => {
      const selectedValues = previous[group];
      return {
        ...previous,
        [group]: selectedValues.includes(value)
          ? selectedValues.filter((option) => option !== value)
          : [...selectedValues, value],
      };
    });
  }

  function navigate(amount) {
    const next = (currentIndex + amount + filtered.length) % filtered.length;
    setSelected(filtered[next].id);
  }

  return <>
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href="#top"><span className="brand-mark" aria-hidden="true">◇</span> 협곡 도감</a>
        <a className="header-link" href="https://www.leagueoflegends.com/ko-kr/champions/">라이엇 공식 챔피언</a>
      </div>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-art art-slide" style={{ backgroundImage: `url(${art('Xerath')})` }} />
        <div className="shell hero-inner slide-in">
          <p className="eyebrow">리그 오브 레전드 · 칼바람 나락</p>
          <h1>챔피언 <em>도감</em></h1>
          <p>챔피언을 찾아 스킬과 콤보를 보고, 상대 조합에 맞는 아이템을 골라보세요.</p>
        </div>
      </section>
      <section className="shell catalog" aria-label="챔피언 목록">
        <div className="catalog-tools">
          <div className="filters" aria-label="챔피언 필터">
            <button aria-pressed={!active} onClick={() => setFilters(initialFilters)}>전체</button>
            {filterGroups.map(({ id, label, options }) => <div className="filter-group" key={id} role="group" aria-label={label}>
              {options.map(([value, name]) => <button key={value} aria-pressed={filters[id].includes(value)} onClick={() => toggleFilter(id, value)}>
                <img
                  className={value === 'Melee' ? 'melee-icon' : undefined}
                  alt=""
                  src={asset(`filters/${combatIcons[value] ?? `${value.toLowerCase()}.png`}`)}
                  width="18"
                  height="18"
                />
                {name}
              </button>)}
            </div>)}
          </div>
          <label className="search"><span aria-hidden="true">⌕</span><input type="search" aria-label="챔피언 이름 검색" placeholder="챔피언 이름 검색" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        </div>
        <p className="result-count" role="status">챔피언 <strong>{filtered.length}</strong>명</p>
        {filtered.length ? <div className="roster" key={resultKey}>
          {filtered.map((champion, index) => <button type="button" className="champion-card" key={champion.id} style={{ '--delay': `${Math.min(index, 15) * 20}ms` }} onClick={() => setSelected(champion.id)}>
            <img src={portrait(champion)} alt="" loading={index < 12 ? 'eager' : 'lazy'} width="120" height="120" />
            <span>{champion.name}</span>
          </button>)}
        </div> : <p className="empty">조건에 맞는 챔피언이 없습니다.</p>}
      </section>
    </main>
    <footer><div className="shell footer-inner"><strong>◇ 협곡 도감</strong><p>리그 오브 레전드 비공식 팬 도감 · 자료 제공 Riot Games</p></div></footer>
    {currentIndex >= 0 && <ChampionDetail champion={filtered[currentIndex]} onClose={() => setSelected(null)} onNavigate={navigate} canNavigate={filtered.length > 1} />}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
