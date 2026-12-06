# Endfield Dictionary — 진행 기록

기준일: 2026-12-07 (Asia/Seoul)

## 이번 작업 완료

- 검색 결과 행과 상세 창에서 용어별 이미지, 이미지 자리표시자, 이미지 출처 UI를 제거했습니다. 번역기 후보 행의 이미지 표시도 삭제했습니다.
- 웹 프로젝트의 게임 아이템 이미지 133개와 잘못 매칭되던 이미지 리소스를 제거했습니다. 앱 이름은 텍스트 E 마크로 표시합니다.
- 아이템 이미지 관련 JSON 메타데이터를 빌드 결과에서 제거하고 검증기에 재유입 차단 검사를 추가했습니다.
- Facility 분류에서 확인 가능한 영문 항목 136개를 추가했습니다. 기존 항목과 중복되는 이름은 기존 번역을 보존하면서 출처를 연결했습니다.
- GitHub Pages 빌드와 데이터 생성 절차에 시설 자료 단계를 추가했습니다. `web/data/dictionary.json` 현재 287개 용어, 시설 분류 139개(기존 항목 포함)입니다.
- 캐시 버전을 올리고, 이미지 파일에 대한 캐시 동작을 제거했습니다.

## 미완료 및 자료 한계

- Talos Wiki의 Item 문서는 현재 공사 중이며 12개 하위 분류 이름만 안내합니다. 실제 전체 Item은 19개 하위 분류에 1,769개 페이지로 분류되어 있어, 요청한 전체 개별 아이템과 4개 언어 표기를 이번 자료 경로에서 모두 가져오지 못했습니다.
- Facility 분류 검색 결과는 전체 138개 페이지라고 표시하지만, 검색 결과에 노출된 이름은 136개입니다. 확인된 136개만 추가했고 2개를 추정해 만들지 않았습니다.
- 추가 시설 항목은 영문명만 출처로 확인했습니다. 한국어·일본어·중국어 명칭은 임의로 채우지 않아 비어 있으며, 한국어 검색은 해당 추가 용어에 대해 아직 되지 않습니다.
- 사용자가 첨부한 Endfield 로고 이미지는 현재 작업공간 파일로 전달되지 않아 적용하지 않았습니다. 텍스트 E 마크를 유지합니다.
- GitHub Pages 배포는 사용자 저장소에 새 ZIP을 올려야 반영됩니다. 이 작업환경에서는 외부 저장소에 직접 푸시하지 않았습니다.

## 검증 결과

- `node scripts/prepare-data.mjs`: PASS, 기존 146개 + 기존 보완 데이터 생성.
- `node scripts/add-industry.mjs`: PASS, 총 161개.
- `node scripts/add-wiki-catalog.mjs`: PASS, 시설 분류 자료 반영 후 총 287개.
- `node scripts/validate-data.mjs`: PASS, ID/카테고리/출처/언어 필드 검증, 이미지 메타데이터 0개. 빈 현지화 이름 386개 경고.
- JavaScript 구문 검사: PASS, 11개 앱·서비스워커·데이터 스크립트.
- ZIP 생성/검증: PASS, 29개 파일, 287개 용어.
- 로컬 HTTP 스모크 테스트: SKIP, 실행환경이 loopback HTTP 연결을 차단했습니다.

## 재개 시 이어서 할 일

1. wiki.gg Item 하위 분류 19개에서 실제 아이템 목록을 확보하고 중복을 제거해 추가합니다.
2. 시설 목록의 2개 차이 항목과 추가된 시설의 공식 KO/JA/ZH 표기를 검증합니다.
3. 최종 ZIP을 만들고 검증한 뒤 사용자에게 GitHub Pages에 올릴 파일을 제공합니다.



## 추가 조사 (2026-12-07)

- 검색으로 ItemTable 및 CN/EN/JP/TC/KR 로컬라이제이션 테이블을 포함하는 EndFieldGameData 릴리스 미러를 확인했습니다. 2026-06-22 추출본 기준 2,376개 ItemTable 레코드가 별도 자료에서 보고됩니다. 최근 게임 상태보다 오래된 스냅샷일 수 있으므로 최신 여부 확인이 필요합니다.
- EndfieldTools는 1,031개, Endfield DB는 최신 export 기준 1,754개 아이템을 표시합니다. 서로 다른 분류·수집 범위이므로 개수를 합산하지 않았습니다.
- Endfield 데이터 API 문서도 확인했습니다. 아이템과 시설 이름은 EN/JA/KO/ZH-Hans 등으로 제공된다고 설명하지만, 실제 API 호출에는 API 키가 필요합니다.
- 현재 실행환경에서 GitHub 호스트명 조회와 API 도메인 접근이 차단되어 원본 JSON/ZIP을 로컬로 가져오지 못했습니다. 개별 아이템 페이지에서 다국어 표기를 직접 확인한 Siegeknuckles Gauntlets 1건은 반영했습니다. 전체 Item 목록과 시설 KO/JA/ZH 현지화는 아직 남아 있습니다.
- 재개에 필요한 입력: 최신 ItemTable 및 해당 EN/JA/KR/CN 현지화 JSON, 또는 이를 담은 최신 export ZIP. 받은 뒤 전체 아이템과 시설 이름을 기존 4언어 스키마에 병합합니다.

