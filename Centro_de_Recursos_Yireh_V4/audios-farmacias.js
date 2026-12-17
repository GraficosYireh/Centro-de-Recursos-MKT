/* Biblioteca de audio. No modifica las funciones del portal principal. */
(() => {
  'use strict';
  const input=document.getElementById('audio-search');
  const grid=document.getElementById('audio-grid');
  const count=document.getElementById('audio-count');
  if(!input || !grid || !count) return;
  const items=Array.isArray(window.AUDIOS_FARMACIAS) ? window.AUDIOS_FARMACIAS : [];
  const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-MX').trim();
  const make=(tag,cls,txt)=>{
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(txt!==undefined)n.textContent=txt;
    return n;
  };
  const time=sec=>{
    if(!Number.isFinite(sec))return '--:--';
    const min=Math.floor(sec/60), seconds=Math.floor(sec%60);
    return String(min).padStart(2,'0')+':'+String(seconds).padStart(2,'0');
  };
  const extension=filename=>(String(filename).split('?')[0].split('.').pop()||'Audio').toUpperCase();
  const noAudio=(searching=false)=>{
    const box=make('div','audio-empty');
    const symbol=make('span','audio-empty-icon','♫'); symbol.setAttribute('aria-hidden','true');
    box.append(symbol,make('h3','',searching?'No encontramos coincidencias':'Todavía no hay audios publicados'),make('p','',searching?'Prueba otra palabra o destinatario.':'Cuando Marketing agregue archivos al catálogo, aparecerán aquí automáticamente con su reproductor y descarga.'));
    return box;
  };
  const cardFor=item=>{
    const article=make('article','audio-card');
    const top=make('div','audio-card-top');
    const graphic=make('span','audio-card-icon','♫');graphic.setAttribute('aria-hidden','true');
    const info=make('div','audio-card-heading');
    info.append(make('h3','',item.titulo),make('p','',item.descripcion||'Sin descripción'));
    top.append(graphic,info);article.append(top);
    const recipient=make('p','audio-recipient');
    recipient.append(make('strong','', 'Dirigido a: '),document.createTextNode(item.destinatario||'No especificado'));
    article.append(recipient);
    const url=String(item.archivo||'').trim();
    if(!url){
      const note=make('div','audio-pending','Audio pendiente de publicación');
      article.append(note);return article;
    }
    const playbox=make('div','audio-player-wrap');
    const audio=document.createElement('audio');
    audio.controls=true;audio.preload='metadata';audio.src=url;
    audio.setAttribute('aria-label','Reproducir '+item.titulo);
    const duration=make('span','audio-duration','Duración: --:--');
    audio.addEventListener('loadedmetadata',()=>{duration.textContent='Duración: '+time(audio.duration);});
    audio.addEventListener('play',()=>{
      document.querySelectorAll('#audio-grid audio').forEach(other=>{
        if(other!==audio && !other.paused)other.pause();
      });
    });
    const footer=make('div','audio-card-bottom');
    const left=make('span','audio-filetype',extension(url)+' · Archivo original');
    const download=make('a','button audio-download','↓ Descargar audio');
    download.href=url;download.download=url.split('/').pop().split('?')[0]||'audio';
    download.setAttribute('aria-label','Descargar '+item.titulo);
    footer.append(left,download);
    audio.addEventListener('error',()=>{
      duration.textContent='Archivo no disponible. Verifica la ruta.';
      download.classList.add('audio-download-disabled');
      download.setAttribute('aria-disabled','true');
      download.addEventListener('click',event=>event.preventDefault());
    },{once:true});
    playbox.append(audio,duration);article.append(playbox,footer);
    return article;
  };
  function render(){
    const query=norm(input.value);
    const matches=items.filter(x=>{
      const title=String(x?.titulo||'').trim();
      return title && norm([title,x.descripcion,x.destinatario].join(' ')).includes(query);
    }).sort((a,b)=>String(a.titulo).localeCompare(String(b.titulo),'es',{sensitivity:'base'}));
    // Pausa reproductores antes de reconstruir las tarjetas.
    grid.querySelectorAll('audio').forEach(audio=>audio.pause());
    grid.replaceChildren();
    count.textContent=`${matches.length} audio${matches.length===1?'':'s'} ${query?'encontrados':'registrados'} · Orden alfabético`;
    if(matches.length===0){grid.append(noAudio(Boolean(query)));return;}
    for(const item of matches)grid.append(cardFor(item));
  }
  input.addEventListener('input',render);
  render();
})();
