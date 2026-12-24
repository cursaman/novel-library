# 페이지 사이 · Novel Library

Next.js App Router와 TypeScript로 만든 한국어 소설 서재입니다. 《회귀했더니 로또 407억》 1부 1~20화가 들어 있습니다.

## 독자 기능

- 작품 검색, 작품 소개, 부별 회차 목록
- 데스크톱 두 쪽 펼침 / 모바일 한 쪽 읽기와 책장 넘김 애니메이션
- 버튼·좌우 방향키·스와이프로 페이지 이동, 다음·이전 화 연결
- 글자 크기, 바탕체·고딕체, 줄 간격, 종이·밝은·어두운 배경
- 화면 크기와 글자 크기에 맞춘 본문 재배치
- 같은 기기와 브라우저의 읽던 위치·설정 저장(localStorage), 로그인 불필요
- 키보드 사용, 모달 포커스 처리, 동작 줄이기 설정 지원

## 실행 및 확인

Node.js 20.9 이상이 필요합니다.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```

브라우저 검증: 프로덕션 서버를 `npm run start -- --port 3100`으로 실행한 다음, Chrome이 설치된 환경에서 `npx playwright test`를 실행합니다. 배포 사이트 검증은 `BASE_URL` 환경 변수로 주소를 지정합니다.

## 2부와 새로운 작품 추가

본문은 `content/chapters/<작품 ID>/<회차 번호>.json`, 작품과 회차 정보는 `content/catalog.json`에 저장됩니다. 2부는 같은 작품에서 21화부터 추가하면 됩니다. 텍스트의 빈 줄은 문단 구분으로 사용합니다.

```sh
node scripts/add-content.mjs chapter --book lotto-407 --number 21 --part "2부" --title "새로운 판" --file "chapter21.txt"

node scripts/add-content.mjs book --slug new-story --title "새 작품 제목" --description "작품 소개" --genres "판타지,모험"
node scripts/add-content.mjs chapter --book new-story --number 1 --part "1부" --title "첫 번째 이야기" --file "chapter1.txt"
```

추가 후 `npm test`와 `npm run build`를 확인하고 GitHub의 `main`에 반영하면 연결된 Vercel 프로젝트가 다시 배포됩니다. 작품 제목에 맞춘 기본 표지가 자동으로 표시됩니다. 현재 원고 관리는 GitHub와 콘텐츠 파일로 진행하며, 관리자 로그인·웹 업로드·댓글·결제·기기 간 동기화는 포함하지 않습니다.

## 원고 처리

사용자가 제공한 PDF 20개에서 본문을 추출했습니다. PDF의 쪽 번호와 회차 끝·다음 화 안내를 제거하고 줄바꿈을 정리했으며, 소설의 문구나 설정은 교정하지 않았습니다. 소개문과 표지는 이 사이트를 위해 작성했습니다. 후속 연재를 추가할 때 실제 원고가 없는 회차는 게시하지 않습니다.

## 배포

GitHub `cursaman/novel-library` → Vercel Next.js 프로젝트. 외부 데이터베이스나 비밀 환경 변수 없이 실행됩니다. 공개된 원고와 소스는 공개 저장소에서 볼 수 있습니다.
