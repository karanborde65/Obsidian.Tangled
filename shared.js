/* ===== MANAGED BY admin.html (OR EDIT MANUALLY) ===== */
window.SITE = {
  hubUrl: "./",
  sponsor: { img: "", url: "#", alt: "", label: "Sponsored" },
  ads: [
    { n: "Dress 1", img: "", url: "#", active: true, mode: "random", storyId: "", slot: "any" },
    { n: "Dress 2", img: "", url: "#", active: true, mode: "random", storyId: "", slot: "any" },
    { n: "Dress 3", img: "", url: "#", active: true, mode: "random", storyId: "", slot: "any" },
    { n: "Dress 4", img: "", url: "#", active: true, mode: "random", storyId: "", slot: "any" },
    { n: "Dress 5", img: "", url: "#", active: true, mode: "random", storyId: "", slot: "any" },
    { n: "Dress 6", img: "", url: "#", active: true, mode: "random", storyId: "", slot: "any" }
  ]
};
/* ===== no need to edit below ===== */
(function(){
  var S = window.SITE || {}, list = window.STORIES || [], d = document;
  d.documentElement.classList.add("js");
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  var liveStories = list.filter(function(x){return !x.soon && x.pages && x.pages.length;});
  if(!liveStories.length) return;

  function getRequestedId(){
    var q = new URLSearchParams(location.search).get("s");
    return q || liveStories[0].id;
  }

  function shuffle(arr){
    var a = arr.slice();
    for(var i = a.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pickSlotsForStory(storyId){
    var all = (S.ads || []).filter(function(a){ return a && a.active !== false; });
    if(!all.length) return { mid: [], end: [] };

    var locked = all.filter(function(a){ return a.mode === "lock" && a.storyId === storyId; });
    var pool = shuffle(all.filter(function(a){ return a.mode !== "lock"; }));

    var midLocked = locked.filter(function(a){ return a.slot === "mid"; });
    var endLocked = locked.filter(function(a){ return a.slot === "end"; });
    var anyLocked = locked.filter(function(a){ return !a.slot || a.slot === "any"; });

    var mid = midLocked.slice(0, 3);
    while(mid.length < 3 && anyLocked.length) mid.push(anyLocked.shift());

    var end = endLocked.slice(0, 3);
    while(end.length < 3 && anyLocked.length) end.push(anyLocked.shift());

    while(mid.length < 3 && pool.length) mid.push(pool.shift());
    while(end.length < 3 && pool.length) end.push(pool.shift());

    var fallback = shuffle(all.filter(function(a){ return a.mode !== "lock" || a.storyId === storyId; }));
    while(mid.length < 3 && fallback.length) mid.push(fallback[mid.length % fallback.length]);
    while(end.length < 3 && fallback.length) end.push(fallback[(end.length + 1) % fallback.length]);

    return { mid: mid.slice(0, 3), end: end.slice(0, 3) };
  }

  function adCard(a,i){
    var pic = a.img ? "<img src=\""+esc(a.img)+"\" alt=\""+esc(a.n)+"\" loading=\"lazy\">" : "<div class=\"ph\">Add photo</div>";
    var url = a.url && a.url !== "#" ? a.url : "#";
    return "<a class=\"card rv\" style=\"--d:"+(i*110)+"ms\" href=\""+esc(url)+"\" target=\"_blank\" rel=\"sponsored noopener\">"+pic+"<b>"+esc(a.n)+"</b></a>";
  }

  function buildAdSection(items, title){
    if(!items || !items.length) return "";
    return "<section class=\"edit\"><h2 class=\"rv\">"+esc(title)+"</h2><div class=\"grid\">"+items.map(adCard).join("")+"</div><p class=\"fine\">Affiliate links. As an Amazon Associate I earn from qualifying purchases.</p></section>";
  }

  var io = null;
  if(window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
      });
    },{threshold:.12,rootMargin:"0px 0px -6% 0px"});
  }
  function bindReveals(root){
    root.querySelectorAll(".rv").forEach(function(el){
      if(io) io.observe(el);
      else el.classList.add("in");
    });
  }

  var sp = S.sponsor, more = d.getElementById("more");
  if(sp && sp.img && more){
    var sec = d.createElement("section");
    sec.className = "spons rv late";
    sec.innerHTML = "<small>"+esc(sp.label||"Sponsored")+"</small><a href=\""+esc(sp.url)+"\" target=\"_blank\" rel=\"sponsored noopener\"><img src=\""+esc(sp.img)+"\" alt=\""+esc(sp.alt||"Sponsored")+"\" loading=\"lazy\"></a>";
    more.parentNode.insertBefore(sec, more);
  }

  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadStory(storyId, pushUrl, scrollToHero){
    var me = liveStories.filter(function(x){return x.id===storyId;})[0] || liveStories[0];
    d.body.dataset.story = me.id;
    d.title = me.title + " · Obsidian Tangled";
    var desc = d.querySelector('meta[name="description"]');
    if(desc) desc.setAttribute("content", me.hook);

    if(pushUrl && history.replaceState){
      var u = new URL(location.href);
      if(me.id === liveStories[0].id) u.searchParams.delete("s");
      else u.searchParams.set("s", me.id);
      history.replaceState(null, "", u.toString());
    }

    var t = d.querySelector("[data-story-type]"); if(t) t.textContent = me.type;
    var h1 = d.querySelector("[data-story-title]"); if(h1) h1.textContent = me.title;
    var hk = d.querySelector("[data-story-hook]"); if(hk) hk.textContent = me.hook;
    var rt = d.querySelector("[data-story-time]"); if(rt) rt.textContent = me.readTime || "10 minute read";

    var fig = d.querySelector(".cover"), c = d.querySelector("[data-story-cover]");
    if(fig && c){
      if(me.cover){ c.src = me.cover; fig.style.display = ""; }
      else { fig.style.display = "none"; }
    }

    d.querySelectorAll(".hub").forEach(function(a){a.href = S.hubUrl || "./";});

    var slotSet = pickSlotsForStory(me.id);
    var art = d.querySelector("article");
    art.innerHTML = "";

    var pages = me.pages.map(function(rawHtml, idx){
      var pg = d.createElement("div");
      pg.className = "page-chunk";
      var html = rawHtml.replace("{{MID_ADS}}", buildAdSection(slotSet.mid, me.midTitle || "The edit"));
      if(idx === me.pages.length - 1){
        html += buildAdSection(slotSet.end, me.endTitle || "Shop the look");
        html += '<p class="more">Want to see more dresses from the reels? <a class="hub" href="'+esc(S.hubUrl||"./")+'">Visit Obsidian Wardrobe</a>.</p>';
      }
      pg.innerHTML = html;
      pg.querySelectorAll("p").forEach(function(p){p.classList.add("rv");});
      art.appendChild(pg);
      return pg;
    });

    var late = d.querySelectorAll(".others,.spons");
    late.forEach(function(x){ x.classList.remove("show"); x.classList.add("late"); });

    var pager = d.createElement("nav");
    pager.className = "pager";
    pager.setAttribute("aria-label", "Story pages");
    art.appendChild(pager);

    function renderPage(idx, scrollTop){
      var activePage = Math.max(0, Math.min(pages.length - 1, idx));
      pages.forEach(function(pg, i){
        pg.classList.toggle("active", i === activePage);
        if(i === activePage){
          pg.querySelectorAll(".rv").forEach(function(el, k){
            el.style.setProperty("--d", Math.min(k, 8) * 70 + "ms");
            el.classList.add("in");
          });
        }
      });

      var isLast = activePage === pages.length - 1;
      late.forEach(function(x){ x.classList.toggle("show", isLast); });

      pager.innerHTML = "";
      for(var p = 0; p < pages.length; p++){
        (function(pageIndex){
          var b = d.createElement("button");
          b.type = "button";
          b.className = "pg-btn" + (pageIndex === activePage ? " cur" : "");
          b.textContent = String(pageIndex + 1);
          if(pageIndex === activePage) b.setAttribute("aria-current", "page");
          b.addEventListener("click", function(){ renderPage(pageIndex, true); });
          pager.appendChild(b);
        })(p);
      }
      if(!isLast){
        var nx = d.createElement("button");
        nx.type = "button";
        nx.className = "pg-btn next";
        nx.textContent = "Next page";
        nx.addEventListener("click", function(){ renderPage(activePage + 1, true); });
        pager.appendChild(nx);
      }

      if(scrollTop){
        art.scrollIntoView({behavior: calm ? "auto" : "smooth", block: "start"});
      }
    }
    renderPage(0, false);

    if(more){
      var others = list.filter(function(x){return x.id !== me.id;});
      if(others.length){
        more.innerHTML = '<h2 class="rv">Keep reading</h2><div class="shelf">' + others.map(function(s, i){
          var cover = s.cover ? '<img src="'+esc(s.cover)+'" alt="" loading="lazy">' : '<div class="fallback">'+esc(s.title)+'</div>';
          var tag = s.soon ? 'div' : 'a';
          var href = s.soon ? '' : ' href="?s='+encodeURIComponent(s.id)+'" data-switch="'+esc(s.id)+'"';
          return '<'+tag+' class="sc rv"'+href+' style="--d:'+(i*140)+'ms"><div class="cv">'+cover+(s.soon?'<i class="soon">Coming soon</i>':'')+'</div><em>'+esc(s.type)+'</em><b>'+esc(s.title)+'</b><span>'+esc(s.hook)+'</span></'+tag+'>';
        }).join("") + '</div>';
        more.querySelectorAll("[data-switch]").forEach(function(link){
          link.addEventListener("click", function(ev){
            ev.preventDefault();
            loadStory(link.getAttribute("data-switch"), true, true);
          });
        });
      } else {
        more.innerHTML = "";
      }
    }

    bindReveals(d);
    if(scrollToHero){
      window.scrollTo({top: 0, behavior: calm ? "auto" : "smooth"});
    }
  }

  loadStory(getRequestedId(), false, false);

  var bar = d.getElementById("bar");
  addEventListener("scroll", function(){
    var h = d.documentElement;
    if(bar) bar.style.width = (h.scrollTop / Math.max(1,h.scrollHeight-h.clientHeight) * 100) + "%";
  }, {passive:true});
})();
