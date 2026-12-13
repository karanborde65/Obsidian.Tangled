/* ===== EDIT HERE: everything shared by all story pages ===== */
window.SITE = {
  hubUrl: "./",   // your dress hub page (change later to the full link)
  pagesPerView: 2, // how many <hr class="brk"> sections per page (bigger chunks)
  /* SPONSORED SLOT (agency ad): paste the banner image and link. Leave img "" to hide it. */
  sponsor: {img:"", url:"#", alt:"", label:"Sponsored"},
  /* COMMON ADS: photo (img) + affiliate link (url). First 3 show mid-story, last 3 at the end. */
  ads: [
    {n:"Dress 1", img:"", url:"#"}, {n:"Dress 2", img:"", url:"#"}, {n:"Dress 3", img:"", url:"#"},
    {n:"Dress 4", img:"", url:"#"}, {n:"Dress 5", img:"", url:"#"}, {n:"Dress 6", img:"", url:"#"}
  ],
  /* STORIES: add one line per story. cover = image path (or "" for an auto cover). soon:true = not live yet. */
  stories: [
    {id:"dress", title:"The Dress She Almost Didn’t Wear", type:"Sensual romance", hook:"She wore black to every wedding for twenty-nine years.", file:"story.html", cover:"covers/dress.jpg"},
    {id:"local", title:"The Last Local", type:"Slow-burn romance", hook:"A missed train, a stranger and a poem in the rain.", file:"", cover:"", soon:true},
    {id:"contract", title:"Midnight Contract", type:"Dark romance", hook:"One year. One rule: do not fall in love.", file:"", cover:"", soon:true}
  ]
};
/* ===== no need to edit below ===== */
(function(){
  var S = window.SITE, d = document, cur = d.body.dataset.story;
  d.documentElement.classList.add("js");
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  var me = S.stories.filter(function(x){return x.id===cur})[0];
  if(me){
    var t = d.querySelector("[data-story-type]"); if(t) t.textContent = me.type;
    var c = d.querySelector("[data-story-cover]");
    if(c){ if(me.cover) c.src = me.cover; else c.parentNode.remove(); }
  }
  d.querySelectorAll(".hub").forEach(function(a){a.href = S.hubUrl});
  function ad(a,i){
    var pic = a.img ? "<img src=\""+esc(a.img)+"\" alt=\""+esc(a.n)+"\" loading=\"lazy\">" : "<div class=\"ph\">Add photo</div>";
    return "<a class=\"card rv\" style=\"--d:"+(i*110)+"ms\" href=\""+esc(a.url)+"\" target=\"_blank\" rel=\"sponsored noopener\">"+pic+"<b>"+esc(a.n)+"</b></a>";
  }
  d.querySelectorAll("[data-ads]").forEach(function(sec){
    var items = sec.dataset.ads==="mid" ? S.ads.slice(0,3) : S.ads.slice(3,6);
    sec.innerHTML = "<h2 class=\"rv\">"+esc(sec.dataset.title)+"</h2><div class=\"grid\">"+items.map(ad).join("")+"</div><p class=\"fine\">Affiliate links. As an Amazon Associate I earn from qualifying purchases.</p>";
  });
  function card(s,i){
    var cover = s.cover ? "<img src=\""+esc(s.cover)+"\" alt=\"\" loading=\"lazy\">" : "<div class=\"fallback\">"+esc(s.title)+"</div>";
    var tag = s.soon ? "div" : "a", href = s.soon ? "" : " href=\""+esc(s.file)+"\"";
    return "<"+tag+" class=\"sc rv\""+href+" style=\"--d:"+(i*140)+"ms\"><div class=\"cv\">"+cover+(s.soon?"<i class=\"soon\">Coming soon</i>":"")+"</div><em>"+esc(s.type)+"</em><b>"+esc(s.title)+"</b><span>"+esc(s.hook)+"</span></"+tag+">";
  }
  var more = d.getElementById("more"), sp = S.sponsor;
  if(sp && sp.img && more){
    var sec = d.createElement("section"); sec.className = "spons rv";
    sec.innerHTML = "<small>"+esc(sp.label||"Sponsored")+"</small><a href=\""+esc(sp.url)+"\" target=\"_blank\" rel=\"sponsored noopener\"><img src=\""+esc(sp.img)+"\" alt=\""+esc(sp.alt||"Sponsored")+"\" loading=\"lazy\"></a>";
    more.parentNode.insertBefore(sec, more);
  }
  if(more){
    var list = S.stories.filter(function(x){return x.id!==cur});
    more.innerHTML = list.length ? "<h2 class=\"rv\">Keep reading</h2><div class=\"shelf\">"+list.map(card).join("")+"</div>" : "";
  }

  /* group <hr class="brk"> sections into larger pages with 1, 2... + Next page */
  var art = d.querySelector("article"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var perPage = Math.max(1, parseInt(S.pagesPerView, 10) || 2);
  if(art && art.querySelector("hr.brk")){
    var rawSections = [], curSec = d.createElement("div");
    rawSections.push(curSec);
    Array.prototype.slice.call(art.children).forEach(function(n){
      if(n.matches("hr.brk")){
        n.remove();
        curSec = d.createElement("div");
        rawSections.push(curSec);
      } else {
        curSec.appendChild(n);
      }
    });

    var pages = [];
    for(var s = 0; s < rawSections.length; s += perPage){
      var pg = d.createElement("div");
      pg.className = "page-chunk";
      rawSections.slice(s, s + perPage).forEach(function(secEl){
        while(secEl.firstChild) pg.appendChild(secEl.firstChild);
      });
      pages.push(pg);
    }

    art.innerHTML = "";
    pages.forEach(function(pg){ art.appendChild(pg); });

    var late = d.querySelectorAll(".others,.spons");
    late.forEach(function(x){ x.classList.remove("show"); x.classList.add("late"); });

    var pager = d.createElement("nav");
    pager.className = "pager";
    pager.setAttribute("aria-label", "Story pages");
    art.appendChild(pager);

    var activePage = 0;
    function renderPage(idx, scrollTop){
      activePage = Math.max(0, Math.min(pages.length - 1, idx));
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
  }

  d.querySelectorAll("article p").forEach(function(p){p.classList.add("rv")});
  var rv = d.querySelectorAll(".rv");
  if(window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    rv.forEach(function(x){io.observe(x)});
  } else rv.forEach(function(x){x.classList.add("in")});
  var bar = d.getElementById("bar");
  addEventListener("scroll", function(){
    var h = d.documentElement;
    if(bar) bar.style.width = (h.scrollTop / Math.max(1,h.scrollHeight-h.clientHeight) * 100) + "%";
  }, {passive:true});
})();
