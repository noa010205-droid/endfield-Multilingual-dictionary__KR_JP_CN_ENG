# 명일방주: 엔드필드 통합 용어사전

GitHub Pages에 바로 배포할 수 있는 정적 4개 언어 용어사전입니다. 데이터와 인터페이스는 별도 서버로 전송되지 않으며, 사용자 검색·즐겨찾기·설정은 브라우저의 로컬 저장소에 보관됩니다.

## 프로젝트 구성

- `web/`: 배포 대상 정적 웹사이트
- `web/data/dictionary.json`: 용어 데이터베이스
- `web/assets/`: 아이템 이미지 제거로 비어 있음
- `scripts/`: TSV 변환, 공업/시설 용어 보강, 데이터 검증 스크립트
- `dictionary.tsv`: 기존 146개 자료 원본
- `.github/workflows/pages.yml`: 검증, JSON 생성, GitHub Pages 자동 배포
- `PROGRESS.md`: 완료 범위와 알려진 제한

현재 데이터에는 총 1,794개 명칭 항목이 있습니다(아래 최신 병합 내역 참조). 등록된 용어는 모두 한국어·일본어·중국어 간체·영어 필드를 가지며, 확인되지 않은 명칭은 빈 칸과 검증 상태로 표시합니다. 번역을 임의로 채우지 않습니다.

## 로컬 실행

Node.js 20 이상을 준비한 뒤 프로젝트 루트에서 실행합니다.

```sh
node scripts/prepare-data.mjs
node scripts/add-industry.mjs
node scripts/add-wiki-catalog.mjs
node scripts/add-client-items.mjs
node scripts/validate-data.mjs
node scripts/smoke-http.mjs
```


## GitHub Pages 배포

1. 저장소에 프로젝트 파일을 업로드하고 기본 브랜치 이름을 `main`으로 둡니다.
2. 저장소 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
3. `main` 브랜치에 변경을 푸시하거나 Actions 탭에서 워크플로를 수동 실행합니다.
4. 검증과 배포가 완료되면 Actions의 Pages URL을 확인합니다.

배포용 ZIP은 PowerShell에서 `scripts/package-release.ps1`로 만들고, `scripts/verify-release.ps1`로 압축본의 필수 파일과 데이터 개수를 점검합니다. 결과물은 `outputs/Endfield-Dictionary-GitHub-Pages.zip`에 저장됩니다.

워크플로는 `web/`뿐 아니라 `dictionary.tsv`와 데이터 생성 스크립트 변경에도 반응합니다. 사이트 게시 용량은 현재 약 2.7 MB로, GitHub의 공개 문서상 게시 사이트 1 GB 한도보다 작습니다. 사용량 한도는 변할 수 있으므로 배포 전 공식 제한 문서를 확인하세요.

## 번역 기능


## 로고 및 이미지

인라인으로 전달된 최종 Endfield 로고 원본이 이 작업 디렉터리에서 파일로 제공되지 않아 헤더에는 임시 단색 `E` 마크를 사용하고 있습니다. 사용자가 제공한 원본을 `web/assets/logo/logo.png`로 넣으면 헤더 적용을 마무리할 수 있습니다. 이 임시 앱 아이콘은 공식 게임 로고가 아닙니다.

수집된 아이콘은 팬 위키와 커뮤니티 데이터에서 가져왔으며, 게임 원화·상표의 권리는 각 권리자에게 있습니다. 공개 배포 전 각 이미지의 개별 라이선스와 재배포 허용 범위를 확인하세요. 출처와 참고 링크는 [SOURCES.md](SOURCES.md)에 기록되어 있습니다.

## 데이터 갱신

`dictionary.tsv` 원본을 수정한 뒤 위의 두 생성 스크립트를 순서대로 실행하고 검증기를 통과시킵니다. 신규 항목을 보강할 때는 `scripts/add-industry.mjs`를 수정하고, 안정 ID·카테고리·4개 언어 필드·출처·검증 상태를 함께 기록합니다. 이미지 경로는 반드시 `web/` 기준 상대 경로로 지정합니다. 출력 데이터는 `npm run build:data`로 재생성됩니다.

