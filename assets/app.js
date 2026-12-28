// Dùng chung cho mọi trang. Mỗi trang khai báo trên <body>:
//   data-root   đường dẫn về thư mục gốc ("." hoặc "..")
//   data-page   "home" | "domain" | "lesson"
//   data-domain id môn (trang domain/lesson), data-lesson id bài (trang lesson)
(function () {
  const C = window.CATALOG;
  const body = document.body;
  const root = body.dataset.root || ".";
  const page = body.dataset.page;
  const domain = C.domains.find(d => d.id === body.dataset.domain);
  const lesson = domain && domain.lessons.find(l => l.id === body.dataset.lesson);

  // localStorage có thể bị chặn (chế độ riêng tư...), nên luôn bọc try/catch.
  const store = {
    get(k, fallback) { try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };
  // Khóa lưu giữ tiền tố "study-lab" (tên repo cũ) để không mất tiến độ của người học.
  const progressKey = (d, l) => `study-lab:progress:${d}/${l}`;
  const el = (tag, attrs = {}, html = "") => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.innerHTML = html;
    return n;
  };
  const href = (...parts) => [root, ...parts].join("/");
  const open = C.domains.filter(d => d.status !== "soon");
  const progressOf = (d, l) => store.get(progressKey(d.id, l.id), null);
  const lessonUrl = (d, l) => href(d.id, `${l.id}.html`);

  // Trạng thái một bài: "Bắt đầu", đang học (kèm thanh tiến độ) hoặc "Đã xong"
  function stateHtml(d, l) {
    const p = progressOf(d, l);
    if (!p || !p.total || !p.done) return `<div class="state">Bắt đầu</div>`;
    if (p.done >= p.total) return `<div class="state">Đã xong</div>`;
    return `<div class="state">${p.done}/${p.total} mục<div class="bar"><span style="width:${Math.round(p.done / p.total * 100)}%"></span></div></div>`;
  }
  const lessonItem = (d, l, tag) => `<li><a href="${lessonUrl(d, l)}"><div><${tag}>${l.title}</${tag}><p>${l.summary}</p>
    <div class="meta"><span>${l.level}</span>${(l.tags || []).map(t => `<span class="tag">${t}</span>`).join("")}</div></div>${stateHtml(d, l)}</a></li>`;

  // ---------- Thanh trên cùng, tìm bài, chân trang ----------
  if (domain) body.style.setProperty("--subject", domain.color);
  body.prepend(el("header", { class: "topbar" }, `<div class="topbar-in">
    <a class="brand" href="${href("index.html")}"><img src="${href(C.mark)}" alt="">${C.title}</a>
    <nav class="topnav" aria-label="Môn học">${open.map(d =>
      `<a href="${href(d.id, "index.html")}"${d === domain ? ' aria-current="true"' : ""}>${d.name}</a>`).join("")}</nav>
    <div class="search"><input type="search" placeholder="Tìm bài học" aria-label="Tìm bài học" autocomplete="off"><ul hidden></ul></div></div>`));
  body.append(el("footer", {}, `<div class="foot-in"><span>${C.title}, một sản phẩm của <a href="${C.owner.url}">${C.owner.name}</a></span><span>Tiến độ học được lưu trên trình duyệt này</span></div>`));

  const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const search = document.querySelector(".search"), sInput = search.querySelector("input"), sList = search.querySelector("ul");
  const runSearch = () => {
    const words = plain(sInput.value).split(/\s+/).filter(Boolean);
    sList.hidden = !words.length;
    if (!words.length) return;
    const hits = open.flatMap(d => d.lessons.map(l => [d, l])).filter(([d, l]) => {
      const text = plain([d.name, l.title, l.summary, l.level, ...(l.tags || [])].join(" "));
      return words.every(w => text.includes(w));
    }).slice(0, 7);
    sList.innerHTML = hits.map(([d, l]) => `<li><a href="${lessonUrl(d, l)}">${l.title}<span>${d.name}</span></a></li>`).join("")
      || `<li class="none">Không có bài nào khớp. Thử tên môn hoặc chủ đề khác.</li>`;
  };
  sInput.addEventListener("input", runSearch);
  sInput.addEventListener("focus", runSearch);
  search.addEventListener("keydown", e => {
    if (e.key === "Escape") { sList.hidden = true; sInput.focus(); sList.hidden = true; }
    if (e.key === "Enter" && e.target === sInput) sList.querySelector("a")?.click();
  });
  document.addEventListener("click", e => { if (!search.contains(e.target)) sList.hidden = true; });
  search.addEventListener("focusout", e => { if (e.relatedTarget && !search.contains(e.relatedTarget)) sList.hidden = true; });

  // ---------- Trang chủ ----------
  if (page === "home") {
    const started = open.flatMap(d => d.lessons.map(l => ({ d, l, p: progressOf(d, l) })))
      .filter(x => x.p && x.p.done > 0 && x.p.done < x.p.total).sort((a, b) => (b.p.at || 0) - (a.p.at || 0))[0];
    const names = open.map(d => d.name);
    document.getElementById("hero").innerHTML = `<div class="book">
      <div class="page-l"><h1>${C.headline}</h1><p>${C.tagline}</p>
        <a class="cta" href="${started ? lessonUrl(started.d, started.l) : "#mon-hoc"}">${started ? `Học tiếp: ${started.l.title}` : "Chọn môn học"}</a></div>
      <div class="page-r ask" aria-live="polite"></div></div>`;

    // Trang phải: câu hỏi nhanh từ data/questions.js
    const Q = window.QUESTIONS || [], ask = document.querySelector(".ask");
    let qi = Math.floor(Date.now() / 864e5) % (Q.length || 1);
    const showQ = () => {
      const q = Q[qi], d = C.domains.find(x => x.id === q.domain), l = d.lessons.find(x => x.id === q.lesson);
      ask.innerHTML = `<div class="ask-top"><span>Thử một câu ${d.name}</span></div><h2>${q.ask}</h2>
        ${q.choices.map((c, i) => `<button type="button" class="choice" data-i="${i}">${c}</button>`).join("")}`;
      ask.querySelectorAll(".choice").forEach(b => b.onclick = () => {
        const pick = +b.dataset.i;
        ask.querySelectorAll(".choice").forEach((x, i) => { x.disabled = true; if (i === q.answer) x.classList.add("right"); else if (i === pick) x.classList.add("wrong"); });
        ask.append(el("p", { class: "explain" }, `<b>${pick === q.answer ? "Đúng." : "Chưa đúng."}</b> ${q.why} <a href="${lessonUrl(d, l)}">Học bài ${l.title}</a>`));
        const n = el("button", { type: "button", class: "next" }, "Câu khác");
        n.onclick = () => { qi = (qi + 1) % Q.length; showQ(); ask.querySelector(".choice").focus({ preventScroll: true }); };
        ask.append(n); n.focus({ preventScroll: true });
      });
    };
    if (Q.length) showQ();

    document.getElementById("domains").innerHTML = `<h2 class="sec-title" id="mon-hoc">Môn đang mở</h2>` + open.map(d => `
      <section class="shelf" style="--subject:${d.color}"><a class="shelf-head" href="${href(d.id, "index.html")}">
        <img src="${href(d.logo)}" alt=""><h3>${d.name}</h3><p>${d.description}</p></a>
        <ul class="lesson-list">${d.lessons.map(l => lessonItem(d, l, "h4")).join("")}</ul></section>`).join("")
      + `<h2 class="sec-title">Sắp mở</h2><div class="soon-row">${C.domains.filter(d => d.status === "soon").map(d =>
        `<div><img src="${href(d.logo)}" alt="" loading="lazy"><b>${d.name}</b></div>`).join("")}</div>`;
  }

  // ---------- Trang môn ----------
  if (page === "domain" && domain) {
    document.title = `${domain.name} · ${C.title}`;
    const done = domain.lessons.filter(l => { const p = progressOf(domain, l); return p && p.total && p.done >= p.total; }).length;
    document.getElementById("hero").innerHTML = `<div class="subject"><img src="${href(domain.logo)}" alt=""><div><h1>${domain.name}</h1>
      <p>${domain.description}</p><p class="sum">${domain.lessons.length} chuyên đề${done ? `, bạn đã xong ${done}` : ""}</p></div></div>`;
    const list = document.getElementById("lessons");
    const groups = [];
    domain.lessons.forEach(l => {
      const g = groups[groups.length - 1];
      if (g && g.name === l.group) g.items.push(l); else groups.push({ name: l.group, items: [l] });
    });
    list.innerHTML = groups.map(g => `${g.name ? `<h3 class="group-title">${g.name}</h3>` : ""}<ul class="lesson-list panel">${g.items.map(l => lessonItem(domain, l, "h2")).join("")}</ul>`).join("")
      || `<p class="empty">Môn này chưa có bài.</p>`;
    if (domain.links && domain.links.length) {
      document.getElementById("links").innerHTML = `<h3>Học thêm</h3><ul>${domain.links
        .map(x => `<li><a href="${x.url}" target="_blank" rel="noopener">${x.title}</a></li>`).join("")}</ul>`;
    }
  }

  // ---------- Trang bài học ----------
  // Bài viết bằng Markdown: <body data-md="ten-file.md"> và <article id="md">.
  // Mỗi tiêu đề "## ..." trong file .md tự có ô "Đã làm" để theo dõi tiến độ.
  async function renderMarkdown() {
    const box = document.getElementById("md");
    try {
      const res = await fetch(body.dataset.md, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      // Công thức: $$...$$ (dòng riêng) và $...$ (trong câu), hiển thị bằng KaTeX.
      // Tách ra trước khi chạy Markdown để Markdown không làm hỏng ký tự \ _ |.
      const math = [];
      let src = await res.text();
      if (window.katex) {
        const keep = display => (m, tex) => { math.push([tex, display]); return `KTXMATH${math.length - 1}KTX`; };
        src = src.replace(/\$\$([\s\S]+?)\$\$/g, keep(true)).replace(/\$([^$\n]+?)\$/g, keep(false));
      }
      let html = window.marked.parse(src, { breaks: true });
      html = html.replace(/KTXMATH(\d+)KTX/g, (m, i) => {
        const [tex, display] = math[+i];
        try { return window.katex.renderToString(tex, { displayMode: display, throwOnError: false }); }
        catch { return tex; }
      });
      box.innerHTML = html;
    } catch (e) {
      box.innerHTML = `<p class="empty">Không tải được nội dung bài (${e.message}).</p>`;
      return;
    }
    // Ảnh → figure có chú thích lấy từ alt
    box.querySelectorAll("p > img:only-child").forEach(img => {
      const fig = el("figure", { class: "md-fig" });
      img.loading = "lazy";
      fig.append(img.cloneNode(true), el("figcaption", {}, img.alt));
      img.parentElement.replaceWith(fig);
    });
    // Ô "Đã làm" cho từng tiêu đề cấp 2
    box.querySelectorAll("h2").forEach((h, i) => {
      const wrap = el("div", { class: "q-head" });
      h.replaceWith(wrap);
      wrap.append(h, el("label", { class: "done-flag" }, `<input type="checkbox" data-track="muc-${i + 1}"> Đã làm`));
    });
    box.querySelectorAll("table").forEach(t => {
      const w = el("div", { class: "table-wrap" });
      t.replaceWith(w); w.append(t);
    });
  }

  async function initLesson() {
    if (body.dataset.md && window.marked) await renderMarkdown();
    {
    document.title = `${lesson.title} · ${domain.name} · ${C.title}`;
    const head = document.getElementById("lesson-head");
    head.innerHTML = `
      <div class="meta"><a href="index.html">${domain.name}</a><span>${lesson.level}</span></div>
      <h1>${lesson.title}</h1><p class="lead">${lesson.summary}</p>`;

    // Cột bên: tiến độ + mục lục tạo từ các tiêu đề cấp 2
    const side = el("aside", { class: "side" });
    head.after(side);
    const heads = [...document.querySelectorAll("article h2")];
    heads.forEach((h, i) => { h.id = h.id || `muc-${i + 1}`; h.style.scrollMarginTop = "84px"; });
    if (heads.length > 1) {
      const toc = el("details", { class: "toc" }, `<summary>Trong bài này</summary><ol>${heads.map(h => `<li><a href="#${h.id}">${h.textContent}</a></li>`).join("")}</ol>`);
      toc.open = matchMedia("(min-width: 901px)").matches;
      side.append(toc);
      const links = [...toc.querySelectorAll("a")];
      const spy = () => {
        let k = heads.findLastIndex(h => h.getBoundingClientRect().top < 140);
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = heads.length - 1;
        links.forEach((a, n) => a.classList.toggle("on", n === Math.max(k, 0)));
      };
      addEventListener("scroll", spy, { passive: true }); spy();
    }

    // Checklist: mọi checkbox có data-track được lưu lại và tính vào tiến độ.
    const boxes = [...document.querySelectorAll("input[type=checkbox][data-track]")];
    const keyOf = b => `study-lab:${domain.id}/${lesson.id}:${b.dataset.track}`;
    let progress = null;
    if (boxes.length) {
      progress = el("div", { class: "progress" }, `
        <div class="bar"><span></span></div>
        <div class="progress-row"><span class="label"></span>
        <button type="button" class="link-btn">Làm lại từ đầu</button></div>`);
      side.prepend(progress);
      progress.querySelector("button").onclick = () => {
        if (!confirm("Bỏ đánh dấu tất cả mục trong bài này?")) return;
        boxes.forEach(b => { b.checked = false; store.del(keyOf(b)); });
        update();
      };
    }
    let touched = false;
    function update() {
      const done = boxes.filter(b => b.checked).length;
      boxes.forEach(b => b.closest("li, label")?.classList.toggle("done", b.checked));
      if (!progress) return;
      progress.querySelector(".bar span").style.width = `${(done / boxes.length) * 100}%`;
      progress.querySelector(".label").textContent = `${done}/${boxes.length} mục đã xong`;
      store.set(progressKey(domain.id, lesson.id), { done, total: boxes.length, at: touched ? Date.now() : (progressOf(domain, lesson) || {}).at });
    }
    boxes.forEach(b => {
      b.checked = store.get(keyOf(b), false);
      b.addEventListener("change", () => { store.set(keyOf(b), b.checked); touched = true; update(); });
    });
    update();

    // Bài trước / bài sau trong cùng môn
    const i = domain.lessons.indexOf(lesson);
    const prev = domain.lessons[i - 1], next = domain.lessons[i + 1];
    body.querySelector("main").append(el("nav", { class: "pager" }, `
      ${prev ? `<a href="${prev.id}.html">Bài trước: ${prev.title}</a>` : `<a href="index.html">Về môn ${domain.name}</a>`}
      ${next ? `<a href="${next.id}.html" class="next">Bài tiếp: ${next.title}</a>` : ""}`));
  }
  }
  if (page === "lesson" && domain && lesson) initLesson();
})();
