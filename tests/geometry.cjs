'use strict';
const assert = require('node:assert/strict');
const G = require('../dist/geometry.js');
const pt = n => (n*72/25.4).toFixed(4);
for(const [w,h,inset] of [[190,261,8],[70.5,40,8],[1,1,null],[189.99999999999997,260.99999999999994,null]]) {
  const g=G.layout(w,h,inset);
  assert(g.x>=10 && g.y>=10 && g.y+g.h<=271);
  const labels=G.footerLabels(g);
  assert.deepEqual(labels.map(l=>l.slice(0,2)),[[55,276],[55,286]]);
  // Conservative 3 mm upper and 1 mm lower text extents at 8 pt.
  assert(labels[0][1]-3>=g.y+g.h);
  assert(labels[0][1]+1<278);
  assert(labels[1][1]-3>=282);
  assert(labels[1][1]+1<=G.PAGE.h-10);
  const pdf=G.pdf(g);
  assert(pdf.includes('/Count 1'));
  assert(pdf.includes('/MediaBox [0 0 '+pt(210)+' '+pt(297)+']'));
  for(const [x,y,t] of labels) assert(pdf.includes('BT /F1 8 Tf '+pt(x)+' '+pt(297-y)+' Td ('+t+') Tj ET'));
  assert(G.marks(g).some(m=>JSON.stringify(m)===JSON.stringify(['line',55,282,155,282])));
}
assert.throws(()=>G.layout(190.1,261));
assert.throws(()=>G.layout(190,261.1));
assert.throws(()=>G.layout(20,20,10));
console.log('PASS: maximum-size and decimal A4 geometry, footer extents, calibration bar, invalid bounds');
