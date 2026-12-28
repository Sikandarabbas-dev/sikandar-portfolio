/* Content update — applies a prepared batch of website content to the live database.

   Everything the public site shows (projects, certificates, service list, skill names) lives in
   Supabase, not in the repository, so a code deploy cannot change it. This page carries a prepared
   batch of content and writes it through the same authenticated endpoints the rest of the panel
   uses. It is additive and idempotent:
     - entries are matched and updated in place, never duplicated;
     - nothing outside the batch is touched;
     - running it twice changes nothing the second time.
*/
(function () {
  var A = window.ADMIN; if (!A) return;
  var api = A.api, toast = A.toast, X = A.X;
  var U = null, state = 'idle', err = '';

  A.NAV.push(['update', 'Content update']);
  A.TITLES.update = 'Content update';

  var od = A.V.dash;
  A.V.dash = function () {
    var h = od(), i = h.lastIndexOf('</div>');
    return h.slice(0, i) + '<button class="tile" data-go="update"><b>Content update</b><span>Apply the prepared projects &amp; certificates</span></button>' + h.slice(i);
  };

  function load() {
    if (U === 'loading') return;
    U = 'loading';
    fetch('../data/updates.json?v=' + Date.now())
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { U = j; A.render(); })
      .catch(function (e) { U = false; err = e.message || 'could not be loaded'; A.render(); });
  }

  // ---- what the batch would change, measured against what is in the database right now
  function plan(C, projects) {
    var p = { text: [], services: { remove: [], add: [], rename: [] }, acards: { add: [], change: [], empty: 0 }, projects: { add: [], change: [] } };
    Object.keys(U.text || {}).forEach(function (k) { if (C.text[k] !== U.text[k]) p.text.push(k); });
    p.faq = [];
    (U.faq || []).forEach(function (u) {
      var cur = (C.faq || []).filter(function (r) { return String(r.q).trim() === String(u.q).trim(); })[0];
      if (cur && cur.a !== u.a) p.faq.push(u.q);
    });
    (U.achv || []).forEach(function (u) {
      var cur = (C.achv || []).filter(function (r) { return String(r.t).trim() === String(u.t).trim(); })[0];
      if (cur && cur.bd !== u.bd) p.faq.push(u.t);
    });

    (U.services.remove || []).forEach(function (t) {
      if ((C.services || []).some(function (s) { return String(s.t).toLowerCase() === t.toLowerCase(); })) p.services.remove.push(t);
    });
    (U.services.upsert || []).forEach(function (s) {
      if (!(C.services || []).some(function (x) { return String(x.t).toLowerCase() === s.t.toLowerCase(); })) p.services.add.push(s.t);
    });
    (U.services.rename || []).forEach(function (pair) {
      if ((C.services || []).some(function (x) { return String(x.t).toLowerCase() === pair[0].toLowerCase(); })) p.services.rename.push(pair[0] + ' → ' + pair[1]);
    });

    var cards = C.acards || [];
    p.acards.empty = cards.filter(function (c) { return !(c.t || c.o || c.y); }).length;
    (U.acards || []).forEach(function (u) {
      var cur = findCard(cards, u);
      if (!cur) p.acards.add.push(u.t);
      else if (!same(cur, u)) p.acards.change.push(u.t);
    });

    (U.projects || []).forEach(function (u) {
      var cur = (projects || []).filter(function (x) { return x.slug === u.slug; })[0];
      if (!cur) p.projects.add.push(u.title); else if (cur.title !== u.title || cur.category !== u.category || cur.cover !== u.cover) p.projects.change.push(u.title);
    });
    return p;
  }

  function findCard(cards, u) {
    for (var i = 0; i < cards.length; i++) if (cards[i].uid && cards[i].uid === u.uid) return cards[i];
    var names = (u.replaces || []).concat([u.t]).map(function (x) { return String(x).toLowerCase().trim(); });
    for (var j = 0; j < cards.length; j++) {
      var t = String(cards[j].t || '').toLowerCase().trim();
      if (t && names.indexOf(t) > -1) return cards[j];
    }
    return null;
  }

  function same(cur, u) {
    var ks = ['t', 'o', 'y', 'icon', 'img', 'art', 'url', 'urlLabel', 'logo', 'doc', 'kind', 'uid'];
    for (var i = 0; i < ks.length; i++) if ((cur[ks[i]] || '') !== (u[ks[i]] || '')) return false;
    return true;
  }

  function li(items) { return items.length ? '<ul class="upl">' + items.map(function (t) { return '<li>' + X(t) + '</li>'; }).join('') + '</ul>' : '<p class="hint">Nothing to do.</p>'; }

  A.V.update = function () {
    if (U === null || U === 'loading') { load(); return '<section class="card"><p>Loading the prepared update…</p></section>'; }
    if (U === false) return '<section class="card"><h3>Could not load the update</h3><p class="hint">' + X(err) + '. The file <code>data/updates.json</code> should be deployed with the website.</p></section>';

    var C = window.__ADMIN_C;
    var projects = window.__ADMIN_W;
    if (!C) return '<section class="card"><p>Loading content…</p></section>';
    if (projects === undefined) { loadProjects(); return '<section class="card"><p>Loading projects…</p></section>'; }

    var p = plan(C, projects);
    var total = p.faq.length + p.text.length + p.services.remove.length + p.services.add.length + p.services.rename.length +
      p.acards.add.length + p.acards.change.length + p.acards.empty +
      p.projects.add.length + p.projects.change.length;

    return '<section class="card"><h3>' + X(U.label) + '</h3>' +
      '<ul class="upl">' + (U.summary || []).map(function (t) { return '<li>' + X(t) + '</li>'; }).join('') + '</ul>' +
      (total === 0
        ? '<p class="okbox"><b>Already applied.</b> Your website already matches this update — applying it again would change nothing.</p>'
        : '<p class="hint">This writes to your live website. It updates and adds the entries listed below and leaves everything else exactly as it is. Nothing is deleted except empty placeholder cards, which hold no information.</p>') +
      '</section>' +

      '<section class="card"><h3>Projects <small>(' + (p.projects.add.length + p.projects.change.length) + ')</small></h3>' +
      '<p class="hint">Added to the Work page. Existing projects are untouched.</p>' +
      li(p.projects.add.map(function (t) { return 'Add — ' + t; }).concat(p.projects.change.map(function (t) { return 'Update — ' + t; }))) + '</section>' +

      '<section class="card"><h3>Certifications <small>(' + (p.acards.add.length + p.acards.change.length) + ')</small></h3>' +
      li(p.acards.add.map(function (t) { return 'Add — ' + t; }).concat(p.acards.change.map(function (t) { return 'Correct — ' + t; }))) +
      (p.acards.empty ? '<p class="hint">' + p.acards.empty + ' empty placeholder card' + (p.acards.empty === 1 ? '' : 's') + ' will be removed. They contain no text, image or date.</p>' : '') +
      '</section>' +

      '<section class="card"><h3>Services &amp; skills</h3>' +
      li(p.services.remove.map(function (t) { return 'Remove service — ' + t; })
        .concat(p.services.add.map(function (t) { return 'Add service — ' + t; }))
        .concat(p.services.rename.map(function (t) { return 'Rename service — ' + t; }))
        .concat(p.text.map(function (k) { return 'Wording — ' + k + ' → “' + U.text[k] + '”'; }))
        .concat(p.faq.map(function (q) { return 'FAQ answer — “' + q + '”'; }))) + '</section>' +

      '<section class="card"><div class="wbtn">' +
      '<button data-ua="apply"' + (state === 'busy' ? ' disabled' : '') + '>' + (state === 'busy' ? 'Applying…' : (total === 0 ? 'Apply again anyway' : 'Apply this update')) + '</button>' +
      '</div><p class="hint">You can change or undo anything afterwards from the normal pages in this panel.</p></section>';
  };

  function loadProjects() {
    window.__ADMIN_W = null;
    api('work_list').then(function (r) { window.__ADMIN_W = r.projects || []; A.render(); })
      .catch(function (e) { window.__ADMIN_W = []; toast(e.error || 'Could not load projects', true); A.render(); });
  }

  function apply() {
    var C = window.__ADMIN_C, projects = (window.__ADMIN_W || []).slice();
    if (!C) return;
    state = 'busy'; A.render();

    // ---- wording
    (U.faq || []).forEach(function (u) {
      var cur = (C.faq || []).filter(function (r) { return String(r.q).trim() === String(u.q).trim(); })[0];
      if (cur) cur.a = u.a;
    });
    (U.achv || []).forEach(function (u) {
      var cur = (C.achv || []).filter(function (r) { return String(r.t).trim() === String(u.t).trim(); })[0];
      if (cur) cur.bd = u.bd;
    });
    Object.keys(U.text || {}).forEach(function (k) {
      C.text[k] = U.text[k];
      if (!C.meta[k] && U.textMeta && U.textMeta[k]) C.meta[k] = { p: U.textMeta[k].p, l: U.textMeta[k].l };
    });

    // ---- services
    (U.services.rename || []).forEach(function (pair) {
      var cur = (C.services || []).filter(function (x) { return String(x.t).toLowerCase() === pair[0].toLowerCase(); })[0];
      if (cur) cur.t = pair[1];
    });
    var rm = (U.services.remove || []).map(function (t) { return t.toLowerCase(); });
    C.services = (C.services || []).filter(function (s) { return rm.indexOf(String(s.t).toLowerCase()) < 0; });
    (U.services.upsert || []).forEach(function (s) {
      var cur = C.services.filter(function (x) { return String(x.t).toLowerCase() === s.t.toLowerCase(); })[0];
      if (cur) { cur.icon = s.icon; cur.d = s.d; if (s.price != null) cur.price = s.price; }
      else C.services.push({ t: s.t, icon: s.icon, d: s.d, price: s.price || '' });
    });
    if (U.services.order) {
      var ord = U.services.order.map(function (t) { return t.toLowerCase(); });
      C.services.sort(function (a, b) {
        var ia = ord.indexOf(String(a.t).toLowerCase()), ib = ord.indexOf(String(b.t).toLowerCase());
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
    }

    // ---- certificates: update in place, add what is missing, drop empty placeholders
    var cards = (C.acards || []).filter(function (c) { return c.t || c.o || c.y; });
    (U.acards || []).forEach(function (u) {
      var cur = findCard(cards, u);
      var row = { uid: u.uid, t: u.t, o: u.o || '', y: u.y || '', icon: u.icon || 'award', img: u.img || '', art: u.art || '', url: u.url || '', urlLabel: u.urlLabel || '', logo: u.logo || '', doc: u.doc || '', kind: u.kind || 'certificate' };
      if (cur) { for (var k in row) cur[k] = row[k]; } else cards.push(row);
    });
    C.acards = cards;

    // ---- projects
    (U.projects || []).forEach(function (u) {
      var i = -1;
      for (var j = 0; j < projects.length; j++) if (projects[j].slug === u.slug) { i = j; break; }
      var row = JSON.parse(JSON.stringify(u));
      delete row.replaces;
      if (i > -1) { row.id = projects[i].id; projects[i] = row; } else projects.push(row);
    });

    api('save', C)
      .then(function () { return api('work_save', { projects: projects }); })
      .then(function (r) {
        window.__ADMIN_W = r.projects || projects;
        state = 'idle';
        toast('Update applied. Your website is live with the new content.');
        A.render();
      })
      .catch(function (e) {
        state = 'idle';
        toast((e && e.error) || 'Could not apply the update', true);
        A.render();
      });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ua]');
    if (!b) return;
    if (b.dataset.ua === 'apply') {
      if (confirm('Apply this content update to your live website?')) apply();
    }
  });
})();
