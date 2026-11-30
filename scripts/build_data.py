"""data/works.json + assets/stills/<slug>/ 이미지 → js/data.js 생성

사용법 (저장소 폴더에서):
    python3 scripts/build_data.py

- 작품 정보 수정: data/works.json 을 고친 뒤 실행 (사이트 표시 순서도 works.json 순서를 따름)
- 스틸 추가: assets/stills/<slug>/ 에 jpg를 넣고 실행 (파일 이름 순으로 정렬, 첫 장이 대표 이미지)
"""
import hashlib
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTS = ('.jpg', '.jpeg', '.png', '.webp')

works = json.load(open(os.path.join(ROOT, 'data/works.json'), encoding='utf-8'))
for w in works:
    folder = os.path.join(ROOT, 'assets/stills', w['slug'])
    files = sorted(f for f in os.listdir(folder) if f.lower().endswith(EXTS)) if os.path.isdir(folder) else []
    # ?v=파일내용 해시: 사진을 바꾸거나 이름을 맞바꿔도 브라우저가 옛 사진을 보여주지 않게
    w['images'] = [f"assets/stills/{w['slug']}/{f}?v={hashlib.md5(open(os.path.join(folder, f), 'rb').read()).hexdigest()[:8]}" for f in files]

# 표시 순서 = data/works.json에 적힌 순서 (순서를 바꾸려면 works.json에서 항목 위치를 옮긴다)
with open(os.path.join(ROOT, 'js/data.js'), 'w', encoding='utf-8') as f:
    f.write('// scripts/build_data.py가 자동 생성합니다. 직접 고치지 말고 data/works.json을 수정하세요.\n')
    f.write('window.WORKS = ' + json.dumps(works, ensure_ascii=False, indent=2) + ';\n')

for w in works:
    print(f"{w['production']}  {w['title']:<14} 스틸 {len(w['images'])}장")
