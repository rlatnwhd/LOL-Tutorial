# 협곡 도감

리그 오브 레전드 챔피언 173명을 한 화면에서 탐색하는 한국어 React 도감입니다. 이름과 역할군으로 검색할 수 있으며, 한글 자판을 영문 상태로 잘못 입력한 경우(`rmfkrktm`)와 한 글자 오타(`그리가스`)도 처리합니다.

```sh
npm ci
npm run dev
```

배포용 파일은 `npm run build`로 `dist/`에 생성합니다. 빌드 결과는 `npm run preview`로 확인할 수 있습니다.

라이엇 Data Dragon 한국어 데이터 16.23.1을 기준으로 챔피언 173명의 기본 일러스트, 초상화, 패시브 및 스킬 아이콘을 정리했습니다.

## 챔피언 데이터

[`data/championFull.json`](data/championFull.json)의 `data`에 챔피언별 한국어 이름, 역할군(`tags`), 패시브(`passive`), 스킬 목록(`spells`)이 들어 있습니다.

| 자료 | 경로 |
| --- | --- |
| 기본 일러스트 | `assets/splash/{id}_0.jpg` |
| 초상화 | `assets/champion/{image.full}` |
| 패시브 | `assets/passive/{passive.image.full}` |
| 스킬 | `assets/spell/{spells[n].image.full}` |

| 공식 태그 | 표시 이름 | 챔피언 수 |
| --- | --- | ---: |
| Assassin | 암살자 | 46 |
| Mage | 마법사 | 75 |
| Fighter | 전사 | 60 |
| Marksman | 원거리 딜러(원딜) | 33 |
| Tank | 탱커 | 46 |
| Support | 서포터 | 43 |

챔피언이 여러 역할군에 속할 수 있으므로 필터는 `tags` 배열 전체를 사용합니다.

역할군, 공격 거리, 주 피해 유형을 함께 선택할 수 있습니다. 같은 그룹에서 고른 항목은 하나 이상, 서로 다른 그룹은 모두 일치해야 합니다. 공격 거리와 주 피해 유형은 [라이엇 16.23 클라이언트 데이터](https://raw.communitydragon.org/16.23/plugins/rcp-be-lol-game-data/global/default/v1/champions/)의 `tacticalInfo` 기준입니다. AP는 주로 마법 피해, AD는 주로 물리 피해를 뜻하며 혼합형은 양쪽에 표시됩니다.

필터에는 라이엇 클라이언트 역할군 이미지와 리그 오브 레전드 위키에 보관된 교차 검·주문력·공격력 이미지를 사용합니다. 원거리는 흰색 활과 화살로 표시합니다.

## 공식 스킬 시연

챔피언을 누르면 패시브, Q, W, E, R의 아이콘과 설명, 라이엇 공식 시연 영상을 확인할 수 있습니다. 선택한 영상은 음소거 상태로 자동재생됩니다. 영상은 [스킬 영상 목록](data/ability-videos.json)을 기준으로 라이엇 CDN에서 스트리밍하므로 인터넷 연결이 필요합니다.

## 별도로 보관한 공식 입문 영상

라이엇 공식 입문 페이지에서 확인한 게임플레이 영상은 WebM 형식입니다. 브라우저에서 반복 재생하려면 `<video muted loop playsinline>`을 사용할 수 있습니다.

- [리그 오브 레전드란?](assets/tutorial/4e93ce961e97e3b09785aee6a5c3f9a62ce3a3ab.webm)
- [경험치 획득](assets/tutorial/8d49feeb42c45ac59b1d6cc1cae71d64ce0089f7.webm)
- [골드 획득](assets/tutorial/9b52333c4284f3e8e95a36981ba76c11820e0ac5.webm)

## 파일 다시 받기

인터넷 연결이 있는 환경에서 `python sync_assets.py`를 실행하면 챔피언 JSON에 맞춰 빠진 이미지와 영상을 다운로드합니다.

출처 · [Riot Developer Portal](https://developer.riotgames.com/docs/lol) · [리그 오브 레전드 공식 입문 가이드](https://www.leagueoflegends.com/ko-kr/how-to-play/)
