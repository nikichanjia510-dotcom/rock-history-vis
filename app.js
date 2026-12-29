/* ==========================================================================
   THE ROCK ESSAY (1955–1999) — Authentic The Pudding Scrollytelling Engine
   391 Real Album Covers as GPU-Choreographed Living Data Particles
   + 8 Narrative Scrollytelling Scenes + Subculture Spread + Race & Chord Labs
   + 391-Cover Vinyl Sandbox + Hi-Fi Turntable Deck + Web Audio Guitar Synth
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.ROCK_DATA;
  if (!DATA || !DATA.albums) return;

  const SUB_ORDER = ['roots', 'classic', 'hard', 'punk', 'alt'];
  const PALETTE = {
    roots:   '#D96B27',
    classic: '#D4960A',
    hard:    '#E03131',
    punk:    '#0D9488',
    alt:     '#4F46E5'
  };
  const SHORT_SUB = {
    roots:   '早期/蓝调',
    classic: '经典/迷幻/民谣',
    hard:    '硬摇滚/金属',
    punk:    '朋克/后朋克',
    alt:     '另类/英伦'
  };
  const FULL_SUB = {
    roots:   '早期摇滚与蓝调摇滚',
    classic: '经典、迷幻与民谣摇滚',
    hard:    '硬摇滚与重金属',
    punk:    '朋克、后朋克与新浪潮',
    alt:     '另类、垃圾与英伦摇滚'
  };

  const SCENES = [
    { id: 'spiral',   num: '01', title: '391 张摇滚专辑' },
    { id: 'timeline', num: '02', title: '按发行年份分布（1955–1999）' },
    { id: 'genres',   num: '03', title: '五大流派年代更替' },
    { id: 'cities',   num: '04', title: '主要发源城市分布' },
    { id: 'cult',     num: '05', title: '37 张低销量高评价专辑' },
    { id: 'monolith', num: '06', title: '62 张长销专辑' },
    { id: 'gender',   num: '07', title: '2003–2020 榜单重评与性别变化' },
    { id: 'age',      num: '08', title: '创作者发行专辑时的平均年龄' }
  ];

  const state = {
    ampOn: false,
    activeScene: 'spiral',
    activeEra: 'grunge_alt',
    raceMode: 'artists',
    raceYear: 1999,
    racePlaying: false,
    chordMode: 'region',
    cratePreset: 'all',
    crateSub: 'all',
    crateQuery: '',
    crateSort: 'bestRank',
    crateLimit: 24
  };

  let raceTimer = null;
  const subColor = id => PALETTE[id] || '#666';

  // ==================== OPTIONAL WEB AUDIO GUITAR CHORD SYNTH ====================
  const RockAmp = (() => {
    let ctx = null;
    const chords = {
      roots:   [110.0, 164.8, 220.0, 277.2],
      classic: [146.8, 220.0, 293.7, 370.0],
      hard:    [82.4,  123.5, 164.8, 246.9],
      punk:    [98.0,  146.8, 196.0, 293.7],
      alt:     [130.8, 196.0, 246.9, 329.6]
    };
    function distCurve(amount) {
      const n = 22050, c = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        c[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
      }
      return c;
    }
    return {
      strum(sub = 'classic') {
        if (!state.ampOn) return;
        try {
          if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
          if (ctx.state === 'suspended') ctx.resume();
          const now = ctx.currentTime;
          const freqs = chords[sub] || chords.classic;
          const master = ctx.createGain();
          master.gain.setValueAtTime(0.0001, now);
          master.gain.exponentialRampToValueAtTime(0.10, now + 0.02);
          master.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
          const ws = ctx.createWaveShaper();
          ws.curve = distCurve(sub === 'hard' || sub === 'punk' ? 32 : 12);
          const filt = ctx.createBiquadFilter();
          filt.type = 'lowpass'; filt.frequency.value = 1850;
          ws.connect(filt); filt.connect(master); master.connect(ctx.destination);
          freqs.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.014);
            osc.connect(ws);
            osc.start(now + idx * 0.014);
            osc.stop(now + 0.95);
          });
        } catch (_) {}
      }
    };
  })();

  // ==================== TOOLTIP & TURNTABLE DRAWER ====================
  const tooltip = document.getElementById('rockTooltip');
  const sheet = document.getElementById('linerSheet');
  const sheetBody = document.getElementById('sheetBody');

  function showTip(event, html) {
    tooltip.innerHTML = html;
    tooltip.style.opacity = '1';
    const pad = 16;
    const r = tooltip.getBoundingClientRect();
    let x = event.clientX + pad, y = event.clientY + pad;
    if (x + r.width > window.innerWidth - 10) x = event.clientX - r.width - pad;
    if (y + r.height > window.innerHeight - 10) y = event.clientY - r.height - pad;
    tooltip.style.left = `${Math.max(8, x)}px`;
    tooltip.style.top = `${Math.max(8, y)}px`;
  }
  function hideTip() { tooltip.style.opacity = '0'; }

  function albumTooltipHtml(a, extraLine = '') {
    const img = a.coverUrl ? `<img class="rt-cover" src="${a.coverUrl}" alt="" />` : '';
    const bb = a.peakBillboard && a.peakBillboard <= 200 ? `Billboard #${a.peakBillboard}` : '未入 Billboard 200';
    return `
      <div class="rt-flex">
        ${img}
        <div>
          <div class="rt-title">${a.album}</div>
          <div>${a.artist}（${a.year} · ${SHORT_SUB[a.subgenre]}）</div>
          <div style="color:#5B574F;font-size:0.74rem;margin-top:2px;">最高 #${a.bestRank} · ${bb}${a.city ? ' · ' + a.city : ''}</div>
          ${extraLine ? `<div style="margin-top:2px;font-weight:600;">${extraLine}</div>` : ''}
          <div class="rt-mono" style="margin-top:3px;">点击放上 Hi-Fi 唱机 ▸</div>
        </div>
      </div>
    `;
  }

  function buildRankSparklineSvg(a) {
    const pts = [
      { yr: '2003', r: a.rank2003, x: 48 },
      { yr: '2012', r: a.rank2012, x: 210 },
      { yr: '2020', r: a.rank2020, x: 372 }
    ];
    const yOf = r => r ? (18 + (r / 500) * 62) : 88;
    const valid = pts.filter(p => p.r !== null);
    const pathD = valid.length >= 2 ? valid.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${yOf(p.r)}`).join(' ') : '';
    const color = subColor(a.subgenre);
    return `
      <svg viewBox="0 0 420 108" style="width:100%;height:108px;display:block;">
        <line x1="20" y1="18" x2="400" y2="18" stroke="rgba(243,239,230,0.08)" stroke-dasharray="2,3"/>
        <line x1="20" y1="49" x2="400" y2="49" stroke="rgba(243,239,230,0.08)" stroke-dasharray="2,3"/>
        <line x1="20" y1="80" x2="400" y2="80" stroke="rgba(243,239,230,0.08)" stroke-dasharray="2,3"/>
        <text x="16" y="21" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="9" fill="#8A8479">#1</text>
        <text x="16" y="83" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="9" fill="#8A8479">#500</text>
        ${pathD ? `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>` : ''}
        ${pts.map(p => {
          const cy = yOf(p.r);
          return `
            <circle cx="${p.x}" cy="${cy}" r="${p.r ? 5.2 : 3.5}" fill="${p.r ? color : '#111115'}" stroke="${p.r ? '#F5F3EE' : '#656058'}" stroke-width="1.8"/>
            <text x="${p.x}" y="${p.r ? cy - 11 : cy - 8}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11.5" font-weight="700" fill="${p.r ? '#F5F3EE' : '#8A8479'}">${p.r ? '#' + p.r : '未上榜'}</text>
            <text x="${p.x}" y="102" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="9.5" fill="#8A8479">${p.yr} 版</text>
          `;
        }).join('')}
      </svg>
    `;
  }

  function openLinerSheet(a) {
    hideTip();
    RockAmp.strum(a.subgenre);
    const delta = (a.rank2003 && a.rank2020) ? (a.rank2003 - a.rank2020) : null;
    let deltaBadge = '2020 暂别榜单';
    if (delta !== null) deltaBadge = delta > 0 ? `2020 上升 +${delta} 位` : (delta < 0 ? `2020 回落 ${delta} 位` : '排名持平');
    else if (!a.rank2003 && a.rank2020) deltaBadge = '2020 平反新晋';

    const genderZh = { Male: '男性', Female: '女性', 'Male/Female': '男女混合' }[a.gender] || a.gender;
    const formZh = a.memberCount === 1 ? '独唱' : (a.memberCount ? `${a.memberCount}人乐队` : '乐队');
    const color = subColor(a.subgenre);

    const tags = [
      a.isUndergroundCult ? '<span class="deck-tag red">地下圣经 · 低商业高神格</span>' : '',
      a.isMainstreamMonolith ? '<span class="deck-tag">全民文化图腾</span>' : '',
      a.isFemaleLed ? '<span class="deck-tag">女性 / 混合力量</span>' : '',
      `<span class="deck-tag">${deltaBadge}</span>`
    ].filter(Boolean).join('');

    const spotPct = a.spotifyPopularity ? Math.min(100, a.spotifyPopularity) : 0;
    const bbWeeksPct = a.weeksOnBillboard ? Math.min(100, Math.round(Math.log1p(a.weeksOnBillboard) / Math.log1p(741) * 100)) : 0;
    const radioPct = a.radioPlays ? Math.min(100, Math.round(a.radioPlays / 1556 * 100)) : 0;

    sheetBody.innerHTML = `
      <div class="deck-stage" style="--disc-label:${color}">
        <div class="deck-jacket"><img src="${a.coverUrl}" alt="${a.album}" /></div>
        <div class="deck-platter-wrap">
          <div class="deck-platter-rim"><div class="deck-lp-spin"></div></div>
          <div class="deck-tonearm" aria-hidden="true">
            <div class="tonearm-pivot"></div><div class="tonearm-rod"></div><div class="tonearm-head"></div>
          </div>
        </div>
      </div>

      <div class="deck-body">
        <div class="deck-kicker" style="color:${color}">
          ${FULL_SUB[a.subgenre]} · ${a.year} · ${a.city || ''}${a.country ? '（' + a.country + '）' : ''}
        </div>
        <h3 class="deck-title" id="sheetTitle">${a.album}</h3>
        <div class="deck-artist">${a.artist}</div>
        <div class="deck-tags">${tags}</div>

        <div class="deck-spark-box">
          <div style="font-family:var(--font-mono);font-size:0.68rem;color:#E2B55A;margin-bottom:6px;letter-spacing:0.06em;">《滚石》500 强 · 2003 → 2012 → 2020 排名轨迹</div>
          ${buildRankSparklineSvg(a)}
        </div>

        <div class="vu-grid">
          <div>
            <div class="vu-row-head"><span>当代 Spotify 流媒体热度</span><strong>${a.spotifyPopularity ?? '—'} / 100</strong></div>
            <div class="vu-track"><div class="vu-fill" style="width:${spotPct}%;background:${color}"></div></div>
          </div>
          <div>
            <div class="vu-row-head"><span>Billboard 200 商业续航</span><strong>${a.peakBillboard && a.peakBillboard <= 200 ? '最高 #' + a.peakBillboard + ' · ' + (a.weeksOnBillboard || 0) + ' 周' : '未进前 200 榜'}</strong></div>
            <div class="vu-track"><div class="vu-fill" style="width:${bbWeeksPct}%;background:#E2B55A"></div></div>
          </div>
          <div>
            <div class="vu-row-head"><span>经典摇滚电台播控声量（艺人总计）</span><strong>${a.radioPlays ? a.radioPlays + ' 次' : '未收录'}</strong></div>
            <div class="vu-track"><div class="vu-fill" style="width:${radioPct}%;background:#0D9488"></div></div>
          </div>
        </div>

        <div class="vu-meta-strip">
          <div class="vu-meta-cell"><span>创作平均年龄</span><strong>${a.aveAge ? a.aveAge.toFixed(1) + ' 岁' : '—'}</strong></div>
          <div class="vu-meta-cell"><span>编制与性别</span><strong style="font-family:var(--font-sans);font-size:0.8rem">${formZh} · ${genderZh}</strong></div>
          <div class="vu-meta-cell"><span>发源重镇</span><strong style="font-family:var(--font-sans);font-size:0.8rem">${a.city || '—'}</strong></div>
        </div>

        ${a.radioTopSong ? `<p style="margin-top:16px;font-size:0.8rem;color:#B8B2A6;"><strong>电台头号代表曲：</strong>《${a.radioTopSong}》</p>` : ''}
        ${a.spotifyWebUrl ? `<p style="margin-top:12px;"><a href="${a.spotifyWebUrl}" target="_blank" rel="noopener" style="font-family:var(--font-mono);font-size:0.74rem;color:#E2B55A;font-weight:700;">↗ 在 SPOTIFY 试听原专辑</a></p>` : ''}
      </div>
    `;
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
  }

  function closeLinerSheet() { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); }
  document.getElementById('sheetClose').addEventListener('click', closeLinerSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeLinerSheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLinerSheet(); });

  // ==================== INTRO BACKGROUND COLLAGE + DYNAMIC PROSE COUNTS ====================
  function initIntroCollage() {
    const el = document.getElementById('introCollage');
    const picks = [...DATA.albums].sort((a, b) => a.bestRank - b.bestRank).slice(0, 60);
    el.innerHTML = picks.map(a => `<img src="${a.coverUrl}" alt="" loading="eager" />`).join('');

    // Sync exact subgenre counts into Beat 3 inline <mark> pills
    const subCnt = {};
    SUB_ORDER.forEach(s => { subCnt[s] = DATA.albums.filter(a => a.subgenre === s).length; });
    const mapMark = {
      '.mk-roots':   `早期/蓝调 (${subCnt.roots}张)`,
      '.mk-classic': `经典/迷幻/民谣 (${subCnt.classic}张)`,
      '.mk-hard':    `硬摇滚/金属 (${subCnt.hard}张)`,
      '.mk-punk':    `朋克/后朋克 (${subCnt.punk}张)`,
      '.mk-alt':     `另类/英伦 (${subCnt.alt}张)`
    };
    Object.entries(mapMark).forEach(([sel, txt]) => {
      const node = document.querySelector(sel);
      if (node) node.textContent = txt;
    });
  }

  // ==================== ACT I: 391-COVER GPU SCROLLYTELLING CHOREOGRAPHY ====================
  const stickyEl = document.getElementById('scrollySticky');
  const stageTilesEl = document.getElementById('stageTiles');
  const stageSvg = d3.select('#stageSvg');
  const stageSvgFg = d3.select('#stageSvgFg');
  const hudStepBadge = document.getElementById('hudStepBadge');
  const hudSceneTitle = document.getElementById('hudSceneTitle');
  const hudDots = document.getElementById('hudDots');

  // Stable canonical order (ranked by bestRank) for all 391 living album particles
  const ALBUMS = [...DATA.albums].sort((a, b) => a.bestRank - b.bestRank);
  const tileNodes = [];

  function initStageTiles() {
    const frag = document.createDocumentFragment();
    ALBUMS.forEach((a, idx) => {
      const div = document.createElement('div');
      div.className = 'u-tile';
      div.dataset.idx = String(idx);
      div.style.transitionDelay = `${(idx % 16) * 10}ms`;
      div.innerHTML = `<img src="${a.coverUrl}" alt="${a.album}" loading="lazy" />`;
      div.addEventListener('mousemove', e => {
        let extra = '';
        if (state.activeScene === 'cult' && a.isUndergroundCult) extra = `地下圣经 · Billboard ${a.peakBillboard <= 200 ? '#' + a.peakBillboard : '未上榜'} → 历史 #${a.bestRank}`;
        else if (state.activeScene === 'monolith' && a.weeksOnBillboard) extra = `Billboard 累计在榜：${a.weeksOnBillboard} 周`;
        else if (state.activeScene === 'gender') {
          const d = (a.rank2003 && a.rank2020) ? (a.rank2003 - a.rank2020) : null;
          extra = d !== null ? `2003→2020 排名变化：${d >= 0 ? '+' + d : d} 位` : (a.rank2020 ? `2020 平反新晋 #${a.rank2020}` : `2020 暂别榜单`);
        } else if (state.activeScene === 'age' && a.aveAge) extra = `创作平均年龄：${a.aveAge.toFixed(1)} 岁`;
        showTip(e, albumTooltipHtml(a, extra));
      });
      div.addEventListener('mouseleave', hideTip);
      div.addEventListener('click', () => openLinerSheet(a));
      frag.appendChild(div);
      tileNodes.push(div);
    });
    stageTilesEl.appendChild(frag);

    // Build clickable HUD scene dots
    hudDots.innerHTML = SCENES.map((s, i) => `
      <button class="hud-dot ${i === 0 ? 'active' : ''}" data-scene="${s.id}" title="${s.num} · ${s.title}" aria-label="${s.title}"></button>
    `).join('');
    hudDots.querySelectorAll('.hud-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const sc = dot.dataset.scene;
        applyScene(sc);
        const target = document.querySelector(`.story-step[data-scene="${sc}"]`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function getSafeBox() {
    const W = stickyEl.clientWidth || window.innerWidth;
    const H = stickyEl.clientHeight || (window.innerHeight - 54);
    const desktop = W >= 1060;
    // Keep left rail + right canvas framed cleanly inside 1480px max width on 2K/4K monitors
    const frameW = Math.min(W, 1480);
    const frameLeft = (W - frameW) / 2;
    const left = desktop ? (frameLeft + 436) : 24;
    const right = desktop ? (frameLeft + frameW - 28) : (W - 24);

    // Vertically center an ideal height box (max 780px) so ultra-tall displays never distort proportions
    const availH = Math.max(360, H - 100);
    const SH = Math.min(availH, 760);
    const top = 62 + (availH - SH) / 2;
    const bottom = top + SH;

    return { W, H, left, right, top, bottom, SW: Math.max(300, right - left), SH, CX: (left + right) / 2, CY: (top + bottom) / 2 };
  }

  function addCalloutPill(svg, x, y, text, opts = {}) {
    const align = opts.align || 'middle';
    const color = opts.color || '#141414';
    const bg = opts.bg || 'rgba(248,246,241,0.96)';
    const border = opts.border || color;
    const fontSize = opts.fontSize || 11.5;
    const g = svg.append('g');
    const txt = g.append('text').attr('x', x).attr('y', y).attr('text-anchor', align)
      .attr('font-family', opts.mono ? 'IBM Plex Mono, monospace' : 'Noto Sans SC, sans-serif')
      .attr('font-size', fontSize).attr('font-weight', 800).attr('fill', color).text(text);
    const bb = txt.node().getBBox();
    g.insert('rect', 'text')
      .attr('x', bb.x - 10).attr('y', bb.y - 4)
      .attr('width', bb.width + 20).attr('height', bb.height + 8)
      .attr('rx', 4).attr('fill', bg).attr('stroke', border).attr('stroke-width', 1.25);
    return txt;
  }

  function addCurvedArrow(svg, x1, y1, cx, cy, x2, y2, color = '#141414') {
    svg.append('path')
      .attr('d', `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 1.9)
      .attr('stroke-linecap', 'round')
      .attr('marker-end', 'url(#puddingArrowFg)');
  }

  function applyScene(sceneId) {
    state.activeScene = sceneId;
    const scIdx = SCENES.findIndex(s => s.id === sceneId);
    const scMeta = SCENES[scIdx] || SCENES[0];
    hudStepBadge.textContent = `SCENE ${scMeta.num} / 08`;
    hudSceneTitle.textContent = scMeta.title;

    hudDots.querySelectorAll('.hud-dot').forEach(d => d.classList.toggle('active', d.dataset.scene === sceneId));
    document.querySelectorAll('.story-step').forEach(el => el.classList.toggle('is-active', el.dataset.scene === sceneId));

    const box = getSafeBox();
    stageSvg.attr('viewBox', `0 0 ${box.W} ${box.H}`).selectAll('*').remove();
    stageSvgFg.attr('viewBox', `0 0 ${box.W} ${box.H}`).selectAll('*').remove();

    // Shared crisp arrow marker on foreground SVG
    const defsFg = stageSvgFg.append('defs');
    defsFg.append('marker')
      .attr('id', 'puddingArrowFg').attr('viewBox', '0 0 10 10')
      .attr('refX', 8).attr('refY', 5).attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto-start-reverse')
      .append('path').attr('d', 'M 0 1 L 10 5 L 0 9 z').attr('fill', '#E11D48');

    // Compute { x, y, s, o, z, cls } for all 391 albums
    const pos = new Array(ALBUMS.length);

    if (sceneId === 'spiral') {
      const maxR = Math.min(box.SW, box.SH) * 0.45;
      const minR = 54;
      const tileScale = Math.min(0.42, Math.max(0.28, (maxR * 2) / 1450));

      // Subtle concentric vinyl groove circles in SVG
      [minR - 8, minR + (maxR - minR) * 0.35, minR + (maxR - minR) * 0.7, maxR + 18].forEach((r, idx) => {
        stageSvg.append('circle').attr('cx', box.CX).attr('cy', box.CY).attr('r', r)
          .attr('fill', idx === 0 ? '#141414' : 'none')
          .attr('stroke', idx === 3 ? 'rgba(20,20,20,0.22)' : 'rgba(20,20,20,0.08)')
          .attr('stroke-dasharray', idx === 3 ? '4,4' : 'none');
      });
      stageSvg.append('text').attr('x', box.CX).attr('y', box.CY - 4).attr('text-anchor', 'middle')
        .attr('font-family', 'Playfair Display, serif').attr('font-size', 22).attr('font-weight', 900).attr('fill', '#FACC15').text('391');
      stageSvg.append('text').attr('x', box.CX).attr('y', box.CY + 14).attr('text-anchor', 'middle')
        .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', 9.5).attr('font-weight', 700).attr('fill', '#FFFFFF').text('ROCK LPs');

      ALBUMS.forEach((a, i) => {
        const t = i / ALBUMS.length;
        const r = minR + Math.sqrt(t) * (maxR - minR);
        const ang = i * 2.3999632; // Golden angle phyllotaxis
        pos[i] = {
          x: box.CX + Math.cos(ang) * r,
          y: box.CY + Math.sin(ang) * r,
          s: tileScale,
          o: 1,
          z: 391 - i,
          cls: ''
        };
      });
    }

    else if (sceneId === 'timeline') {
      const years = 45; // 1955..1999
      const colW = box.SW / years;
      const tilePx = Math.min(colW - 2.5, (box.SH - 92) / 26);
      const scale = tilePx / 64;
      const baseY = box.bottom - 30;

      // Golden era 1965-1984 subtle highlight band
      const x65 = box.left + (1965 - 1955) * colW;
      const x84 = box.left + (1985 - 1955) * colW;
      stageSvg.append('rect').attr('x', x65).attr('y', box.top + 14).attr('width', x84 - x65).attr('height', baseY - box.top - 14)
        .attr('fill', 'rgba(212, 150, 10, 0.08)').attr('rx', 4);
      stageSvg.append('text').attr('x', (x65 + x84) / 2).attr('y', box.top + 32).attr('text-anchor', 'middle')
        .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', 11).attr('font-weight', 700).attr('fill', '#9A6B00')
        .text('1965–1984 · 摇滚占比 70.5%–85.1%');

      // Axis baseline + ticks
      stageSvg.append('line').attr('x1', box.left).attr('x2', box.right).attr('y1', baseY + 2).attr('y2', baseY + 2)
        .attr('stroke', '#141414').attr('stroke-width', 1.5);
      [1955, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1995, 1999].forEach(yr => {
        const x = box.left + (yr - 1955 + 0.5) * colW;
        stageSvg.append('text').attr('x', x).attr('y', baseY + 19).attr('text-anchor', 'middle')
          .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', yr === 1970 ? 11.5 : 10)
          .attr('font-weight', yr === 1970 ? 700 : 500).attr('fill', yr === 1970 ? '#E11D48' : '#5B574F').text(yr);
      });

      // Group albums by year and stack sorted by subgenre
      const byYr = {};
      ALBUMS.forEach((a, idx) => { (byYr[a.year] = byYr[a.year] || []).push({ a, idx }); });
      Object.entries(byYr).forEach(([yrStr, list]) => {
        const yr = Number(yrStr);
        list.sort((u, v) => SUB_ORDER.indexOf(u.a.subgenre) - SUB_ORDER.indexOf(v.a.subgenre));
        const cx = box.left + (yr - 1955 + 0.5) * colW;
        list.forEach((item, stackIdx) => {
          pos[item.idx] = {
            x: cx,
            y: baseY - (stackIdx + 0.5) * (tilePx + 2),
            s: scale,
            o: 1,
            z: 20 + stackIdx,
            cls: yr === 1970 ? 'is-gold' : ''
          };
        });
      });

      // Hand-drawn curved callout arrow to 1970 peak!
      const peakX = box.left + (1970 - 1955 + 0.5) * colW;
      const peakY = baseY - 25 * (tilePx + 2) - 8;
      const labelX = peakX + 115;
      const labelY = Math.max(box.top + 58, peakY + 14);
      addCurvedArrow(stageSvgFg, labelX - 10, labelY - 2, peakX + 46, peakY - 16, peakX + 8, peakY + 4, '#E11D48');
      addCalloutPill(stageSvgFg, labelX, labelY + 2, '1970 年峰值：25 张', { align: 'start', color: '#E11D48', fontSize: 12 });
    }

    else if (sceneId === 'genres') {
      const labelPad = 152;
      const plotL = box.left + labelPad;
      const plotW = box.SW - labelPad;
      const colW = plotW / 45;
      const laneH = (box.SH - 34) / 5;
      const tilePx = Math.min(colW - 1.5, (laneH - 22) / 6.5, 19);
      const scale = tilePx / 64;

      SUB_ORDER.forEach((sub, lIdx) => {
        const yBottom = box.top + (lIdx + 1) * laneH - 8;
        stageSvg.append('line').attr('x1', box.left).attr('x2', box.right).attr('y1', yBottom + 2).attr('y2', yBottom + 2)
          .attr('stroke', 'rgba(20,20,20,0.12)').attr('stroke-dasharray', '3,3');

        const cnt = ALBUMS.filter(a => a.subgenre === sub).length;
        stageSvg.append('rect').attr('x', box.left).attr('y', yBottom - 26).attr('width', 140).attr('height', 24).attr('rx', 4)
          .attr('fill', subColor(sub));
        stageSvg.append('text').attr('x', box.left + 8).attr('y', yBottom - 10)
          .attr('font-size', 10.5).attr('font-weight', 700).attr('fill', sub === 'classic' ? '#141414' : '#FFFFFF')
          .text(`${SHORT_SUB[sub]} · ${cnt}`);
      });

      [1955, 1965, 1975, 1985, 1995, 1999].forEach(yr => {
        const x = plotL + (yr - 1955 + 0.5) * colW;
        stageSvg.append('text').attr('x', x).attr('y', box.bottom - 6).attr('text-anchor', 'middle')
          .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', 10).attr('fill', '#5B574F').text(yr);
      });

      const stacks = {};
      ALBUMS.forEach((a, idx) => {
        const lIdx = SUB_ORDER.indexOf(a.subgenre);
        const key = `${a.subgenre}_${a.year}`;
        const sIdx = stacks[key] || 0;
        stacks[key] = sIdx + 1;
        const yBottom = box.top + (lIdx + 1) * laneH - 8;
        // Cap vertical overflow inside classic 1970 neatly with tiny horizontal jitter if > 6
        const row = Math.min(sIdx, 6);
        const extraShift = sIdx > 6 ? ((sIdx - 6) * 5) : 0;
        pos[idx] = {
          x: plotL + (a.year - 1955 + 0.5) * colW + extraShift,
          y: yBottom - (row + 0.5) * (tilePx + 1.5),
          s: scale,
          o: 1,
          z: 10 + sIdx,
          cls: ''
        };
      });
    }

    else if (sceneId === 'cities') {
      const topCities = [
        { key: 'London',        zh: '伦敦',       cols: 4 },
        { key: 'Los Angeles',   zh: '洛杉矶',     cols: 3 },
        { key: 'New York',      zh: '纽约',       cols: 3 },
        { key: 'San Francisco', zh: '旧金山',     cols: 2 },
        { key: 'Liverpool',     zh: '利物浦',     cols: 2 },
        { key: 'Minneapolis',   zh: '明尼阿波利斯', cols: 2 },
        { key: 'Toronto',       zh: '多伦多',     cols: 2 },
        { key: 'Manchester',    zh: '曼彻斯特',   cols: 2 },
        { key: 'Seattle',       zh: '西雅图',     cols: 2 },
        { key: '__OTHER__',     zh: '其他城市',   cols: 4 }
      ];

      const buckets = Object.fromEntries(topCities.map(c => [c.key, []]));
      ALBUMS.forEach((a, idx) => {
        const match = topCities.find(c => c.key === a.city);
        buckets[match ? match.key : '__OTHER__'].push({ a, idx });
      });

      const totalCols = topCities.reduce((s, c) => s + c.cols, 0);
      const gap = 14;
      const unitW = (box.SW - gap * (topCities.length - 1)) / totalCols;
      const tilePx = Math.min(unitW - 2, (box.SH - 96) / 27, 22);
      const scale = tilePx / 64;
      const baseY = box.bottom - 40;

      stageSvg.append('line').attr('x1', box.left).attr('x2', box.right).attr('y1', baseY + 3).attr('y2', baseY + 3)
        .attr('stroke', '#141414').attr('stroke-width', 1.5);

      let cursorX = box.left;
      let londonTop = null;

      topCities.forEach(city => {
        const list = buckets[city.key];
        const blockW = city.cols * unitW;
        const centerX = cursorX + blockW / 2;

        list.forEach((item, i) => {
          const col = i % city.cols;
          const row = Math.floor(i / city.cols);
          const tx = cursorX + (col + 0.5) * unitW;
          const ty = baseY - (row + 0.5) * (tilePx + 2);
          pos[item.idx] = {
            x: tx,
            y: ty,
            s: scale,
            o: city.key === '__OTHER__' ? 0.62 : 1,
            z: 20 + row,
            cls: city.key === 'London' ? 'is-gold' : ''
          };
          if (city.key === 'London' && i === list.length - 1) londonTop = { x: centerX, y: ty - 14 };
        });

        stageSvg.append('text').attr('x', centerX).attr('y', baseY + 19).attr('text-anchor', 'middle')
          .attr('font-size', city.key === 'London' ? 11.5 : 10).attr('font-weight', city.key === 'London' ? 800 : 600)
          .attr('fill', city.key === 'London' ? '#E11D48' : '#141414').text(city.zh);
        stageSvg.append('text').attr('x', centerX).attr('y', baseY + 33).attr('text-anchor', 'middle')
          .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', 10).attr('font-weight', 700)
          .attr('fill', city.key === 'London' ? '#E11D48' : '#6B675E').text(`${list.length}张`);

        cursorX += blockW + gap;
      });

      if (londonTop) {
        const lx = londonTop.x + 110;
        const ly = Math.max(box.top + 38, londonTop.y - 6);
        addCurvedArrow(stageSvgFg, lx - 10, ly - 2, londonTop.x + 48, londonTop.y - 16, londonTop.x + 14, londonTop.y + 8, '#E11D48');
        addCalloutPill(stageSvgFg, lx, ly + 2, '伦敦：95 张（24.3%）', { align: 'start', color: '#E11D48', fontSize: 12 });
      }
    }

    else if (sceneId === 'cult') {
      const cults = [];
      const others = [];
      ALBUMS.forEach((a, idx) => { (a.isUndergroundCult ? cults : others).push({ a, idx }); });

      // 37 Underground Cult Bibles zoom HUGE in a curated 7x6 center showcase!
      const cols = 7;
      const rows = Math.ceil(cults.length / cols);
      const cell = Math.min((box.SW - 160) / cols, (box.SH - 170) / rows, 84);
      const tileScale = (cell - 10) / 64;
      const gridW = cols * cell;
      const gridH = rows * cell;
      const startX = box.CX - gridW / 2 + cell / 2;
      const startY = box.CY - gridH / 2 + cell / 2 + 4;

      addCalloutPill(stageSvgFg, box.CX, startY - cell / 2 - 22, '37 张低销量高评价专辑', { color: '#E11D48', fontSize: 13 });
      addCalloutPill(stageSvgFg, box.CX, startY + gridH - cell / 2 + 26, 'Velvet Underground (#171→#23) · Ramones (#111→#47) · Loveless (未进榜→#73)', { color: '#141414', border: 'rgba(20,20,20,0.28)', fontSize: 10.5, mono: true });

      cults.forEach((item, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        pos[item.idx] = {
          x: startX + c * cell,
          y: startY + r * cell,
          s: tileScale,
          o: 1,
          z: 80 + (cults.length - i),
          cls: 'is-spotlight'
        };
      });

      // Remaining 354 covers tightly hug the spotlight grid (never stretched to monitor edges!)
      const rx = Math.min(box.SW * 0.47, gridW * 0.5 + 78);
      const ry = Math.min(box.SH * 0.47, gridH * 0.5 + 68);
      others.forEach((item, i) => {
        const ang = (i / others.length) * Math.PI * 2;
        pos[item.idx] = {
          x: box.CX + Math.cos(ang) * rx,
          y: box.CY + Math.sin(ang) * ry,
          s: 0.19,
          o: 0.10,
          z: 1,
          cls: ''
        };
      });
    }

    else if (sceneId === 'monolith') {
      const monos = [];
      const others = [];
      ALBUMS.forEach((a, idx) => { (a.isMainstreamMonolith ? monos : others).push({ a, idx }); });
      monos.sort((u, v) => (v.a.weeksOnBillboard || 0) - (u.a.weeksOnBillboard || 0));

      const top6 = monos.slice(0, 6);
      const rest = monos.slice(6);

      // Compute balanced sizes & vertically center the ENTIRE composition around box.CY!
      const cols = 10;
      const rows = Math.ceil(rest.length / cols); // 6 rows
      const cell = Math.min((box.SW - 160) / cols, (box.SH - 210) / rows, 62);
      const topTilePx = Math.min(92, cell * 1.48);
      const topScale = topTilePx / 64;
      const topGap = Math.min((box.SW - 140) / 6, Math.max(topTilePx + 24, (cols * cell) / 6));

      const gridW = cols * cell;
      const gridH = rows * cell;
      const headerGap = 38;
      const betweenGap = topTilePx * 0.5 + 46;
      const totalH = headerGap + topTilePx * 0.5 + betweenGap + gridH;
      const blockTop = box.CY - totalH / 2;

      const titleY = blockTop + 14;
      const topY = blockTop + headerGap + topTilePx * 0.5;
      const startY = topY + betweenGap + cell / 2;
      const topStartX = box.CX - (topGap * 5) / 2;
      const startX = box.CX - gridW / 2 + cell / 2;

      addCalloutPill(stageSvgFg, box.CX, titleY, '62 张长销专辑 · 上排为 Billboard 在榜周数前 6 名', { color: '#9A6B00', border: '#D4960A', fontSize: 12.5 });

      top6.forEach((item, i) => {
        const tx = topStartX + i * topGap;
        pos[item.idx] = { x: tx, y: topY, s: topScale, o: 1, z: 120 - i, cls: 'is-gold' };
        stageSvg.append('text').attr('x', tx).attr('y', topY + topTilePx * 0.5 + 16).attr('text-anchor', 'middle')
          .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', 11).attr('font-weight', 700).attr('fill', '#E11D48')
          .text(`${item.a.weeksOnBillboard || 0} 周`);
        stageSvg.append('text').attr('x', tx).attr('y', topY + topTilePx * 0.5 + 30).attr('text-anchor', 'middle')
          .attr('font-size', 9.5).attr('font-weight', 600).attr('fill', '#474540')
          .text(item.a.artist.slice(0, 14));
      });

      rest.forEach((item, i) => {
        pos[item.idx] = {
          x: startX + (i % cols) * cell,
          y: startY + Math.floor(i / cols) * cell,
          s: (cell - 8) / 64,
          o: 0.96,
          z: 50,
          cls: ''
        };
      });

      // Tightly hug the centered 62-cover composition (never a giant empty oval!)
      const contentHalfW = Math.max(gridW / 2, topGap * 2.5 + topTilePx / 2);
      const rx = Math.min(box.SW * 0.47, contentHalfW + 84);
      const ry = Math.min(box.SH * 0.47, totalH * 0.5 + 54);
      others.forEach((item, i) => {
        const ang = (i / others.length) * Math.PI * 2;
        pos[item.idx] = { x: box.CX + Math.cos(ang) * rx, y: box.CY + Math.sin(ang) * ry, s: 0.19, o: 0.10, z: 1, cls: '' };
      });
    }

    else if (sceneId === 'gender') {
      const midY = box.top + box.SH * 0.54;
      const maxUp = midY - (box.top + 54);
      const maxDn = (box.bottom - 38) - midY;

      // Upper / Lower tinted zones
      stageSvg.append('rect').attr('x', box.left).attr('y', box.top + 38).attr('width', box.SW).attr('height', midY - (box.top + 38))
        .attr('fill', 'rgba(225, 29, 72, 0.045)').attr('rx', 4);
      stageSvg.append('rect').attr('x', box.left).attr('y', midY).attr('width', box.SW).attr('height', (box.bottom - 30) - midY)
        .attr('fill', 'rgba(20, 20, 20, 0.03)').attr('rx', 4);

      // Bold Zero Line
      stageSvg.append('line').attr('x1', box.left).attr('x2', box.right).attr('y1', midY).attr('y2', midY)
        .attr('stroke', '#141414').attr('stroke-width', 1.8).attr('stroke-dasharray', '6,4');

      addCalloutPill(stageSvgFg, box.left + 12, box.top + 26, '▲ 2020 上升 / 新晋（女性均值 +42.5 · 混合 +22.9）', { align: 'start', color: '#E11D48', fontSize: 11.5 });
      addCalloutPill(stageSvgFg, box.left + 12, box.bottom - 8, '▼ 2020 下降 / 落榜（男性均值 -21.2）', { align: 'start', color: '#5B574F', border: 'rgba(20,20,20,0.25)', fontSize: 11 });
      addCalloutPill(stageSvgFg, box.right - 12, midY - 10, '2003–2020 排名持平线', { align: 'end', color: '#141414', fontSize: 10.5, mono: true });

      ALBUMS.forEach((a, idx) => {
        const xNorm = (a.year - 1955) / 44;
        const tx = box.left + 44 + xNorm * (box.SW - 88);
        let delta;
        if (a.rank2003 && a.rank2020) delta = Math.max(-230, Math.min(250, a.rank2003 - a.rank2020));
        else if (!a.rank2003 && a.rank2020) delta = 205 + ((500 - a.rank2020) / 500) * 55;
        else delta = -195 - ((a.rank2003 || 250) / 500) * 50;

        // Deterministic slight y-jitter to prevent exact overlap
        const jitter = ((idx * 17) % 15) - 7;
        const ty = delta >= 0
          ? midY - (delta / 265) * maxUp + jitter * 0.5
          : midY + (Math.abs(delta) / 250) * maxDn + jitter * 0.5;

        pos[idx] = {
          x: tx,
          y: ty,
          s: a.isFemaleLed ? 0.56 : 0.28,
          o: a.isFemaleLed ? 1 : 0.24,
          z: a.isFemaleLed ? 90 : 5,
          cls: a.isFemaleLed ? 'is-spotlight' : ''
        };
      });
    }

    else if (sceneId === 'age') {
      const minAge = 18, maxAge = 44;
      const bins = maxAge - minAge + 1;
      const colW = box.SW / bins;
      const baseY = box.bottom - 34;

      // Highlight 23-28 Golden Band!
      const x23 = box.left + (23 - minAge) * colW;
      const x29 = box.left + (29 - minAge) * colW;
      stageSvg.append('rect').attr('x', x23).attr('y', box.top + 20).attr('width', x29 - x23).attr('height', baseY - box.top - 20)
        .attr('fill', 'rgba(212, 150, 10, 0.12)').attr('rx', 6);
      stageSvg.append('text').attr('x', (x23 + x29) / 2).attr('y', box.top + 38).attr('text-anchor', 'middle')
        .attr('font-size', 11.5).attr('font-weight', 800).attr('fill', '#9A6B00').text('23–28 岁集中区间');

      // Median line at 26.3!
      const medX = box.left + (26.3 - minAge + 0.5) * colW;
      stageSvg.append('line').attr('x1', medX).attr('x2', medX).attr('y1', box.top + 48).attr('y2', baseY + 4)
        .attr('stroke', '#E11D48').attr('stroke-width', 2).attr('stroke-dasharray', '5,4');
      addCurvedArrow(stageSvgFg, medX + 104, box.top + 72, medX + 46, box.top + 56, medX + 5, box.top + 66, '#E11D48');
      addCalloutPill(stageSvgFg, medX + 112, box.top + 76, '中位数 26.3 岁（乐队 25.8 · 独唱 28.0）', { align: 'start', color: '#E11D48', fontSize: 12 });

      stageSvg.append('line').attr('x1', box.left).attr('x2', box.right).attr('y1', baseY + 2).attr('y2', baseY + 2)
        .attr('stroke', '#141414').attr('stroke-width', 1.5);

      for (let ag = minAge; ag <= maxAge; ag += 2) {
        const x = box.left + (ag - minAge + 0.5) * colW;
        stageSvg.append('text').attr('x', x).attr('y', baseY + 20).attr('text-anchor', 'middle')
          .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', 10).attr('fill', '#5B574F')
          .text(ag === maxAge ? `${ag}+` : `${ag}岁`);
      }

      const byAge = {};
      ALBUMS.forEach((a, idx) => {
        const bucket = a.aveAge ? Math.max(minAge, Math.min(maxAge, Math.round(a.aveAge))) : 26;
        (byAge[bucket] = byAge[bucket] || []).push({ a, idx });
      });

      const maxStack = Math.max(...Object.values(byAge).map(v => v.length), 36);
      // 2-wide mini-columns per integer age so peak of ~42 albums fits smoothly inside SH!
      const tilePx = Math.min((colW - 3) / 2, (box.SH - 96) / Math.ceil(maxStack / 2), 19);
      const scale = tilePx / 64;

      Object.entries(byAge).forEach(([agStr, list]) => {
        const ag = Number(agStr);
        const colLeft = box.left + (ag - minAge) * colW + (colW - tilePx * 2 - 2) / 2;
        list.forEach((item, i) => {
          const subCol = i % 2;
          const row = Math.floor(i / 2);
          pos[item.idx] = {
            x: colLeft + subCol * (tilePx + 2) + tilePx / 2,
            y: baseY - (row + 0.5) * (tilePx + 2),
            s: scale,
            o: item.a.aveAge ? 1 : 0.35,
            z: 20 + row,
            cls: (ag >= 23 && ag <= 28) ? 'is-gold' : ''
          };
        });
      });
    }

    // Apply GPU transforms to all 391 DOM cover tiles
    for (let i = 0; i < ALBUMS.length; i++) {
      const p = pos[i];
      const el = tileNodes[i];
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${p.s.toFixed(3)})`;
      el.style.opacity = String(p.o);
      el.style.zIndex = String(p.z);
      el.classList.toggle('is-spotlight', p.cls === 'is-spotlight');
      el.classList.toggle('is-gold', p.cls === 'is-gold');
    }
  }

  function initScrollyObserver() {
    const steps = Array.from(document.querySelectorAll('.story-step'));
    let ticking = false;

    function syncActiveStep() {
      ticking = false;
      const midY = window.innerHeight * 0.48;
      let bestStep = steps[0];
      let bestDist = Infinity;
      for (const s of steps) {
        const rect = s.getBoundingClientRect();
        const center = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(center - midY);
        if (dist < bestDist) {
          bestDist = dist;
          bestStep = s;
        }
      }
      const targetScene = bestStep ? bestStep.dataset.scene : 'spiral';
      if (targetScene && targetScene !== state.activeScene) {
        applyScene(targetScene);
      }
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(syncActiveStep);
      }
    }, { passive: true });

    // Initial sync on page load (handles mid-page refresh cleanly)
    syncActiveStep();
  }

  // ==================== ACT II: FIVE SUBCULTURE EARTHQUAKES ====================
  function buildVinylSleeveHtml(a) {
    let tagTxt = `${a.year}`;
    if (a.isUndergroundCult) tagTxt = `${a.year} · 地下圣经`;
    else if (a.weeksOnBillboard && a.weeksOnBillboard >= 150) tagTxt = `${a.year} · ${a.weeksOnBillboard}周`;
    return `
      <article class="vinyl-item" data-id="${a.id}" style="--disc-label:${subColor(a.subgenre)}">
        <div class="vinyl-sleeve-wrap">
          <div class="vinyl-disc"></div>
          <div class="vinyl-cover"><img src="${a.coverUrl}" alt="${a.album}" loading="lazy" /></div>
        </div>
        <div>
          <div class="vinyl-cap-top">
            <span>#${a.bestRank}</span>
            <span class="${a.isUndergroundCult ? 'vinyl-cap-tag' : ''}">${tagTxt}</span>
          </div>
          <div class="vinyl-title" title="${a.album}">${a.album}</div>
          <div class="vinyl-artist">${a.artist}</div>
        </div>
      </article>
    `;
  }

  function renderSubculture() {
    const tabsEl = document.getElementById('eraTabs');
    const stageEl = document.getElementById('eraStage');
    const list = DATA.cultural.culturalMovements;

    tabsEl.innerHTML = list.map(m => `
      <button class="era-tab-btn ${state.activeEra === m.id ? 'active' : ''}" data-id="${m.id}">
        <span class="era-tab-yr">${m.era}</span>
        <span class="era-tab-nm">${m.name}</span>
      </button>
    `).join('');

    tabsEl.querySelectorAll('.era-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeEra = btn.dataset.id;
        RockAmp.strum(btn.dataset.id === 'punk' ? 'punk' : 'classic');
        renderSubculture();
      });
    });

    const cur = list.find(m => m.id === state.activeEra) || list[0];
    const matched = cur.sampleAlbums.map(t => DATA.albums.find(a => a.album === t)).filter(Boolean);
    const [y0, y1] = cur.era.split('—').map(Number);
    const eraAlbs = DATA.albums.filter(a => a.year >= y0 && a.year <= y1);
    const fmPct = eraAlbs.length ? (eraAlbs.filter(a => a.isFemaleLed).length / eraAlbs.length * 100).toFixed(1) : '0.0';
    const cultNum = eraAlbs.filter(a => a.isUndergroundCult).length;

    stageEl.innerHTML = `
      <div class="era-top-head">
        <div>
          <span style="font-family:var(--font-mono);font-size:0.7rem;font-weight:700;color:var(--c-crimson);letter-spacing:0.08em;">CULTURAL WAVE · ${cur.era}</span>
          <h3 class="era-h3">${cur.name}</h3>
          <div class="era-en">${cur.en}</div>
        </div>
        <div class="era-metrics">
          <div class="era-m"><span>该时期殿堂经典</span><strong>${eraAlbs.length} 张</strong></div>
          <div class="era-m"><span>女性/混合占比</span><strong style="color:var(--c-crimson)">${fmPct}%</strong></div>
          <div class="era-m"><span>地下圣经代表</span><strong>${cultNum} 张</strong></div>
        </div>
      </div>

      <div class="era-vinyl-row rhythm-${cur.id}">
        ${matched.map(a => buildVinylSleeveHtml(a)).join('')}
      </div>

      <div class="era-pillars">
        <div class="pillar"><div class="pillar-tag">01 / 背景</div><p>${cur.catalyst}</p></div>
        <div class="pillar"><div class="pillar-tag">02 / 服饰</div><p>${cur.fashion}</p></div>
        <div class="pillar"><div class="pillar-tag">03 / 封面视觉</div><p>${cur.visual}</p></div>
        <div class="pillar"><div class="pillar-tag">04 / 影响</div><p>${cur.legacy}</p></div>
      </div>
    `;

    stageEl.querySelectorAll('.vinyl-item').forEach(el => {
      el.addEventListener('click', () => {
        const hit = DATA.albums.find(a => a.id === el.dataset.id);
        if (hit) openLinerSheet(hit);
      });
    });
  }

  // ==================== ACT III LAB 1: PUDDING BAR CHART RACE ====================
  const artistCoverMap = {};
  DATA.albums.forEach(a => {
    if (!artistCoverMap[a.artist] || a.bestRank < artistCoverMap[a.artist].bestRank) artistCoverMap[a.artist] = a;
  });

  function renderBarRace(year) {
    const container = document.getElementById('raceStage');
    document.getElementById('raceYrBadge').textContent = String(year);
    document.getElementById('raceSlider').value = String(year);

    const w = Math.max(container.clientWidth || 1000, 340);
    const isArtists = state.raceMode === 'artists';
    const maxBars = isArtists ? 10 : 5;
    const rowH = isArtists ? 36 : 56;
    const m = { top: 14, right: 64, bottom: 14, left: isArtists ? 196 : 138 };
    const h = m.top + m.bottom + maxBars * rowH;
    const iw = w - m.left - m.right;

    const eligible = DATA.albums.filter(a => a.year <= year);
    let ranked = [];
    if (isArtists) {
      const map = {};
      eligible.forEach(a => {
        if (!map[a.artist]) map[a.artist] = { key: a.artist, count: 0, sub: a.subgenre, bestRank: 999, albumObj: artistCoverMap[a.artist] };
        map[a.artist].count++;
        if (a.bestRank < map[a.artist].bestRank) map[a.artist].bestRank = a.bestRank;
      });
      ranked = Object.values(map).sort((a, b) => b.count - a.count || a.bestRank - b.bestRank).slice(0, maxBars);
    } else {
      ranked = SUB_ORDER.map(s => ({
        key: SHORT_SUB[s],
        sub: s,
        count: eligible.filter(a => a.subgenre === s).length,
        albumObj: eligible.filter(a => a.subgenre === s).sort((a, b) => a.bestRank - b.bestRank)[0]
      })).sort((a, b) => b.count - a.count);
    }

    container.innerHTML = '';
    const svg = d3.select(container).append('svg').attr('id', 'raceSvg').attr('viewBox', `0 0 ${w} ${h}`).style('width', '100%').style('height', `${h}px`);
    const defs = svg.append('defs');
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);

    const maxVal = Math.max(isArtists ? 11 : 180, d3.max(ranked, d => d.count) || 10);
    const x = d3.scaleLinear().domain([0, maxVal]).range([0, iw]);

    // Giant editorial year watermark
    svg.append('text')
      .attr('x', w - 18).attr('y', h - 18).attr('text-anchor', 'end')
      .attr('font-family', 'Playfair Display, serif').attr('font-size', isArtists ? 82 : 68).attr('font-weight', 900)
      .attr('fill', 'rgba(20, 20, 20, 0.08)').style('pointer-events', 'none').text(year);

    x.ticks(5).forEach(t => {
      g.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', 0).attr('y2', maxBars * rowH).attr('stroke', 'rgba(20,20,20,0.06)');
    });

    ranked.forEach((d, idx) => {
      const cy = idx * rowH + rowH / 2;
      const barH = isArtists ? 22 : 32;
      const color = subColor(d.sub);
      const rowG = g.append('g').style('cursor', d.albumObj ? 'pointer' : 'default')
        .on('click', () => { if (d.albumObj) openLinerSheet(d.albumObj); })
        .on('mousemove', e => {
          if (d.albumObj) showTip(e, albumTooltipHtml(d.albumObj, `截至 ${year} 年累计入选：${d.count} 张`));
        })
        .on('mouseleave', hideTip);

      if (isArtists && d.albumObj && d.albumObj.coverUrl) {
        const cid = `rcClip_${idx}`;
        defs.append('clipPath').attr('id', cid).append('circle').attr('cx', -m.left + 18).attr('cy', cy).attr('r', 12);
        rowG.append('circle').attr('cx', -m.left + 18).attr('cy', cy).attr('r', 13.5).attr('fill', '#141414');
        rowG.append('image').attr('href', d.albumObj.coverUrl).attr('x', -m.left + 6).attr('y', cy - 12).attr('width', 24).attr('height', 24).attr('clip-path', `url(#${cid})`).attr('preserveAspectRatio', 'xMidYMid slice');
      }

      rowG.append('text').attr('x', -12).attr('y', cy + 4).attr('text-anchor', 'end')
        .attr('font-size', isArtists ? 11.5 : 12.5).attr('font-weight', 700).attr('fill', '#141414').text(d.key);

      rowG.append('rect').attr('x', 0).attr('y', cy - barH / 2)
        .attr('width', d.count > 0 ? Math.max(4, x(d.count)) : 0).attr('height', barH).attr('rx', 3)
        .attr('fill', color).attr('stroke', d.count > 0 ? '#141414' : 'none').attr('stroke-width', 1.2);

      rowG.append('text').attr('x', d.count > 0 ? x(d.count) + 10 : 6).attr('y', cy + 4.5)
        .attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', 12).attr('font-weight', 700)
        .attr('fill', d.count > 0 ? '#141414' : '#9B968B').text(`${d.count} 张`);
    });
  }

  function toggleRacePlay() {
    const btn = document.getElementById('racePlayBtn');
    if (state.racePlaying) {
      clearInterval(raceTimer); state.racePlaying = false; btn.textContent = '▶ 继续播放'; return;
    }
    if (state.raceYear >= 1999) state.raceYear = 1955;
    state.racePlaying = true; btn.textContent = '⏸ 暂停播放';
    renderBarRace(state.raceYear);
    raceTimer = setInterval(() => {
      state.raceYear++;
      renderBarRace(state.raceYear);
      if (state.raceYear >= 1999) {
        clearInterval(raceTimer); state.racePlaying = false; btn.textContent = '▶ 重播 1955→1999';
      }
    }, 220);
  }

  // ==================== ACT III LAB 2: PUDDING INK CHORD DIAGRAM ====================
  function renderChordDiagram() {
    const stage = document.getElementById('chordStage');
    stage.innerHTML = '';

    const vbW = 660, vbH = 540, outerR = 166, innerR = 152;
    let leftGroups, getLeft;

    if (state.chordMode === 'region') {
      leftGroups = [
        { key: '美国', color: '#E11D48' },
        { key: '英国', color: '#4F46E5' },
        { key: '加/爱/澳/德', color: '#7D7970' }
      ];
      getLeft = a => a.region === 'USA' ? '美国' : (a.region === 'UK' ? '英国' : '加/爱/澳/德');
    } else if (state.chordMode === 'decade') {
      leftGroups = [
        { key: '50s–60s', color: '#D96B27' },
        { key: '1970s',   color: '#D4960A' },
        { key: '1980s',   color: '#0D9488' },
        { key: '1990s',   color: '#4F46E5' }
      ];
      getLeft = a => a.year <= 1969 ? '50s–60s' : (a.year <= 1979 ? '1970s' : (a.year <= 1989 ? '1980s' : '1990s'));
    } else {
      leftGroups = [
        { key: 'London',        color: '#4F46E5' },
        { key: 'Los Angeles',   color: '#D4960A' },
        { key: 'New York',      color: '#0D9488' },
        { key: 'San Francisco', color: '#D96B27' },
        { key: 'Liverpool',     color: '#E11D48' },
        { key: 'Manchester',    color: '#7C3AED' }
      ];
      getLeft = a => leftGroups.some(g => g.key === a.city) ? a.city : null;
    }

    const rightGroups = SUB_ORDER.map(s => ({ key: SHORT_SUB[s], color: subColor(s) }));
    const allNodes = [...leftGroups, ...rightGroups];
    const n = allNodes.length;
    const idxMap = Object.fromEntries(allNodes.map((nd, i) => [nd.key, i]));
    const matrix = Array.from({ length: n }, () => Array(n).fill(0));

    DATA.albums.forEach(a => {
      const lk = getLeft(a), rk = SHORT_SUB[a.subgenre];
      if (!lk || idxMap[lk] === undefined || idxMap[rk] === undefined) return;
      matrix[idxMap[lk]][idxMap[rk]]++;
      matrix[idxMap[rk]][idxMap[lk]]++;
    });

    const svg = d3.select(stage).append('svg')
      .attr('id', 'chordSvg').attr('viewBox', `0 0 ${vbW} ${vbH}`)
      .style('width', 'min(620px, 100%)').style('height', 'auto').style('display', 'block');

    const g = svg.append('g').attr('transform', `translate(${vbW / 2},${vbH / 2})`);
    const chords = d3.chord().padAngle(0.045).sortSubgroups(d3.descending)(matrix);
    const arc = d3.arc().innerRadius(innerR).outerRadius(outerR).cornerRadius(2);
    const ribbon = d3.ribbon().radius(innerR - 4);

    const ribbons = g.append('g').selectAll('path').data(chords).join('path')
      .attr('d', ribbon)
      .attr('fill', d => allNodes[d.target.index].color)
      .attr('fill-opacity', 0.44)
      .attr('stroke', 'rgba(20,20,20,0.18)')
      .style('cursor', 'pointer')
      .style('transition', 'fill-opacity 0.18s ease')
      .on('mousemove', (e, d) => {
        showTip(e, `<div class="rt-title">${allNodes[d.source.index].key} ↔ ${allNodes[d.target.index].key}</div>关联摇滚殿堂专辑：<strong>${d.source.value} 张</strong>`);
      })
      .on('mouseleave', hideTip);

    const groupG = g.append('g').selectAll('g').data(chords.groups).join('g');
    groupG.append('path')
      .attr('d', arc)
      .attr('fill', d => allNodes[d.index].color)
      .attr('stroke', '#141414').attr('stroke-width', 1.1)
      .style('cursor', 'pointer')
      .on('mouseenter', (e, d) => {
        ribbons.attr('fill-opacity', r => (r.source.index === d.index || r.target.index === d.index) ? 0.88 : 0.06);
      })
      .on('mousemove', (e, d) => {
        showTip(e, `<div class="rt-title">${allNodes[d.index].key}</div>关联摇滚经典总计：<strong>${d.value} 张</strong>`);
      })
      .on('mouseleave', () => { ribbons.attr('fill-opacity', 0.44); hideTip(); });

    groupG.append('text')
      .each(d => { d.angle = (d.startAngle + d.endAngle) / 2; })
      .attr('dy', '0.35em')
      .attr('transform', d => `rotate(${(d.angle * 180 / Math.PI - 90)}) translate(${outerR + 12}) ${d.angle > Math.PI ? 'rotate(180)' : ''}`)
      .attr('text-anchor', d => d.angle > Math.PI ? 'end' : 'start')
      .attr('font-size', 11.5).attr('font-weight', 700).attr('fill', '#141414')
      .text(d => d.value > 0 ? allNodes[d.index].key : '');
  }

  // ==================== ACT IV: 391-COVER VINYL SANDBOX ====================
  function renderVinylCrate() {
    const wall = document.getElementById('vinylWall');
    const countEl = document.getElementById('crateCount');
    const moreBtn = document.getElementById('crateMoreBtn');
    const q = state.crateQuery.trim().toLowerCase();

    let list = DATA.albums.filter(a => {
      if (state.crateSub !== 'all' && a.subgenre !== state.crateSub) return false;
      if (state.cratePreset === 'underground' && !a.isUndergroundCult) return false;
      if (state.cratePreset === 'monolith' && !a.isMainstreamMonolith) return false;
      if (state.cratePreset === 'female' && !a.isFemaleLed) return false;
      if (state.cratePreset === 'risers' && !(a.rank2003 && a.rank2020 && (a.rank2003 - a.rank2020) >= 60)) return false;
      if (!q) return true;
      return a.artist.toLowerCase().includes(q) || a.album.toLowerCase().includes(q) || (a.city && a.city.toLowerCase().includes(q)) || (a.country && a.country.toLowerCase().includes(q));
    });

    list.sort((a, b) => {
      if (state.crateSort === 'bestRank') return (a.bestRank || 999) - (b.bestRank || 999);
      if (state.crateSort === 'rank2020') return (a.rank2020 || 999) - (b.rank2020 || 999);
      if (state.crateSort === 'spotify') return (b.spotifyPopularity || -1) - (a.spotifyPopularity || -1);
      if (state.crateSort === 'riser') return ((b.rank2003 && b.rank2020) ? b.rank2003 - b.rank2020 : -999) - ((a.rank2003 && a.rank2020) ? a.rank2003 - a.rank2020 : -999);
      if (state.crateSort === 'yearAsc') return a.year - b.year || (a.bestRank || 999) - (b.bestRank || 999);
      if (state.crateSort === 'billboard') return (b.weeksOnBillboard || -1) - (a.weeksOnBillboard || -1);
      return 0;
    });

    countEl.textContent = `${list.length} LPs`;
    const slice = list.slice(0, state.crateLimit);
    wall.innerHTML = slice.map(a => buildVinylSleeveHtml(a)).join('');
    wall.querySelectorAll('.vinyl-item').forEach(el => {
      el.addEventListener('click', () => {
        const hit = DATA.albums.find(a => a.id === el.dataset.id);
        if (hit) openLinerSheet(hit);
      });
    });

    if (list.length > state.crateLimit) {
      moreBtn.style.display = 'inline-flex';
      moreBtn.textContent = `继续展开黑胶唱片（剩余 ${list.length - state.crateLimit} 张）↓`;
    } else {
      moreBtn.style.display = 'none';
    }
  }

  // ==================== 2X PNG EXPORT ====================
  function exportSvgPng(svgId) {
    const svgEl = document.getElementById(svgId);
    if (!svgEl) return;
    const str = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const r = svgEl.getBoundingClientRect();
      const canvas = document.createElement('canvas');
      canvas.width = r.width * 2; canvas.height = r.height * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0, r.width, r.height);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `rock_essay_${svgId}.png`;
      a.click();
    };
    img.src = url;
  }

  // ==================== WIRING & BOOT ====================
  const ampToggle = document.getElementById('ampToggle');
  ampToggle.addEventListener('click', () => {
    state.ampOn = !state.ampOn;
    ampToggle.setAttribute('aria-pressed', String(state.ampOn));
    document.getElementById('ampStateText').textContent = state.ampOn ? '开' : '关';
    if (state.ampOn) RockAmp.strum('classic');
  });

  document.getElementById('randomVinylBtn').addEventListener('click', () => {
    const pick = DATA.albums[Math.floor(Math.random() * DATA.albums.length)];
    if (pick) openLinerSheet(pick);
  });

  function bindSeg(id, cb) {
    document.getElementById(id).addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      document.querySelectorAll(`#${id} .seg-btn`).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      cb(btn);
    });
  }

  bindSeg('raceModeTabs', b => { state.raceMode = b.dataset.mode; renderBarRace(state.raceYear); });
  bindSeg('chordModeTabs', b => { state.chordMode = b.dataset.mode; renderChordDiagram(); });
  bindSeg('cratePresetTabs', b => { state.cratePreset = b.dataset.preset; state.crateLimit = 24; renderVinylCrate(); });

  document.getElementById('racePlayBtn').addEventListener('click', toggleRacePlay);
  document.getElementById('raceResetBtn').addEventListener('click', () => {
    clearInterval(raceTimer); state.racePlaying = false;
    document.getElementById('racePlayBtn').textContent = '▶ 播放 1955→1999';
    state.raceYear = 1955; renderBarRace(1955);
  });
  document.getElementById('raceSlider').addEventListener('input', e => {
    clearInterval(raceTimer); state.racePlaying = false;
    document.getElementById('racePlayBtn').textContent = '▶ 播放 1955→1999';
    state.raceYear = Number(e.target.value); renderBarRace(state.raceYear);
  });

  document.getElementById('crateSearch').addEventListener('input', e => { state.crateQuery = e.target.value; state.crateLimit = 24; renderVinylCrate(); });
  document.getElementById('crateSubFilter').addEventListener('change', e => { state.crateSub = e.target.value; state.crateLimit = 24; renderVinylCrate(); });
  document.getElementById('crateSort').addEventListener('change', e => { state.crateSort = e.target.value; renderVinylCrate(); });
  document.getElementById('crateMoreBtn').addEventListener('click', () => { state.crateLimit += 48; renderVinylCrate(); });

  document.querySelectorAll('.export-btn').forEach(btn => {
    btn.addEventListener('click', () => exportSvgPng(btn.dataset.export));
  });

  const progressBar = document.getElementById('readProgress');
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0}%`;
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      applyScene(state.activeScene);
      renderBarRace(state.raceYear);
    }, 140);
  });

  // Boot!
  initIntroCollage();
  initStageTiles();
  applyScene('spiral');
  initScrollyObserver();
  renderSubculture();
  renderBarRace(1999);
  renderChordDiagram();
  renderVinylCrate();
})();
