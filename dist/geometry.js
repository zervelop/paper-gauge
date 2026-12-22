(function (root) {
  'use strict';
  const MM = 72 / 25.4, PAGE = { w: 210, h: 297, margin: 10, footer: 16 };
  function layout(w, h, inset = null) {
    if (![w,h].every(v => Number.isFinite(v) && v >= 1))
      throw new Error('Enter a width and height of at least 1 mm.');
    if (w > 190 || h > 261)
      throw new Error('This does not fit on one A4 sheet. Maximum: 190 × 261 mm.');
    if (inset !== null && (!Number.isFinite(inset) || inset < 2 || inset * 2 >= Math.min(w,h)))
      throw new Error('Hole inset must be at least 2 mm and less than half the shorter side.');
    const x = (PAGE.w-w)/2, y = (PAGE.h-PAGE.footer-h)/2;
    const xs = inset === null ? [] : [x+inset,x+w-inset];
    const ys = inset === null ? [] : [y+inset,y+h-inset];
    return {w,h,x,y,holes:xs.flatMap(a=>ys.map(b=>[a,b]))};
  }
  function marks(g) {
    const a = [['rect',g.x,g.y,g.w,g.h]];
    for(const [x,y] of g.holes) a.push(['line',x-1.5,y,x+1.5,y],['line',x,y-1.5,x,y+1.5]);
    a.push(['line',55,282,155,282]);
    for(let i=0;i<=10;i++) a.push(['line',55+i*10,282,55+i*10,282-(i%5===0?4:2)]);
    return a;
  }
  function label(g) { return g.w+' x '+g.h+' mm | print at 100% / actual size'; }
  function footerLabels(g) {
    return [[55,276,"100 mm calibration bar"],[55,286,label(g)]];
  }
  function pdf(g) {
    const p = n => (n*MM).toFixed(4), Y = y => p(PAGE.h-y);
    const stream = ['0 G','0.55 w', ...marks(g).map(([k,x,y,u,v]) => k==='rect'
      ? [p(x), Y(y+v), p(u), p(v),'re S'].join(' ')
      : [p(x),Y(y),'m',p(u),Y(v),'l S'].join(' ')),
      ...footerLabels(g).map(([x,y,t])=>'BT /F1 8 Tf '+p(x)+' '+Y(y)+' Td ('+t+') Tj ET'),''].join('\n');
    const objects = ['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+p(PAGE.w)+' '+p(PAGE.h)+'] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
    let out='%PDF-1.4\n';
    const offsets=[0];
    objects.forEach((o,i)=>{offsets.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n';});
    const start=out.length;
    return out+'xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')
      +'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
  }
  const api={PAGE,layout,marks,label,footerLabels,pdf};
  if(typeof module==='object') module.exports=api; else root.Gauge=api;
})(globalThis);