- wiki.gg 개별 페이지에서 Siegeknuckles Gauntlets의 EN/JA/ZH/KR 표기를 확인해 사전에 추가했습니다. Item 메인 페이지 자체는 공사 중이며 개별 목록을 제공하지 않습니다.


## 직접 조사 후 반영 (2026-12-07)

- Talos Wiki 개별 문서의 In Other Languages 표를 대조하여 Siegeknuckles Gauntlets, T-Cuprium, T-Cuprium Part, Cuprium Solution, Cuprium Bottle, Xiranite Component를 4개 언어 이름으로 추가하거나 갱신했습니다. 기존 Talosite 항목도 한국어 별칭 검색을 보존하면서 한국어·일본어·간체중국어·영어 표기를 확인해 보완했습니다.
- 위키 Category:Facilities에서 확인 가능한 시설명 136개를 유지했습니다. Item 안내 페이지는 Under Construction 상태로 전체 목록이 아니라 12개 분류 링크만 제공하고, Items 분류는 1,769개 페이지 규모라서 이번에 직접 문서별 표기를 확인한 품목만 등록했습니다. Facility 분류에 표시된 138개 중 검색 결과에서 확인 가능한 이름은 136개입니다. 미확인 이름과 언어 표기는 추정하지 않았습니다.
- 최종 데이터: 293개 항목, 이미지 메타데이터 0개.
- 남음: Items 전체 1,769개를 항목별 4개 언어로 채우기, Facilities의 나머지 2개 항목과 번역, 사용자가 최신 데이터 export를 제공하지 않아 확인되지 않은 개별 문서들.
- 다음 검수: npm run check, ZIP 재생성 및 내부 항목 수 검증. GitHub Pages 배포는 사용자의 GitHub 저장소에서 실행해야 합니다.

## 첨부 화면의 Item 디렉터리 추가 확인 (2026-12-07)

- Item 디렉터리에서 보이는 항목 링크를 기준으로 개별 위키 문서의 다국어 표를 다시 확인해 Buckflower, Buckflower Seed, Ferrium Ore, Ferrium, Carbon, Carbon Powder, Ferrium Powder, Buckpill [S], Buckpill [L]을 추가했습니다. 기존 Buckflower Plot 시설 행도 4개 언어 표기로 보완했습니다.
- 직접 확인해 반영한 개별 item/facility 문서는 17개입니다. 전체 사전은 302개 항목입니다.
- 이미지에 있는 디렉터리 전체는 수백 개 아이템을 포함하며 현재 위키 Item 개요는 전체 문서 링크를 12개 하위 분류로 제공할 뿐 한 페이지에 4개 언어 번역을 제공하지 않습니다. 모든 페이지를 각각 조회한 것은 아니므로 전체 아이템 사전은 미완료입니다. 시설 목록도 138개 중 136개 이름 확인 범위입니다.
- 품목 이름 대량 수집에 필요한 공식/추출 현지화 테이블이 이 실행 환경에 제공되지 않았습니다. 각 페이지에서 확인한 값만 반영했습니다.

## 현재 실행 최종 검수 (2026-12-07)

- JS 문법 검사 8개 파일: PASS. 데이터 구조·ID·카테고리·출처 검증: PASS (302개 항목, 오류 0).
- 이미지 관련 사전 메타데이터: 0개. 남은 빈 현지화 이름: 380개(기존 미검증·영어 전용 시설 포함).
- HTTP 스모크 테스트: SKIP — 이 실행 샌드박스가 loopback 요청을 차단했습니다. npm 명령도 설치되어 있지 않아 직접 node 검증 명령으로 대체했습니다.
- GitHub Pages ZIP: 재생성 및 내부 검증 PASS (29개 파일, dictionary 302개 항목).

## GitHub Actions 시설 카탈로그 오류 수정 (2026-12-07)

- Actions의 빌드 순서에서 scripts/add-wiki-catalog.mjs가 누락되어 alidate-data.mjs가 시설 항목 8개만 있는 161개 중간 데이터를 검사하던 문제를 확인했습니다.
- .github/workflows/pages.yml에 카탈로그 생성 단계를 추가해 prepare-data → add-industry → add-wiki-catalog → validate 순서로 실행하도록 수정했습니다.
- 동일한 순서로 로컬에서 재현 검증: PASS, 데이터 302개, 시설 출처 확인 항목 136개, validator 오류 0건.
