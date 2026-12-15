# 아이라이크그린앤퍼포먼스미술학원 — 새 공식 홈페이지 시안

순수 정적 사이트(HTML·CSS·JS)입니다. 빌드 과정이 없고, 폴더를 그대로 올리면 동작합니다.
기존 크리에이터링크(`ilikemisul.creatorlink.net`)를 대체할 목적으로 만들었습니다.

- 주소: 고유 도메인 `https://ilikemisul.co.kr/` (GitHub Pages + `CNAME`), 임시 주소 `https://ilikemisul.github.io/`
- 디자인: 크림 `#FAF7F0` + 딥그린 `#1B4332` / `#2D5A27` + 골드 `#B08A3E`, Pretendard, 둥근 모서리·여백 중심 에디토리얼
- 반응형: 1280×800 데스크톱 / 390×844 모바일 기준으로 검증

## 폴더 구성

```
index.html            메인 랜딩 (히어로·4대 교실·가맹·자격증·그림책 드로잉·예약·문의·푸터)
classrooms.html       4대 교실 상세 + 수업 기준 + 원데이 39,000원 + 기관 출강
franchise.html        전국 가맹 모집 (개원 조건·본사 4대 지원·가맹점 혜택·절차·FAQ)
certificate.html      아동 흙모래놀이지도사 자격증반 (등록정보·과정·비용·교재·경계 안내)
drawing.html          그림책 드로잉 정규반 + 원장님 구독 프로그램
privacy.html          개인정보 수집 및 이용 동의 (문의 폼의 '내용 보기' 링크)
CNAME                 고유 도메인 ilikemisul.co.kr (GitHub Pages 커스텀 도메인)
assets/css/style.css  메인 페이지 스타일
assets/css/pages.css  서브 페이지 스타일 (style.css 뒤에 불러옵니다)
assets/js/main.js     헤더·모바일 메뉴·스크롤 등장·문의 폼 전송 (모든 페이지 공통)
assets/fonts/*.woff   Pretendard 서브셋 4종 (약 256KB)
assets/img/*.jpg      실제 수업 사진과 로고
screenshots/          검수용 스크린샷 (데스크톱·모바일 전체)
screenshots/pages/    서브 페이지 4종 스크린샷 (상단·전체·CTA)
tools/build-pages.py  서브 페이지 4종을 공통 헤더·푸터로 다시 만드는 스크립트
tools/build-fonts.py  문구를 고친 뒤 서체 서브셋을 다시 만드는 스크립트
tools/verify.py       메인 페이지 검수 (Playwright)
tools/verify-pages.py 서브 페이지 4종 검수 (콘솔 오류·이미지·가로 스크롤·링크)
deploy/CNAME.example  고유 도메인 연결 시 사용할 CNAME 예시
```

## 서브 페이지를 고칠 때

서브 페이지 4종은 헤더·푸터·모바일 독이 똑같아서 `tools/build-pages.py` 안에 본문을 두고
생성합니다. 문구를 고치려면 이 스크립트를 고친 뒤 아래를 실행하세요.

```bash
python3 tools/build-pages.py     # classrooms·franchise·certificate·drawing.html 다시 생성
python3 tools/build-fonts.py     # 새로 쓴 글자를 서체 서브셋에 포함
```

생성된 HTML 을 직접 고쳐도 화면은 같지만, 다음에 스크립트를 실행하면 덮어써집니다.
서브 페이지의 색·간격·카드 모양은 `assets/css/pages.css` 에 있습니다.

## 문의 폼 — 메일 연동 켜는 방법

지금은 **API 키가 비어 있어 메일 앱(mailto)으로 내용을 넘기는 방식**으로 동작합니다.
그래서 폼을 채우고 `문의 보내기`를 누르면 메일 앱에 제목·본문이 채워지고, 화면에는
전화(1666-8703)·톡톡 바로 연결 안내가 함께 표시됩니다.

실제 서버 전송(무료)으로 바꾸려면:

1. <https://web3forms.com> 에서 `ilikemisul@naver.com` 으로 무료 Access Key를 발급받습니다.
2. `assets/js/main.js` 위쪽의 `var FORM_ACCESS_KEY = "";` 에 키를 붙여 넣습니다.
3. 저장 후 다시 올리면 끝입니다. (전송 성공 시 "문의가 접수되었습니다" 안내로 바뀝니다.)

> Formspree로 바꾸고 싶다면 `FORM_ENDPOINT` 주소와 전송 본문 형식만 그 서비스 규격에 맞춰 주세요.

## 배포

### 1) GitHub Pages
```bash
cd work/ilike-homepage
git init && git add . && git commit -m "새 홈페이지 시안"
git branch -M main
git remote add origin https://github.com/ilikemisul/ilikemisul.github.io.git
git push -u origin main
```
저장소 Settings → Pages → Source `Deploy from a branch` / `main` / `/ (root)` 로 지정하면
`https://ilikemisul.github.io/` 에 바로 뜹니다.

### 2) 고유 도메인 (ilikemisul.co.kr)
- `CNAME` 파일이 이미 들어 있습니다(내용 `ilikemisul.co.kr`). `deploy/CNAME.example` 은 예시 사본입니다.
- 도메인 관리처에서 DNS에 `A` 레코드 4개(`185.199.108.153`, `185.199.109.153`,
  `185.199.110.153`, `185.199.111.153`) 또는 `www`용 `CNAME → ilikemisul.github.io`
- 저장소 Settings → Pages → Custom domain 에 `ilikemisul.co.kr` 입력 → `Enforce HTTPS` 체크
- `index.html` 의 `<link rel="canonical">` 와 `og:url`, JSON-LD `url` 을 새 주소로 바꿔 주세요.

## 문구를 고칠 때

- 글자를 추가하면 서체 서브셋에 그 글자가 없어 시스템 서체로 보일 수 있습니다.
  이때 `python3 tools/build-fonts.py` 를 한 번 실행하면 새 글자까지 포함해 다시 만들어집니다.
- 사진을 바꿀 때는 `assets/img/` 에 같은 이름으로 넣으면 됩니다(교실 카드는 1:1 비율 크롭).
- 공개하면 안 되는 값: **가맹비·교육비·로열티 금액, 그림책 드로잉 구독료, 전자책 쪽수·도안 개수**.
  「화분 받침대」와 「자체 교재 수록」 표현도 쓰지 않습니다(자격증반 페이지).
  모래 미디어 교구는 **가맹점 전용**이라는 문구와 「국가공인 아님」 표기를 빼지 마세요.
