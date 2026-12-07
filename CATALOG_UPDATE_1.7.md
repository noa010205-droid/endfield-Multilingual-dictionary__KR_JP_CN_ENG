# 2026-12-07 / 1.7 카탈로그 추가 검수 (빌드 16)

- 기준: Endfield-Dictionary-Reviewed.zip (1,895개, build 15).
- 결과: 2,062개 (+167); 장비 235 → 291 (+56), 재료 +109, 자원 +2.
- 기존 ID 1,895개 보존. 기존 이름 수정 시 별칭 유지. 19개 항목의 51개 언어 필드 수정/보완.
- 보관된 공업품 영어 목록 200개 전부 포함 (누락 0). 해당 범위는 SKPORT 전체 목록 직접 검증이 아님.
- CuPKG Luminarite Component: 적동 명양 부품 / 銅封明壌部品 / 铜封明壤元件; 띄어쓰기 없는 검색용 별칭 추가.
- Luminarite: 명형 식양 / 息壌・明 / 明状息壤.
- 78개 내용물별 용기 항목은 검색용 조합 표기(미검증 표시), 인게임 공식 전체 이름으로 주장하지 않음.
- Bumper-Double, Bumper-Excel은 영어만 확인됨. 기존 정수 노드도 다국어 불완전. 전체 3행/9개 언어 필드 공란.
- 이미지 URL 후보: 1,785행, 장비 291/291행. 실제 모든 이미지의 HTTP 로딩 및 재배포 권한은 미검증. 277행은 후보가 없음. 일부 핵심 아이콘은 실제 이미지 확인.
- SKPORT 두 목록은 동적 로딩으로 직접 열거할 수 없었음. Warfarin Wiki 1.7 (2026-11-25) 4개 언어 카탈로그와 Talos Wiki 영문 목록을 보완 근거로 사용.
- 출처: https://warfarin.wiki/kr/gear , https://warfarin.wiki/kr/items (en/jp/cn 대응 목록); https://endfield.wiki.gg/wiki/Category:AIC_Products .
- 요청 출처: https://wiki.skport.com/endfield/catalog?mainTypeId=1&subTypeId=4&filterIds=&header=0 ; https://wiki.skport.com/endfield/catalog?mainTypeId=1&subTypeId=6&filterIds=&header=0 .
- npm run build:data 및 npm run check 통과 (JS 구문, 데이터 스키마/클라이언트 ID, HTTP 스모크). 실제 브라우저 UI, 원격 이미지 전수 및 GitHub Pages 실배포는 미검증.
- GitHub Actions 및 build:data에 update-catalog-1.7.mjs 추가. Service Worker 버전 2026.12.07.16으로 갱신.
- 상세: scripts/catalog-1.7-report.json, scripts/unresolved-locales.tsv, scripts/unresolved-images.tsv.
