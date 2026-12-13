/* ===== EDIT HERE: everything shared by all story pages ===== */
window.SITE = {
  hubUrl: "./",   // your dress hub page (change later to the full link)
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
  /* split a long story into short chunks at <hr class="brk"> */
  var art = d.querySelector("article"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(art && art.querySelector("hr.brk")){
    var chunks = [], box = d.createElement("div");
    box.className = "chunk";
    chunks.push(box);
    Array.prototype.slice.call(art.children).forEach(function(n){
      if(n.matches("hr.brk")){
        n.remove();
        box = d.createElement("div");
        box.className = "chunk";
        chunks.push(box);
      } else {
        box.appendChild(n);
      }
    });
    art.innerHTML = "";
    chunks.forEach(function(c, idx){
      if(idx === 0) c.classList.add("show");
      art.appendChild(c);
    });
    var late = d.querySelectorAll(".others,.spons");
    late.forEach(function(x){ x.classList.remove("show"); x.classList.add("late"); });
    var curIdx = 0, btn = null;
    function showNextBtn(){
      if(btn){ btn.remove(); btn = null; }
      if(curIdx >= chunks.length - 1){
        late.forEach(function(x){ x.classList.add("show"); });
        return;
      }
      btn = d.createElement("button");
      btn.type = "button";
      btn.className = "cont";
      btn.textContent = "Continue reading";
      btn.addEventListener("click", function(){
        curIdx++;
        var nx = chunks[curIdx];
        nx.classList.add("show");
        nx.querySelectorAll("p").forEach(function(p, k){
          p.style.setProperty("--d", Math.min(k, 8) * 90 + "ms");
          p.classList.add("in");
        });
        showNextBtn();
        nx.scrollIntoView({behavior: calm ? "auto" : "smooth", block: "start"});
      });
      chunks[curIdx].after(btn);
    }
    showNextBtn();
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