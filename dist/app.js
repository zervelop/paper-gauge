'use strict';
const $ = id => document.getElementById(id);
const form=$('form'), sheet=$('sheet'), button=$('download');
const svgNS='http://www.w3.org/2000/svg';
function draw(kind, attrs, body) {
  const node=document.createElementNS(svgNS,kind);
  for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  if(body) node.textContent=body;
  sheet.append(node);
}
let current;
function render() {
  $('inset-row').hidden=!$('holes').checked;
  $('inset').disabled=!$('holes').checked;
  sheet.replaceChildren();
  try {
    current=Gauge.layout($('width').valueAsNumber,$('height').valueAsNumber,$('holes').checked?$('inset').valueAsNumber:null);
    $('error').textContent='';
    sheet.setAttribute('aria-label','A4 template: '+current.w+' by '+current.h+' millimetres, '+current.holes.length+' screw-hole centres and a 100 millimetre calibration bar.');
    draw('rect',{x:10,y:10,width:190,height:277,fill:'none',stroke:'#ccd5cb','stroke-width':.22,'stroke-dasharray':'1 2'});
    for (const [kind,x,y,u,v] of Gauge.marks(current)) {
      const pos=kind==='rect'?{x,y,width:u,height:v,fill:'#edf2ea'}:{x1:x,y1:y,x2:u,y2:v};
      draw(kind,{...pos,stroke:'#263c32','stroke-width':.35});
    }
    const style={'font-size':3,fill:'#263c32','font-family':'sans-serif'};
    draw('text',{...style,x:55,y:287},'100 mm calibration bar');
    draw('text',{...style,x:55,y:291},Gauge.label(current));
  } catch (err) {
    current=null;
    $('error').textContent=err.message;
    sheet.setAttribute('aria-label','No valid template');
    draw('text',{x:105,y:145,'text-anchor':'middle','font-size':5,fill:'#505f55'},'Template will appear here');
  }
  button.disabled=!current;
}
form.addEventListener('input',render);
form.addEventListener('submit',e=>{
  e.preventDefault();
  render();
  if(!current) return;
  const url=URL.createObjectURL(new Blob([Gauge.pdf(current)],{type:'application/pdf'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='paper-gauge-'+current.w+'x'+current.h+'mm.pdf';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
render();
