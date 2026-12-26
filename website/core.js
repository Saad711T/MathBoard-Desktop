/* Shared scene model. No network, platform APIs or third-party runtime code. */
(() => {
  'use strict';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const paper = scene => scene.theme === 'dark' ? '#000000' : 'white';
  // Midpoint quadratics share tangents at their joins. The same path is used
  // on screen and in every export, including tiny taps and two-point strokes.
  function smoothPath(points) {
    const first=points[0];
    if(points.length===1)return `M${first.x} ${first.y} l.001 0`;
    let path=`M${first.x} ${first.y}`;
    for(let i=1;i<points.length-1;i++) {
      const p=points[i],next=points[i+1];
      path+=` Q${p.x} ${p.y} ${(p.x+next.x)/2} ${(p.y+next.y)/2}`;
    }
    const last=points.at(-1);
    return path+` L${last.x} ${last.y}`;
  }
  function bounds(o) {
    if (o.points) { const xs=o.points.map(p=>p.x),ys=o.points.map(p=>p.y); const m=o.size/2; return {x:Math.min(...xs)-m,y:Math.min(...ys)-m,w:Math.max(...xs)-Math.min(...xs)+2*m,h:Math.max(...ys)-Math.min(...ys)+2*m}; }
    const pad=['rect','ellipse','line','arrow'].includes(o.type)?o.size*3:0;
    return {x:Math.min(o.x,o.x+o.w)-pad,y:Math.min(o.y,o.y+o.h)-pad,w:Math.abs(o.w)+pad*2,h:Math.abs(o.h)+pad*2};
  }
  function extent(objects) {
    if (!objects.length) return {x:0,y:0,w:1200,h:800};
    const b=objects.map(bounds),x=Math.min(...b.map(v=>v.x))-32,y=Math.min(...b.map(v=>v.y))-32;
    return {x,y,w:Math.max(1,Math.max(...b.map(v=>v.x+v.w))-x+32),h:Math.max(1,Math.max(...b.map(v=>v.y+v.h))-y+32)};
  }
  function arrow(o) { const a=Math.atan2(o.h,o.w),d=Math.max(12,o.size*4),x=o.x+o.w,y=o.y+o.h; return [{x:x-d*Math.cos(a-.5),y:y-d*Math.sin(a-.5)},{x,y},{x:x-d*Math.cos(a+.5),y:y-d*Math.sin(a+.5)}]; }
  function draw(ctx,o,images) {
    ctx.save();ctx.globalAlpha=o.opacity;ctx.strokeStyle=o.color;ctx.fillStyle=o.color;ctx.lineWidth=o.size;ctx.lineCap='round';ctx.lineJoin='round';
    if(o.points){
      if(o.type==='smooth'){ctx.stroke(new Path2D(smoothPath(o.points)));}
      else if(o.type==='marker'){ctx.beginPath();o.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(o.points.length===1){ctx.lineTo(o.points[0].x+.01,o.points[0].y);}ctx.stroke();}
      else {o.points.forEach((p,i)=>{const prev=o.points[Math.max(0,i-1)];ctx.lineWidth=o.size*(.35+.65*(p.p??.7));ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(p.x+.001,p.y);ctx.stroke();});}
    } else if(o.type==='image'){const image=images.get(o.src);if(image)ctx.drawImage(image,o.x,o.y,o.w,o.h);}
    else if(o.type==='text'){ctx.font=`${o.fontSize}px "Segoe UI", Arial, sans-serif`;ctx.textBaseline='top';o.text.split('\n').forEach((line,i)=>ctx.fillText(line,o.x,o.y+i*o.fontSize*1.3));}
    else {ctx.beginPath();if(o.type==='rect')ctx.rect(o.x,o.y,o.w,o.h);else if(o.type==='ellipse')ctx.ellipse(o.x+o.w/2,o.y+o.h/2,Math.abs(o.w/2),Math.abs(o.h/2),0,0,Math.PI*2);else {ctx.moveTo(o.x,o.y);ctx.lineTo(o.x+o.w,o.y+o.h);if(o.type==='arrow'){const p=arrow(o);ctx.moveTo(p[0].x,p[0].y);ctx.lineTo(p[1].x,p[1].y);ctx.lineTo(p[2].x,p[2].y);}}ctx.stroke();}ctx.restore();
  }
  function svg(scene) {
    const b=extent(scene.objects);
    const body=scene.objects.map(o=>{
      const common=`stroke="${o.color}" stroke-width="${o.size}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
      let s='';
      if(o.type==='smooth')return `<path d="${smoothPath(o.points)}" ${common} opacity="${o.opacity}"/>`;
      if(o.points){if(o.type==='marker'){const points=o.points.length===1?[o.points[0],{...o.points[0],x:o.points[0].x+.01}]:o.points;s=`<polyline points="${points.map(p=>`${p.x},${p.y}`).join(' ')}" ${common}/>`;}else s=o.points.map((p,i)=>{const q=o.points[Math.max(0,i-1)];return `<path d="M${q.x} ${q.y} L${p.x+.001} ${p.y}" stroke="${o.color}" stroke-width="${o.size*(.35+.65*(p.p??.7))}" stroke-linecap="round"/>`;}).join('');}
      else if(o.type==='image')s=`<image href="${o.src}" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/>`;
      else if(o.type==='text')s=`<text x="${o.x}" y="${o.y}" font-family="Segoe UI,Arial,sans-serif" font-size="${o.fontSize}" fill="${o.color}" dominant-baseline="text-before-edge">${o.text.split('\n').map((l,i)=>`<tspan x="${o.x}" dy="${i?o.fontSize*1.3:0}">${escape(l)}</tspan>`).join('')}</text>`;
      else if(o.type==='rect')s=`<rect x="${Math.min(o.x,o.x+o.w)}" y="${Math.min(o.y,o.y+o.h)}" width="${Math.abs(o.w)}" height="${Math.abs(o.h)}" ${common}/>`;
      else if(o.type==='ellipse')s=`<ellipse cx="${o.x+o.w/2}" cy="${o.y+o.h/2}" rx="${Math.abs(o.w/2)}" ry="${Math.abs(o.h/2)}" ${common}/>`;
      else {s=`<path d="M${o.x} ${o.y} l${o.w} ${o.h}" ${common}/>`;if(o.type==='arrow')s+=`<polyline points="${arrow(o).map(p=>`${p.x},${p.y}`).join(' ')}" ${common}/>`;}
      return `<g opacity="${o.opacity}">${s}</g>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${b.w}" height="${b.h}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}">${scene.background?`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${paper(scene)}"/>`:''}${body}</svg>`;
  }
  function validate(value) {
    if(!value||value.version!==1||!Array.isArray(value.objects)||value.objects.length>10000||typeof value.background!=='boolean')throw Error('Invalid or unsupported project.');
    let points=0;
    const num=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1e7;
    const objects=value.objects.map(o=>{
      if(!['smooth','pen','pencil','marker','rect','ellipse','line','arrow','text','image'].includes(o.type)||!/^#[0-9a-f]{6}$/i.test(o.color)||!num(o.size)||o.size<=0||o.size>200||!num(o.opacity)||o.opacity<0||o.opacity>1)throw Error('Invalid drawing object.');
      const clean={type:o.type,color:o.color,size:o.size,opacity:o.opacity};
      if(['smooth','pen','pencil','marker'].includes(o.type)){if(!Array.isArray(o.points)||!o.points.length||o.points.length>20000||(points+=o.points.length)>150000)throw Error('Project has too many points.');clean.points=o.points.map(p=>{if(!num(p.x)||!num(p.y)||!num(p.p)||p.p<0||p.p>1)throw Error('Invalid pen point.');return {x:p.x,y:p.y,p:p.p};});}
      else {if(![o.x,o.y,o.w,o.h].every(num))throw Error('Invalid object dimensions.');Object.assign(clean,{x:o.x,y:o.y,w:o.w,h:o.h});
        if(o.type==='image'){if(typeof o.src!=='string'||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(o.src)||o.src.length>24000000||o.w<=0||o.h<=0)throw Error('Invalid embedded image.');clean.src=o.src;}
        if(o.type==='text'){if(typeof o.text!=='string'||o.text.length>2000||!num(o.fontSize)||o.fontSize<8||o.fontSize>300)throw Error('Invalid text.');clean.text=o.text;clean.fontSize=o.fontSize;}}
      return clean;
    });return {version:1,title:String(value.title||'Untitled board').slice(0,80),background:value.background,theme:value.theme==='dark'?'dark':'light',objects};
  }
  // One-page PDF with a JPEG image stream; byte offsets are calculated exactly.
  function pdf(jpeg,width,height) {
    const encode=s=>new TextEncoder().encode(s),parts=[];let length=0;const offsets=[0];
    const add=data=>{const bytes=typeof data==='string'?encode(data):data;parts.push(bytes);length+=bytes.length;};
    const scale=Math.min(1,14400/Math.max(width,height)),w=width*scale,h=height*scale;
    add('%PDF-1.4\n');
    const obj=(n,content)=>{offsets[n]=length;add(`${n} 0 obj\n${content}\nendobj\n`);};
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    offsets[4]=length;add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);add(jpeg);add('\nendstream\nendobj\n');
    const stream=`q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;obj(5,`<< /Length ${encode(stream).length} >>\nstream\n${stream}\nendstream`);
    const xref=length;add(`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts,{type:'application/pdf'});
  }
  globalThis.BoardCore={clamp,bounds,extent,draw,svg,validate,pdf,paper,smoothPath};
})();
