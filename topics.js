const query = document.body.dataset.query;
const search = document.getElementById('search');
const status = document.getElementById('status');
const stories = document.getElementById('stories');
const refresh = document.getElementById('refresh');
const google = document.getElementById('google');
google.href = 'https://news.google.com/search?' + new URLSearchParams({q:query});
let articles = [];
function render(){
  const term = search.value.trim().toLowerCase();
  const list = articles.filter(item => item.title.toLowerCase().includes(term));
  stories.replaceChildren();
  for(const item of list){
    const card = document.createElement('article');
    card.className = 'story';
    const meta = document.createElement('small');
    const date = new Date(item.pubDate.replace(' ','T') + 'Z');
    meta.textContent = 'Google News' + (Number.isNaN(date.getTime()) ? '' : ' · ' + date.toLocaleDateString());
    const title = document.createElement('h3');
    title.textContent = item.title;
    const link = document.createElement('a');
    link.textContent = 'Read story ↗';
    link.href = item.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    card.append(meta,title,link);
    stories.append(card);
  }
  status.textContent = list.length ? list.length + ' stories' : 'No matching stories.';
}
async function load(){
  refresh.disabled = true;
  status.textContent = 'Loading headlines…';
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),15000);
  try {
    const feed = 'https://news.google.com/rss/search?' + new URLSearchParams({q:query+' when:7d',hl:'en-IN',gl:'IN',ceid:'IN:en'});
    const response = await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed),{signal:controller.signal});
    const data = await response.json();
    if(!response.ok || data.status !== 'ok' || !Array.isArray(data.items) || !data.items.length) throw new Error('Unavailable');
    articles = data.items.filter(x=>x.title && (String(x.link).startsWith('https://') || String(x.link).startsWith('http://'))).slice(0,15).map(x=>({...x,pubDate:String(x.pubDate||'')}));
    render();
  } catch {
    if(articles.length) { render(); status.textContent += ' · Showing previous headlines'; }
    else { status.textContent = 'Live feed is unavailable right now. Open a source below for news.'; }
  } finally {
    clearTimeout(timer);
    refresh.disabled = false;
  }
}
search.addEventListener('input',()=>{if(articles.length) render();});
refresh.addEventListener('click',load);
load();
