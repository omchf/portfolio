// 모든 시안이 함께 쓰는 도우미: 영상 임베드, 필터 분류, 작품 상세 모달
(function () {
  const PF = (window.PF = {});
  const W = window.WORKS || [];
  PF.works = W;
  PF.name = '이가연';
  PF.title = 'Editor · Colorist';
  PF.email = 'dlrkdus229@naver.com';

  PF.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 역할 분류 (필터용)
  PF.roleTags = (w) => {
    const r = w.role || '';
    const t = [];
    if (/편집/.test(r)) t.push('편집');
    if (/D\.I/i.test(r)) t.push('D.I');
    if (/조연출|FD|스크립터/.test(r)) t.push('연출부');
    return t;
  };
  // 형식 분류 (필터용)
  PF.formatGroup = (w) => {
    const f = w.format || '';
    if (/드라마|영화/.test(f)) return '드라마·영화';
    if (/광고|홍보/.test(f)) return '광고·홍보';
    return 'MV·댄스필름';
  };
  PF.filters = ['전체', '편집', 'D.I', '연출부'];
  PF.matches = (w, f) => f === '전체' || PF.roleTags(w).includes(f) || PF.formatGroup(w) === f;

  PF.cover = (w) => w.images[0] || null;

  // 링크 → 임베드 정보
  PF.media = (url) => {
    let m;
    if ((m = url.match(/youtu\.be\/([\w-]{11})/) || url.match(/[?&]v=([\w-]{11})/)))
      return { kind: 'youtube', label: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${m[1]}`, ratio: '16/9' };
    if ((m = url.match(/instagram\.com\/reel\/([\w-]+)/)))
      return { kind: 'instagram', label: 'Instagram', src: `https://www.instagram.com/reel/${m[1]}/embed`, ratio: '9/16' };
    if ((m = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/)))
      return { kind: 'drive', label: 'Google Drive', src: `https://drive.google.com/file/d/${m[1]}/preview`, ratio: '16/9' };
    if (/drive\.google\.com\/drive\/folders/.test(url)) return { kind: 'link', label: 'Google Drive 폴더' };
    if (/naver\.me/.test(url)) return { kind: 'link', label: 'NAVER' };
    return { kind: 'link', label: '영상 보기' };
  };

  // ---------- 상세 모달 ----------
  let modal;
  function ensureModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'pf-modal';
    modal.innerHTML = '<div class="pf-backdrop" data-close></div><article class="pf-sheet" role="dialog" aria-modal="true"><button class="pf-close" data-close aria-label="닫기">✕</button><div class="pf-body"></div></article>';
    modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) PF.close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') PF.close(); });
    document.body.appendChild(modal);
    return modal;
  }

  PF.open = (slug) => {
    const w = W.find((x) => x.slug === slug);
    if (!w) return;
    const el = ensureModal();
    const e = PF.esc;
    const rows = [
      ['형식', w.format], ['장르', w.genre], ['담당 역할', w.role], ['프로덕션', w.production],
      ['러닝타임', w.runtime], ...(w.extras || []).map((x) => [x.label, x.value]),
    ].filter((r) => r && r[1]);
    const medias = w.links.map(PF.media);
    const embeds = medias.filter((m) => m.kind !== 'link');
    const vertical = embeds.length && embeds.every((m) => m.kind === 'instagram');
    el.querySelector('.pf-body').innerHTML = `
      <header class="pf-head">
        <p class="pf-kicker">${e(w.production)} · ${e(w.format)}</p>
        <h2 class="pf-title">${e(w.title)}</h2>
        <p class="pf-role">${e(w.role)}</p>
      </header>
      ${embeds.length ? `<div class="pf-videos ${vertical ? 'is-vertical' : ''}">${embeds
        .map((m) => `<div class="pf-video ${m.kind === 'instagram' ? 'is-ig' : ''}" style="${m.kind === 'instagram' ? '' : `aspect-ratio:${m.ratio}`}"><iframe src="${m.src}" ${m.kind === 'instagram' ? 'scrolling="no"' : ''} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${e(w.title)}"></iframe></div>`)
        .join('')}</div>` : (w.images[0] ? `<img class="pf-hero" src="${w.images[0]}" alt="">` : '')}
      <div class="pf-cols">
        <div>${w.logline ? `<h3>로그라인</h3><p class="pf-logline">${e(w.logline)}</p>` : ''}
          <div class="pf-links">${w.links.map((u, i) => `<a href="${e(u)}" target="_blank" rel="noopener">${e(medias[i].label)} ↗</a>`).join('')}</div>
        </div>
        <dl class="pf-credits">${rows.map(([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>
      </div>
      ${w.images.length ? `<div class="pf-stills">${w.images.map((s) => `<img src="${s}" loading="lazy" alt="">`).join('')}</div>` : ''}
    `;
    el.classList.add('is-open');
    el.querySelector('.pf-sheet').scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
  };
  PF.close = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.querySelector('.pf-body').innerHTML = '';
    document.documentElement.style.overflow = '';
  };
  // Instagram 임베드는 실제 콘텐츠 높이를 postMessage(MEASURE)로 알려줌 → iframe 높이를 그대로 맞춤
  window.addEventListener('message', (ev) => {
    if (!/^https:\/\/(www\.)?instagram\.com$/.test(ev.origin)) return;
    let d; try { d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch (err) { return; }
    if (!d || d.type !== 'MEASURE' || !d.details || !d.details.height) return;
    document.querySelectorAll('.pf-video.is-ig iframe').forEach((f) => {
      if (f.contentWindow === ev.source) { f.style.height = Math.ceil(d.details.height) + 'px'; f.parentNode.classList.add('is-sized'); }
    });
  });

  // data-open="slug" 클릭 시 상세 열기
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open]');
    if (t) { e.preventDefault(); PF.open(t.dataset.open); }
  });
})();
