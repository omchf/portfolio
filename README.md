# 이가연 포트폴리오

Editor · Colorist 포트폴리오 웹사이트입니다.

## 구조

```
index.html            메인 페이지
css/common.css        작품 상세 모달 스타일
js/common.js          영상 임베드, 필터, 상세 모달 (이메일 주소도 여기)
js/data.js            자동 생성 파일 — 직접 수정하지 않기
data/works.json       작품 정보 원본 (제목, 역할, 로그라인, 영상 링크 등)
assets/stills/<slug>/ 작품별 스틸 이미지 (01.jpg가 대표 이미지)
scripts/build_data.py works.json + 스틸 → js/data.js
```

## 작품 정보 수정

```bash
python3 scripts/build_data.py
```

`data/works.json`을 고치거나 스틸을 추가한 뒤 위 명령을 실행하면 `js/data.js`가 다시 만들어집니다.

스틸은 가로 1800px 정도의 jpg로 줄여서 넣어주세요 (macOS):

```bash
sips -Z 1800 -s format jpeg -s formatOptions 78 원본.png --out assets/stills/<slug>/08.jpg
```

## 로컬에서 보기

```bash
python3 -m http.server 8765
```

브라우저에서 http://localhost:8765 를 엽니다. 파일을 더블클릭해 열면 YouTube 임베드가 재생되지 않을 수 있습니다.
