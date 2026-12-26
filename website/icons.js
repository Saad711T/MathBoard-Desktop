/* Original vector artwork: consistent shapes at every display scale. */
(() => {
  const paths={
    select:'<path d="m5 3 15 9-7 2-3 7z"/><path d="m13 14 5 6"/>',
    hand:'<path d="M8 12V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-4a2 2 0 0 1 4 0v8c0 5-3 7-7 7-3 0-5-2-6-4l-3-5a2 2 0 0 1 3-2l3 3"/>',
    smooth:'<path class="ink-fill" d="m10 5 7 7-5 8-9 1 1-9z"/><path d="m10 5 7 7-5 8-9 1 1-9zM15 3l6 6-4 3-7-7zM4 20l6-6"/><circle cx="11" cy="13" r="1.5"/><path d="M15 20q2-4 4-1t3-2"/>',
    pen:'<path class="ink-fill" d="m6 13 5 5 10-10-5-5z"/><path d="m6 13 5 5 10-10a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0zM6 13l-3 8 8-3M13 6l5 5M4 18l2 2"/>',
    pencil:'<path fill="#edc476" stroke="none" d="m5 14 5 5L20 9l-5-5z"/><path d="m5 14 5 5L21 8a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0zM5 14l-2 7 7-2M14 5l5 5M8 16l8-8"/>',
    marker:'<path fill="#f3cd68" stroke="none" d="m6 13 6 6L21 10l-6-6z"/><path d="m6 13 6 6L21 10l-6-6zM6 13l-2 4 3 3 5-1M4 17l-2 4h5M13 6l6 6"/>',
    eraser:'<path fill="#e7b7b4" stroke="none" d="m4 13 9-10 8 8-6 6z"/><path d="m4 13 9-10 8 8-10 10H7l-5-5zM8 9l9 8M11 21h10"/>',
    rect:'<rect x="4" y="5" width="16" height="14" rx="2"/>',
    ellipse:'<ellipse cx="12" cy="12" rx="8" ry="8"/>',
    line:'<path d="M5 19 19 5"/><circle cx="5" cy="19" r="1"/><circle cx="19" cy="5" r="1"/>',
    arrow:'<path d="M4 20 20 4M10 4h10v10"/>',
    text:'<path d="M4 6V4h16v2M12 4v16M8 20h8"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
    moon:'<path d="M20.5 13.5A8.7 8.7 0 0 1 10.5 3 9 9 0 1 0 20.5 13.5Z"/>',
    undo:'<path d="m8 5-5 5 5 5M3 10h11a6 6 0 0 1 0 12"/>',
    redo:'<path d="m16 5 5 5-5 5M21 10H10a6 6 0 0 0 0 12"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    minus:'<path d="M5 12h14"/>',
    fit:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
    settings:'<path d="M4 6h16M4 12h16M4 18h16"/><rect x="7" y="4" width="3" height="4" rx="1"/><rect x="14" y="10" width="3" height="4" rx="1"/><rect x="8" y="16" width="3" height="4" rx="1"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const svg=name=>`<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  const names={select:'Select',hand:'Hand',smooth:'Smooth',pen:'Pen',pencil:'Pencil',marker:'Highlight',eraser:'Eraser',rect:'Rectangle',ellipse:'Ellipse',line:'Line',arrow:'Arrow',text:'Text'};
  document.querySelectorAll('[data-tool]').forEach(button=>{const name=button.dataset.tool;button.innerHTML=svg(name)+`<span class="tool-label">${names[name]}</span>`;});
  document.getElementById('image').innerHTML=svg('image')+'<span class="tool-label">Image</span>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
  for(const [id,name] of Object.entries({undo:'undo',redo:'redo','zoom-in':'plus','zoom-out':'minus',fit:'fit',settings:'settings'}))document.getElementById(id).innerHTML=svg(name);
  document.getElementById('export').innerHTML='Export '+svg('download');
  document.querySelector('#export-dialog [aria-label="Close"]').innerHTML=svg('close');
})();
