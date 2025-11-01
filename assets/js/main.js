// improved main.js
document.addEventListener('DOMContentLoaded', ()=>{
  // mobile nav toggle
  const btn = document.getElementById('mobileToggle');
  const nav = document.querySelector('.nav');
  if(btn) btn.addEventListener('click', ()=>{
    if(nav.style.display === 'flex') nav.style.display = '';
    else nav.style.display = 'flex';
  });

  // active nav on scroll & smooth behavior for hash links
  const links = document.querySelectorAll('.nav a');
  function setActiveFromHash(){
    links.forEach(a => a.classList.remove('active'));
    const hash = location.pathname.split('/').pop() || 'index.html';
    links.forEach(a => {
      const href = a.getAttribute('href');
      if(href === hash) a.classList.add('active');
    });
  }
  setActiveFromHash();

  // dark mode toggle
  const modeBtn = document.getElementById('modeToggle');
  if(modeBtn){
    const saved = localStorage.getItem('prosite:dark');
    if(saved === '1') document.body.classList.add('dark');
    modeBtn.addEventListener('click', ()=>{
      document.body.classList.toggle('dark');
      localStorage.setItem('prosite:dark', document.body.classList.contains('dark') ? '1':'0');
    });
  }

  // portfolio modal (works for all .thumb)
  const modal = document.getElementById('portfolioModal');
  const modalContent = document.getElementById('modalContent');
  document.querySelectorAll('.thumb').forEach(t=>{
    t.addEventListener('click', ()=>{
      const title = t.getAttribute('data-title') || 'Project';
      const desc = t.getAttribute('data-desc') || '';
      const img = t.querySelector('img')?.getAttribute('src') || '';
      modalContent.innerHTML = `<h3>${title}</h3><p class="small">${desc}</p><div style="margin-top:12px"><img src="${img}" alt="${title}" style="max-width:100%;border-radius:8px"/></div>`;
      modal.style.display = 'flex';
    });
  });
  if(modal) modal.addEventListener('click', (e)=>{ if(e.target === modal || e.target.closest('.close')) modal.style.display = 'none'; });

  // testimonials slider basic
  const wrap = document.getElementById('testWrap');
  if(wrap){
    let pos = 0;
    const next = document.getElementById('nextTest');
    const prev = document.getElementById('prevTest');
    function update(){ wrap.style.transform = `translateX(${pos}px)`; }
    if(next) next.addEventListener('click', ()=>{ pos -= 340; if(pos < - (wrap.scrollWidth - wrap.clientWidth)) pos = 0; update(); });
    if(prev) prev.addEventListener('click', ()=>{ pos += 340; if(pos > 0) pos = 0; update(); });
  }

  // Contact form: save to localStorage as a backup so messages persist (admin page can view)
  const contactForm = document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', (e)=>{
      // allow default to FormSubmit if action is configured. Also save to local storage
      const data = {
        name: contactForm.name?.value || '',
        email: contactForm.email?.value || '',
        body: contactForm.body?.value || '',
        time: new Date().toISOString()
      };
      const msgs = JSON.parse(localStorage.getItem('prosite:messages') || '[]');
      msgs.unshift(data);
      localStorage.setItem('prosite:messages', JSON.stringify(msgs));
      // show thanks message in page
      alert('Message saved locally — if you configured FormSubmit it will also be sent. Replace action in form with your endpoint to enable email sending.');
      // allow form to continue (redirect to FormSubmit success page) - keep default behavior
    });
  }

  // Admin page: load messages from localStorage if present
  const adminList = document.getElementById('adminMessages');
  if(adminList){
    const msgs = JSON.parse(localStorage.getItem('prosite:messages') || '[]');
    if(msgs.length === 0){
      adminList.innerHTML = '<div class="small">No messages saved yet. Submit the contact form to create sample data.</div>';
    } else {
      adminList.innerHTML = msgs.map(m=>`<div class="card" style="margin-bottom:8px"><strong>${m.name} — ${m.email}</strong><div class="small">${m.time}</div><p>${m.body}</p></div>`).join('');
    }
  }

  // Blog: load posts.json into list if blog list exists
  const postsList = document.getElementById('postsList');
  if(postsList){
    fetch('assets/data/posts.json').then(r=>r.json()).then(posts=>{
      posts.forEach(p=>{
        const el = document.createElement('article');
        el.className = 'card';
        el.innerHTML = `<h3>${p.title}</h3><div class="small">${p.date} — ${p.excerpt}</div><p style="margin-top:8px"><a href="post.html?id=${encodeURIComponent(p.id)}" class="small">Read →</a></p>`;
        postsList.appendChild(el);
      });
    }).catch(()=>{ postsList.innerHTML = '<div class="small">Failed to load posts.json</div>'; });
  }

  // Post page: if there's a postId param, load and display
  const postWrap = document.getElementById('postContent');
  if(postWrap){
    const q = new URLSearchParams(location.search);
    const id = q.get('id');
    if(id){
      fetch('assets/data/posts.json').then(r=>r.json()).then(posts=>{
        const post = posts.find(p=>p.id === id);
        if(post){
          postWrap.innerHTML = `<h1>${post.title}</h1><div class="small">${post.date}</div><div style="margin-top:12px">${post.html}</div>`;
        } else { postWrap.innerHTML = '<div class="small">Post not found</div>'; }
      });
    } else {
      postWrap.innerHTML = '<div class="small">No post id provided</div>';
    }
  }

  // Markdown demo: live render using a small parser
  const mdIn = document.getElementById('mdInput');
  const preview = document.getElementById('preview');
  const renderBtn = document.getElementById('renderBtn');
  const exportBtn = document.getElementById('exportBtn');
  function simpleMdToHtml(md){
    // very small markdown transform: headings, bold, italics, links, paragraphs, line breaks, code blocks, lists
    // code blocks
    md = md.replace(/```([\s\S]*?)```/g, function(m){ return '<pre><code>'+escapeHtml(m.slice(3,-3))+'</code></pre>'; });
    // headings
    md = md.replace(/^###### (.*$)/gm,'<h6>$1</h6>').replace(/^##### (.*$)/gm,'<h5>$1</h5>').replace(/^#### (.*$)/gm,'<h4>$1</h4>').replace(/^### (.*$)/gm,'<h3>$1</h3>').replace(/^## (.*$)/gm,'<h2>$1</h2>').replace(/^# (.*$)/gm,'<h1>$1</h1>');
    // bold/italic
    md = md.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*(.*?)\*/g,'<em>$1</em>');
    // links [text](url)
    md = md.replace(/\[(.*?)\]\((.*?)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    // unordered lists
    md = md.replace(/(^|\n)\s*- (.*)/g,'$1<li>$2</li>');
    md = md.replace(/(<li>.*<\/li>)/g,function(m){ return '<ul>'+m+'</ul>'; });
    // paragraphs (double newlines)
    md = md.replace(/\n\n+/g,'</p><p>');
    // single line breaks
    md = md.replace(/\n/g,'<br/>');
    return '<div style="padding:20px;max-width:900px;margin:0 auto"><p>'+md+'</p></div>';
  }
  function escapeHtml(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  if(renderBtn && mdIn && preview){
    renderBtn.addEventListener('click', ()=>{
      const src = simpleMdToHtml(mdIn.value);
      preview.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Slides</title><style>body{font-family:Inter,Arial;color:#022;background:#fff;padding:24px}section{min-height:100vh;display:flex;align-items:center}</style></head><body>'+src+'</body></html>';
    });
  }
  if(exportBtn && mdIn){
    exportBtn.addEventListener('click', ()=>{
      const src = simpleMdToHtml(mdIn.value);
      const blob = new Blob(['<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Slides</title></head><body>'+src+'</body></html>'], {type:'text/html'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'slides.html'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    });
  }

}); // DOMContentLoaded end
