# Build 17 — 1.7 분류 및 구형 용어 재검토 (2026-12-07)

- Build 16의 기존 2,062개 ID를 모두 보존. 32개 천연자원 신규 등록, 5개 씨앗의 기존 ID와 옛 영어 이름을 별칭으로 보존. 총 2,094개.
- 기존 146개 legacy 항목의 포괄적인 이전 수집 자료 문구 삭제. 실제 확인 범위 표시: 113개 1.7 공개 도감/공식 페이지 대조, 25개 2026-06-22 클라이언트 확인(1.7 미검증), 8개 현행 미확인. 공식 게임 전체를 직접 검증한 결과는 아님.
- 기존 454개 항목 분류 변경. 적동 광석(두 ID 모두), 기타 광석과 씨앗은 천연자원·채집물; 부품과 식양은 공업 생산품; 직업과 속성은 별도 분류; 육성 재료/기질/보스 분리. 이전 분류의 중복 ID는 즐겨찾기 호환성 때문에 삭제하지 않음.
- 신규 이미지 URL 연결 156개(신규 자원 포함). 총 1,941개 이미지 URL 연결, 153개 미연결. 실제 이미지가 열리는지 전수 검사하지 못했음. 공개 도감 상세 페이지 ID 기반 URL은 후보로 구분. 채워진 병은 2026-06-22 클라이언트에 등록된 공통 용기 아이콘을 대표 이미지로 연결. 미미노는 발표용 이미지로 대체(대표 이미지 표시). 외부 이미지 파일은 다운로드/재배포하지 않음.
- 확인하지 못한 빈 현지화 9개 필드(3개 항목)는 임의 생성하지 않음.
- SKPORT 동적 목록을 직접 전수 추출하지 못해 Warfarin 1.7(2026-11-25 업데이트), 각 언어 공식 페이지, 기존 1.7 다국어 색인, 2026-06-22 클라이언트 데이터로 대조.
- 검증 파일: scripts/review17-report.json (구형 용어 상태/분류 변경/신규 ID), scripts/unresolved-images.tsv, scripts/unresolved-locales.tsv. scripts/review17-patches.json 및 review-classification-1.7.mjs는 GitHub Actions 재빌드에서도 동일한 분류를 적용함.
- 실제 실행: npm run build:data, npm run check (JS 구문/데이터 검사/HTTP 스모크) 통과. 기존 ID 및 2,348개 클라이언트 항목 ID 검사 통과. 실제 브라우저 화면, 원격 이미지 전수 로딩, GitHub Pages 배포는 미실행.

## 참고 출처
- https://warfarin.wiki/en/items (및 kr/jp/cn 현지화)
- https://warfarin.wiki/en/gear
- https://warfarin.wiki/en/weapons
- https://warfarin.wiki/en/enemies
- https://endfield.gryphline.com/
- 제공된 endfield-tables.zip (2026-06-22)
