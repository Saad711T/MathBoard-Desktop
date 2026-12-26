const {test,expect}=require('@playwright/test');
require('../website/core.js');
test('single-point markers export and oversized strokes are rejected',()=>{
  const object={type:'marker',color:'#6955db',size:16,opacity:.28,points:[{x:12,y:15,p:.75}]};
  const scene={version:1,title:'Test',background:true,objects:[object]};
  expect(BoardCore.svg(scene)).toContain('12,15 12.01,15');
  expect(()=>BoardCore.validate({...scene,objects:[{...object,points:Array.from({length:20001},()=>({x:0,y:0,p:1}))}]})).toThrow();
});
test('PDF cross-reference offsets point to exact object boundaries',async()=>{
  const blob=BoardCore.pdf(new Uint8Array([255,216,255,217]),100,50);
  const buffer=Buffer.from(await blob.arrayBuffer()),text=buffer.toString('latin1');
  const xref=Number(/startxref\n(\d+)/.exec(text)[1]);expect(text.slice(xref,xref+4)).toBe('xref');
  const offsets=[...text.slice(xref).matchAll(/(\d{10}) 00000 n/g)].map(m=>Number(m[1]));
  expect(offsets).toHaveLength(5);offsets.forEach((offset,i)=>expect(text.slice(offset,offset+7)).toBe(`${i+1} 0 obj`));
});
