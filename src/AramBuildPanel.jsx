import { useState } from 'react';
import statsByChampion from '../data/aram-stats.json';
import itemNames from '../data/aram-items.json';
import abilityVideos from '../data/ability-videos.json';
import { antiHealAdvice, buildAdvice, matchups } from './aram-builds';

const format = new Intl.NumberFormat('ko-KR');
const minimumGames = 100;

function ItemList({ ids }) {
  return <ul className="build-items">
    {ids.map((id, index) => <li key={`${id}-${index}`}>
      {itemNames[id] && <img src={`${import.meta.env.BASE_URL}assets/item/${id}.png`} alt="" width="40" height="40" />}
      <span>{itemNames[id] ?? `아이템 ${id}`}</span>
    </li>)}
  </ul>;
}

const healPaths = {
  AD: { trigger: '물리 피해를 입힌 적', component: 3123, complete: [3033, 6609], use: '치명타·방어구 관통이 필요하면 필멸자, 체력·스킬 가속이 필요하면 사슬검.' },
  AP: { trigger: '마법 피해를 입힌 적', component: 3916, complete: [3165], use: '주문력·체력·스킬 가속이 필요하면 모렐로.' },
  탱커: { trigger: '나를 기본 공격한 적', component: 3076, complete: [3075], use: '방어력과 체력이 필요하면 가시 갑옷.' },
};

function HealItems({ route }) {
  const { trigger, component, complete, use } = healPaths[route];
  return <section className="heal-path">
    <h5>{route} · {trigger}</h5>
    <p className="heal-tier">필요하면 하위템만 먼저</p><ItemList ids={[component]} />
    <p className="heal-tier">완성은 마지막 아이템으로</p><ItemList ids={complete} />
    <p>{use}</p>
  </section>;
}

function StatsRow({ label, row }) {
  const [items, games, win, pick] = row;
  return <article className="build-stat">
    <div className="build-stat-heading">
      <strong>{label}</strong>
      <span className="build-win">승률 {win.toFixed(2)}%</span>
    </div>
    <ItemList ids={items} />
    <p>{format.format(games)}경기 · 선택률 {pick.toFixed(2)}%</p>
  </article>;
}

export function AramBuildPanel({ champion }) {
  const [matchup, setMatchup] = useState('tank');
  const stats = statsByChampion[champion.id];
  const advice = buildAdvice(champion.id, matchup, stats?.rows ?? [], minimumGames);
  const heal = antiHealAdvice(champion);
  const best = stats?.rows.filter((row) => row[1] >= minimumGames).sort((a, b) => b[2] - a[2] || b[1] - a[1])[0];
  const popular = stats?.rows.reduce((first, row) => row[1] > first[1] ? row : first);
  const slug = abilityVideos[champion.key].slug;
  const source = `https://op.gg/lol/modes/aram/${slug}/items?region=global`;

  return <section className="aram-build slide-in" aria-label="칼바람 템트리">
    <div className="build-column">
      <p className="eyebrow">칼바람 나락</p>
      <h3>상대 조합별 아이템</h3>
      <div className="combo-sources build-matchups" role="group" aria-label="상대 조합">
        {matchups.map(([key, label]) => <button key={key} aria-pressed={matchup === key} onClick={() => setMatchup(key)}>{label}</button>)}
      </div>
      <article className="build-advice slide-in" key={matchup}>
        {advice ? <>
          <h4>{advice.tailored ? `${champion.name} 맞춤 추천` : `${champion.name}의 실제 빌드에서 고른 후보`}</h4>
          <ItemList ids={advice.items} />
          <p>{advice.reason}</p>
          {advice.observed && <p className="build-note">이 구매 순서의 전체 칼바람 기록 · 승률 {advice.observed[2].toFixed(2)}% · {format.format(advice.observed[1])}경기</p>}
        </> : <p>공개 3코어 표에 이 상황에 맞는 후보가 충분히 잡히지 않았습니다.</p>}
      </article>
      <article className="build-advice">
        <h4>{champion.name}의 치감 적용력</h4>
        <p className="heal-rating">{heal.label}</p>
        <p>{heal.reason}</p>
        {heal.innate && <p className="heal-rating">아이템 우선순위 낮음 · 자체 치감 보유</p>}
        <HealItems route={heal.route} />
        <p className="build-note">하위템과 완성템 모두 치감 40%입니다. 팀에 치감이 필요할 때만 하위템을 사고, 주력 아이템부터 완성하세요.</p>
      </article>
    </div>
    <div className="build-column">
      <p className="eyebrow">OP.GG · 일반 칼바람{stats ? ` · 패치 ${stats.patch}` : ''}</p>
      <h3>3코어 승률</h3>
      {best && <StatsRow label={`최고 승률 · ${minimumGames}경기 이상`} row={best} />}
      {popular && popular !== best && <StatsRow label="가장 많이 선택한 조합" row={popular} />}
      {!popular && <p>표시할 통계가 없습니다.</p>}
      <p className="build-note">공개 표에 나온 조합의 전체 승률입니다. 상대 조합별 승률은 제공되지 않으며, 3코어를 완성한 경기만 집계되므로 승률만으로 아이템의 효과를 단정하기 어렵습니다.</p>
      <a className="build-link" href={source} target="_blank" rel="noreferrer">OP.GG에서 아이템 통계 보기</a>
    </div>
  </section>;
}
