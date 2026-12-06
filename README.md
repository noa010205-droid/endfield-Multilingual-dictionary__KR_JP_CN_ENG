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

현재 데이터에는 기존 자료 146개와 추가 항목 14개가 있습니다. 등록된 용어는 모두 한국어·일본어·중국어 간체·영어 필드를 가지며, 확인되지 않은 명칭은 빈 칸과 검증 상태로 표시합니다. 번역을 임의로 채우지 않습니다.

## 로컬 실행

Node.js 20 이상을 준비한 뒤 프로젝트 루트에서 실행합니다.

```sh
node scripts/prepare-data.mjs
node scripts/add-industry.mjs
node scripts/add-wiki-catalog.mjs
node scripts/validate-data.mjs
node scripts/smoke-http.mjs
```

정적 파일은 `web/` 폴더를 웹 서버로 열어 확인합니다. 예: `python -m http.server 8000 --directory web` 후 `http://localhost:8000`에 접속합니다. `file://` 직접 열기는 모듈·서비스 워커·Translator API가 제한되므로 검수용 실행 방식으로 권장하지 않습니다.

## GitHub Pages 배포

1. 저장소에 프로젝트 파일을 업로드하고 기본 브랜치 이름을 `main`으로 둡니다.
2. 저장소 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
3. `main` 브랜치에 변경을 푸시하거나 Actions 탭에서 워크플로를 수동 실행합니다.
4. 검증과 배포가 완료되면 Actions의 Pages URL을 확인합니다.

배포용 ZIP은 PowerShell에서 `scripts/package-release.ps1`로 만들고, `scripts/verify-release.ps1`로 압축본의 필수 파일과 데이터 개수를 점검합니다. 결과물은 `outputs/Endfield-Dictionary-GitHub-Pages.zip`에 저장됩니다.

워크플로는 `web/`뿐 아니라 `dictionary.tsv`와 데이터 생성 스크립트 변경에도 반응합니다. 사이트 게시 용량은 현재 약 2.7 MB로, GitHub의 공개 문서상 게시 사이트 1 GB 한도보다 작습니다. 사용량 한도는 변할 수 있으므로 배포 전 공식 제한 문서를 확인하세요.

## 번역 기능

번역 화면은 브라우저의 내장 Translator API와 Language Detector API가 실제 제공되는지 확인한 뒤 사용할 수 있게 합니다. 언어 조합별 지원 여부를 브라우저 API로 조회합니다. 지원되지 않으면 외부 번역 서비스로 대체하지 않습니다. 번역 API는 브라우저별·버전별 지원 차이가 있으므로 Chrome의 공식 문서와 실제 환경 안내를 확인하세요. 사전 검색과 즐겨찾기는 번역 API 지원 여부와 무관하게 사용할 수 있습니다.

## 로고 및 이미지

인라인으로 전달된 최종 Endfield 로고 원본이 이 작업 디렉터리에서 파일로 제공되지 않아 헤더에는 임시 단색 `E` 마크를 사용하고 있습니다. 사용자가 제공한 원본을 `web/assets/logo/logo.png`로 넣으면 헤더 적용을 마무리할 수 있습니다. 이 임시 앱 아이콘은 공식 게임 로고가 아닙니다.

수집된 아이콘은 팬 위키와 커뮤니티 데이터에서 가져왔으며, 게임 원화·상표의 권리는 각 권리자에게 있습니다. 공개 배포 전 각 이미지의 개별 라이선스와 재배포 허용 범위를 확인하세요. 출처와 참고 링크는 [SOURCES.md](SOURCES.md)에 기록되어 있습니다.

## 데이터 갱신

`dictionary.tsv` 원본을 수정한 뒤 위의 두 생성 스크립트를 순서대로 실행하고 검증기를 통과시킵니다. 신규 항목을 보강할 때는 `scripts/add-industry.mjs`를 수정하고, 안정 ID·카테고리·4개 언어 필드·출처·검증 상태를 함께 기록합니다. 이미지 경로는 반드시 `web/` 기준 상대 경로로 지정합니다. 출력 데이터는 스크립트 재실행으로 재생성됩니다.

## 알려진 범위 제한

현재 데이터베이스는 완성된 전체 게임 백과가 아니라 이전 조사 자료를 보존하고 공업 관련 용어를 우선 보강한 초기 배포 자료입니다. 모든 오퍼레이터·장비·적·지역·이벤트·임무·업적과 이미지가 수집된 상태는 아닙니다. 일본어/중국어/영어 표기가 확인되지 않은 공업 설비명은 미확인으로 남겨 두었습니다. 실제 Translator API 번역·12개 조합·브라우저별 호환은 이 환경에서 실기 검증하지 못했습니다.


## 이미지 및 위키 범위

아이템/시설 썸네일은 잘못된 매칭 문제로 제거했습니다. Facility 분류는 검색 결과로 확인한 영문명 136개를 수록합니다. Item 문서는 공사 중이며 전체 항목을 열거하지 않습니다. 전체 아이템 목록과 KO/JA/ZH 대조 작업은 아직 남아 있습니다. 세부 진행 상황은 [PROGRESS.md](PROGRESS.md)를 확인하세요.


## 전체 아이템 데이터 상태

다국어 클라이언트 데이터 미러를 찾아 전체 ItemTable 병합 경로를 확인했습니다. 실행환경이 다운로드 및 API 네트워크를 차단해 데이터 파일을 가져오지 못했으므로 전체 아이템과 시설 번역은 아직 반영되지 않았습니다. 최신 export의 ItemTable/로컬라이제이션 파일이 필요합니다. 자세한 내용은 [PROGRESS.md](PROGRESS.md)를 확인하세요.
