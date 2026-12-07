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