## 알려진 범위 제한



## 이미지 및 위키 범위

아이템/시설 썸네일은 잘못된 매칭 문제로 제거했습니다. Facility 분류는 검색 결과로 확인한 영문명 136개를 수록합니다. Item 문서는 공사 중이며 전체 항목을 열거하지 않습니다. 이전 위키 수집 범위이며 아래 클라이언트 병합으로 보강했습니다. 세부 진행 상황은 [PROGRESS.md](PROGRESS.md)를 확인하세요.


## 전체 아이템 데이터 상태

사용자가 제공한 클라이언트 원본을 병합했습니다. 최신 반영 범위는 아래를 확인하세요.


## 2026-12-07: 클라이언트 아이템 원문 병합 (2026.12.07.12)

- 기존 527개 ID 및 즐겨찾기 참조 유지. 신규 1,267개 명칭 추가 → 총 1,794개.
- 제공된 `endfield-tables.zip`의 ItemTable.name.id와 i18n/KR,JP,CN,EN 원문을 직접 연결.
- 2,376개 원본 ID 중 2,348개에서 4개 언어 확보, 1,616개 고유 명칭 조합 전체 반영. 누락 28개는 `scripts/client-items-missing.tsv`에 별도 보관.
- 기존 351개 행 갱신, 빈 언어 칸 754개 채움. 동일 명칭 원본 ID들은 `clientItems`에 모두 보존. 기존 ID가 다른 중복 행은 고정 용어 호환을 위해 유지.
- 기존 표기 6건 변경(대소문자 포함); 이전 이름은 검색 별칭으로 유지. 정확한 변경 목록은 `scripts/client-import-report.json`.
- 원본 type을 보존하고 사전 카테고리로 매핑. 무기는 장비 부위에서 무기 분류로 분리.
- 원본은 2026-06-22 추출본이며 최신 1.7 데이터와 동일하다고 검증되지 않았음. 테스트·내부용 이름도 포함. 원본에 없는 기존 데이터는 그대로 유지하며, 기존 항목 중 일부 언어는 여전히 비어 있음.
- `npm run build:data` 또는 GitHub Pages 워크플로에서 자동 재병합되며 PWA 캐시 버전을 갱신.
- `scripts/client-items.json`에 재빌드에 필요한 명칭 및 ID만 포함. 기계 번역 없음.

### 썸네일 (2026.12.07.13)
- 검색 결과 및 고정 목록의 왼쪽에 작은 이미지, 상세창에는 확대 이미지를 표시합니다. 모바일에서도 네 언어 셀을 유지합니다.
- `scripts/client-icon-map.json`은 사용자가 제공한 2026-06-22 ItemTable의 실제 `iconId`와 타입입니다. `scripts/thumbnail-overrides.json`은 EndfieldTools.DEV의 캐릭터 상세 페이지에서 확인한 추가 이미지 주소입니다.
- `npm run build:data` 및 GitHub Pages 빌드에서 `add-thumbnails.mjs`를 실행해 이미지 연결 정보를 재생성합니다. 기존 1,794개 명칭은 유지됩니다. 이미지 URL 후보가 있는 행 1,618개(오퍼레이터 35개, 무기 71개, 개별 장비 220개 포함)입니다. URL 후보 수는 이미지 실재 여부 검증 수가 아닙니다.
- 이미지 파일 자체는 압축에 포함되지 않습니다. 온라인에서 EndfieldTools.DEV의 이미지 서버에 연결하며, 일부 캐릭터에는 대체 주소를 사용합니다. 이미지가 없거나 요청이 실패하면 대체 경로를 시도한 뒤 빈 표시로 전환합니다. 사이트의 이미지 제공 정책 변경/오프라인 상황에서는 표시되지 않을 수 있습니다.
- 이미지 저작권은 GRYPHLINE 및 원 권리자에 있습니다. 이미지 출처는 상세창에 표시됩니다. 원본 페이지에서 일부 실제 이미지 확인, 데이터 재빌드·JS 문법·HTTP 검증 완료. 전체 원격 URL 및 실제 브라우저 렌더링은 환경 제한으로 미검증입니다.

## 2026-12-07 도감 명칭 보완 (build 14)
- 기존 1,794개 ID 및 이미지 후보 1,618개 유지. 1,895개 항목, 1,878개 4언어 완료.
- Endfield Archive v1.7 설비 색인의 131행(동일 영어명 중복 제거 125개) 대조: 신규 6개, 기존 40개 명칭 보완. 무기 15개, 재료 9개 보완. 위협 95개 신규.
- 설비, 무기, 적, 장비 세트의 대조 자료는 scripts/locale-*.tsv. 2026-06-22 게임 클라이언트의 이름 및 ID는 보존. 표기가 다른 경우 검색 별칭으로 추가.
- SKPORT 직접 목록은 동적 로딩으로 추출 불가. 요청된 subTypeId 2/16의 실제 분류명 및 전체 수록 여부도 확인하지 못했음. 이 버전은 SKPORT 전체 수록 완료를 의미하지 않음.
- 남은 17개(설비 1, 재료 16)는 scripts/unresolved-locales.tsv. 임의 번역 없음. 위협 신규 이미지 후보는 확인되지 않아 기존 썸네일 기능만 유지.
- 카테고리 선택 및 4언어 완성 항목 필터, 미확인 명칭 표시, 빈칸 복사 버튼 비활성화, 서비스 워커 캐시 갱신 및 온라인 최신 파일 우선 로딩.
- npm run build:data 및 npm run check 통과. 실제 브라우저 로컬 접속은 실행 환경 관리자 제한으로 실패; 브라우저 UI와 외부 이미지 응답 전체는 미검증.
- 요청 원본 URL: https://wiki.skport.com/endfield/catalog?mainTypeId=1&subTypeId=5&filterIds=&header=0 / https://wiki.skport.com/endfield/catalog?mainTypeId=1&subTypeId=3&filterIds=&header=0 / https://wiki.skport.com/endfield/catalog?mainTypeId=1&subTypeId=2&filterIds=&header=0 / https://wiki.skport.com/endfield/catalog?mainTypeId=1&subTypeId=16&filterIds=&header=0
- 실제 보완 출처: https://wiki.nuts.fan/endfield/languages/ (ko/ja/zh) 및 https://endfield.wiki.gg/wiki/Category:AIC_Products 의 개별 문서.

### 도감 재검토 (build 15)
전체/오퍼레이터/무기/위협/기타 탭을 사용하고, 기타에서는 상세 분류를 선택할 수 있습니다. 기존 개별 장비 235개 및 세트 24개에 이미지 후보를 연결했습니다. 세트 이미지는 대표 장비이며 외부 서버의 가용성에 의존합니다. 매립형 파이프 4종의 현행 한국어 표기와 이전 명칭 검색 별칭을 반영했습니다. 재빌드 시 review-catalog.mjs가 자동 적용됩니다. 확인 범위와 잔여 문제는 CATALOG_REVIEW.md 및 scripts/catalog-review-report.json 참고.


## Build 16 — 로마자 발음 표기

- 한국어, 일본어, 중국어 명칭 아래에 자동 생성 발음 표시. 영어는 제외. 원본 명칭과 복사 결과는 그대로 유지.
- 발음으로 검색할 때 성조 기호, 공백, 하이픈을 생략할 수 있음. 설정에서 숨기기 가능.
- 배포 전 `python -m pip install -r scripts/requirements-pronunciation.txt` 실행. GitHub Actions는 자동 설치 후 전체 발음 생성.
- 현재 ZIP은 인터넷 제한 때문에 ICU 및 수동 일본어 용어표를 활용한 오프라인 미리보기 데이터 포함. 일본어 미변환 항목은 배포 때 PyKakasi를 사용해 생성.
- 모든 발음은 자동 생성 참고값이며 공식 보이스/후리가나로 검증되지 않음. 게임 고유명사 및 다독음 한자는 틀릴 수 있음.
- `scripts/pronunciation-report.json`, `scripts/unresolved-pronunciation.tsv`에 실제 생성 결과 기록.

## Build 17 — 다국어 미확인 명칭 보완 (2026-12-07)

- 1,895개 항목 유지, 17개 미완성 항목의 51개 언어 필드를 보완.
- 와파린 위키 v1.7의 동일 목록 항목을 한국어/일본어/중국어/영어로 대조. 정수 노드는 동일 임무 sm2l5m3의 목표에서 확인.
- Spice Mix 130 한국어 명칭을 백삼십향으로 수정, 기존 명칭은 검색 별칭 유지.
- `scripts/locale-completion.tsv` 및 `scripts/complete-locales.mjs`를 배포 파이프라인에 포함.
- 데이터 무결성, JS 구문, HTTP 스모크 검사 통과. 기존 이미지 주소는 유지했으며 새로운 이미지 검증은 하지 않음.
- 일본어 로마자 일부는 오프라인 미리보기에서 누락될 수 있고, GitHub Actions가 전용 라이브러리로 재생성함. 자동 발음은 공식 음성 검증을 거치지 않음.
- 자료는 팬 위키 기반이며 SKPORT 공식 API나 최신 클라이언트로 전 항목의 정확성을 직접 검증한 것은 아님.


## Build 18 — 기타 카테고리 재정렬 / 별칭 검색
- 기타: 장비·육성 → 공장·제작 → 아이템·재화 → 임무·콘텐츠, 그룹 전체 또는 개별 분류 선택, 분류 내 현재 UI 언어 기준 이름 정렬.
- 심연을 건너는 자 장비 15종 추가 (4개 언어, 총 1,910개). 절망 및 절망+부위 별칭. 유령수정(탈로사이트), 매립형 파이프(암관) 별칭. 기존 ID/명칭/이미지 보존.
- 실제 앱 검색·필터 함수 테스트 및 데이터 재생성 검사 통과. 브라우저 탐색은 실행 환경 정책에 의해 차단되어 렌더링 검사 미완료. 신규 이미지 15개 중 1개 직접 확인, 나머지 14개는 실제 장비 ID와 CDN 규칙 기반 후보. 발음은 자동 생성 참고용.


### Build 19
- Move each language copy button to the left of its name in search results and pinned entries. Preserve original copy behavior, pronunciation, data and category filters. Update the cache version.

## Build 20 — legacy review and category cleanup

The persistent `scripts/latest-review.mjs` build stage reclassifies resource ores, raw crops, upgrade materials, essences, facility templates, regional and system terms. Existing row IDs, aliases, and search behavior are preserved. `scripts/latest-review-report.json` lists reclassified rows and evidence status. `scripts/latest-catalog-names.json` records the 2026-11-25 Warfarin v1.7 four-language operator/gear catalog entries directly checked in this review; `scripts/legacy-exact-localization.json` records exact four-language matches from the user-provided June 22 client strings. A historical match is not a live version verification. `scripts/latest-verified-images.json` contains image URLs opened directly from matching EndfieldTools catalog entries. Remaining missing images are listed in `scripts/unresolved-images.tsv`. Full online pronunciation generation remains part of GitHub Actions; local release uses offline preview. All IDs are preserved, including existing exact duplicates for bookmarks.

## Build 21
See [BUILD21_REVIEW.md](BUILD21_REVIEW.md) for the latest catalog expansion, verification limits, and deployment notes. Replace existing repository contents (keep the local `.git` directory), commit and push. After successful Pages deployment, refresh and confirm footer `Build 21`.
