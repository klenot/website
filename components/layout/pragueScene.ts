// A 104-pixel-high panorama. Landmarks keep their proportions while the
// neighbourhoods between them fill the available width.
type Context = CanvasRenderingContext2D;
const { round, floor, sin, cos, abs, sqrt, min, max } = Math;
const night = "#101011", shadow = "#161623", slate = "#27273a", stone = "#635361";
const brass = "#c98c55", light = "#ffe4a0", copper = "#517679", red = "#b7563d";

function tools(c: Context) {
  function box(x: number,y: number,w: number,h: number,color: string) {
    c.fillStyle = color;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x: number,y: number,u: number,v: number,color: string) {
    const n = max(1,abs(u-x),abs(v-y));
    for (let i=0;i<=n;i++) box(x+(u-x)*i/n,y+(v-y)*i/n,1,1,color);
  }
  function spire(x: number,base: number,r: number,h: number,color=slate) {
    for (let i=0;i<h;i++) {
      const d = floor(i*r/h);
      box(x-d,base-h+i,2*d+1,1,color);
      if (d) box(x-d,base-h+i,1,1,stone);
    }
    box(x,base-h-2,1,2,brass);
  }
  return {box,line,spire};
}

function skyline(c: Context,w: number) {
  const {box,line,spire} = tools(c);
  let seed = 811;
  function rand(n: number) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return floor(n*seed/4294967296);
  }
  box(0,0,w,104,night);
  const sky = c.createLinearGradient(0,0,0,75);
  sky.addColorStop(0,night);
  sky.addColorStop(.31,"#1b1b2f");
  sky.addColorStop(.66,"#4c405e");
  sky.addColorStop(1,"#e48654");
  c.fillStyle = sky;
  c.fillRect(0,0,w,76);
  for (let i=0;i<w/5;i++) box(rand(w),5+rand(45),1,1,rand(3) ? "#8987a0" : light);
  const moon = round(w*.67);
  const moonY = w < 360 ? 29 : 19;
  for (let i=-7;i<=7;i++) {
    const d = round(sqrt(49-i*i));
    const cut = round(sqrt(max(0,49-(i+3)**2)));
    box(moon-d,moonY+i,min(2*d+1,4+d-cut),1,light);
  }
  for (let i=0;i<w/12;i++) {
    const x = rand(w), y = 33+rand(27);
    box(x,y,rand(32)+3,1,"#e3988e30");
    box(x+3,y-1,rand(13),1,"#eb998b24");
  }

  function windows(x: number,y: number,width: number,rows: number,step=3) {
    for (let j=0;j<rows;j++) for (let i=1;i<width-1;i+=step)
      box(x+i,y+j*4,1,2,[shadow,brass,shadow,light][rand(4)]);
  }
  function houses(from: number,to: number,baseline: number,far=false) {
    for (let x=from;x<to;) {
      const width = 6+rand(far?6:11), h = 6+rand(far?9:13), y = baseline-h;
      const roof = far ? "#483749" : [red,"#713841","#923f37","#d16b47"][rand(4)];
      box(x,y,width,h,far ? "#403748" : [stone,"#957060","#57485c","#746072"][rand(4)]);
      box(x+width-3,y,3,h,far ? "#332e41" : "#403249");
      for (let j=0;j<4;j++) box(x+j,y-j-1,width-2*j,1,roof);
      box(x+2,y-6,1,3,stone);
      if (!far) {
        box(x,y,width,1,"#e59b66");
        windows(x,y+2,width,floor(h/4));
      }
      x+=width;
    }
  }

  for (let x=0;x<w;x++) {
    const y = 59-13*cos(x/w*6.28)-3*sin(x*.038)-rand(2);
    box(x,y,1,76-y,"#312c40");
  }
  houses(0,w,77,true);
  if (w >= 340) {
    const hill = round(w*.055);
    // Petřín lookout above the tree line.
    for (const sign of [-1,1]) {
      line(hill+sign*5,48,hill+sign,26,stone);
      line(hill+sign*3,40,hill-sign*2,32,stone);
    }
    box(hill-4,38,9,2,slate);
    box(hill-3,26,7,3,slate);
    box(hill-2,27,5,1,brass);
    box(hill,20,1,6,stone);
  }

  // The cathedral and long palace on the Hradčany ridge.
  const castle = round(w*.19);
  box(0,49,castle+32,20,slate);
  box(castle-21,31,37,15,stone);
  for (let i=0;i<7;i++) box(castle-20+i,30-i,35-2*i,1,"#303449");
  for (let i=-17;i<16;i+=4) {
    box(castle+i,31,2,11,slate);
    box(castle+i+1,33,1,5,brass);
    spire(castle+i,32,1,5);
  }
  for (const x of [castle-16,castle-10]) {
    box(x-2,20,5,22,"#756473");
    box(x,22,1,7,shadow);
    spire(x,20,3,12);
    spire(x-2,23,1,6);
    spire(x+2,23,1,6);
  }
  const clock = castle+7;
  box(clock-3,21,7,22,"#907064");
  box(clock+1,22,3,20,stone);
  box(clock-2,24,4,4,light);
  box(clock,24,1,3,slate);
  box(clock-4,21,9,1,brass);
  spire(clock,21,5,6,copper);
  box(clock-1,12,3,5,copper);
  spire(clock,13,2,6,copper);
  box(castle-36,42,66,10,"#ad8063");
  box(castle-37,40,68,2,"#9f4834");
  windows(castle-36,43,66,2);
  houses(0,castle+22,69);

  // The twin black spires of Týn and the Žižkov transmitter.
  const tyn = round(w*.81);
  box(tyn-10,52,21,18,stone);
  spire(tyn,54,10,12);
  for (const x of [tyn-8,tyn+8]) {
    box(x-3,40,7,25,"#957868");
    box(x+1,40,3,25,stone);
    for (const dx of [-2,1]) box(x+dx,42,1,6,shadow);
    spire(x,41,5,20,shadow);
    for (const dx of [-3,3]) {
      spire(x+dx,40,2,10,shadow);
      spire(x+dx*.6,33,1,8,shadow);
    }
    box(x-4,40,9,1,brass);
  }
  const mast = round(w*.946);
  box(mast-3,37,2,26,stone);
  box(mast+2,32,2,34,stone);
  box(mast+2,14,1,24,"#a29392");
  for (const y of [34,43,51]) {
    box(mast-6,y,13,4,slate);
    box(mast-5,y+1,10,1,brass);
  }
  box(mast+2,13,1,1,"#ff5a48");
  houses(tyn-25,w,76);

  // Copper dome of St Nicholas.
  const dome = round(w*.315);
  box(dome-8,50,17,19,"#956e5f");
  windows(dome-8,52,17,2);
  for (let i=0;i<10;i++) {
    const r=round(8*sqrt(1-(i/10)**2));
    box(dome-r,49-i,2*r+1,1,copper);
    box(dome-r,49-i,2,1,"#8cb1a1");
  }
  box(dome-1,36,3,5,stone);
  spire(dome,37,3,6,copper);

  // Quays, water, and Charles Bridge. Cut the arches into the deck one column at a time.
  box(0,75,w,22,"#1a2435");
  for (let j=0;j<w;j++) box(rand(w),76+rand(21),rand(7)+1,1,"#344054");
  const left=round(w*.25),right=round(w*.74);
  const arches = max(5,round((right-left)/23)), span=(right-left)/arches;
  for (let x=left;x<right;x++) {
    const f = ((x-left)%span)/span*2-1;
    const h = 12-round(9*sqrt(max(0,1-f*f*1.35)));
    box(x,68,1,h,slate);
    box(x,68+h,1,1,"#8f6755");
  }
  box(left,68,right-left,1,brass);
  for (let i=0;i<=arches;i++) {
    const x=round(left+span*i);
    box(x-2,66,5,2,shadow);
    box(x-1,62,3,5,shadow);
    box(x,60,1,3,shadow);
    box(x+4,64,1,4,slate);
    box(x+4,63,1,2,light);
    box(x+3,62,3,4,"#ffad462c");
  }
  for (const x of [left,right]) {
    box(x-5,54,11,19,"#594954");
    box(x-2,65,5,8,shadow);
    windows(x-4,56,10,2);
    spire(x,55,7,12,shadow);
    spire(x-5,56,2,8,shadow);
    spire(x+5,56,2,8,shadow);
  }
  houses(0,left-12,79);
  houses(right+6,w,79);
  box(0,78,left,3,shadow);
  box(right,78,w-right,3,shadow);
  // Run the quayside paving and rails all the way to the viewport edge.
  box(0,97,w,7,"#353042");
  line(0,97,w,97,"#81605c");
  for (let x=0;x<w;x+=5) {
    box(x,98,4,2,rand(3) ? "#463b4b" : "#554656");
    box(x-2,101,4,2,rand(3) ? "#504352" : "#64515c");
  }
  line(0,103,w,103,"#796269");

}

export function createPrague(c: Context, front: Context) {
  const w = c.canvas.width;
  const still = document.createElement("canvas");
  still.width = w;
  still.height = c.canvas.height;
  const background = still.getContext("2d")!;
  skyline(background,w);
  const {box,line} = tools(front);
  const city = tools(c);

  function tram(x: number,t: number) {
    // Diamond pantograph and a little blue spark.
    line(x-9,88,x-15,84,stone);
    line(x-15,84,x-10,81,stone);
    line(x-10,81,x-5,84,stone);
    line(x-5,84,x-9,88,stone);
    box(x-14,81,9,1,"#a4a4b1");
    if (sin(t*12)>.95) box(x-9,80,2,2,"#b6f2ff");
    for (const axle of [-14,-10,10,14]) {
      box(x+axle-1,101,3,3,"#09090b");
      box(x+axle,102,1,1,"#9f9190");
    }
    box(x-19,87,38,2,"#75666a");
    box(x-21,89,42,12,"#cc3838");
    box(x-20,101,40,1,"#732a34");
    box(x-21,90,42,7,"#ffdfaa");
    for (let i=0;i<8;i++) {
      const col=x-20+i*5;
      box(col,91,4,5,"#293039");
      box(col,91,4,3,"#f5b667");
      if (i===1 || i===5) box(col,94,4,7,"#442c37");
      if (i%3===0) box(col+1,93,2,3,slate);
    }
    box(x-20,99,2,1,"#ff7662");
    box(x+19,98,2,2,light);
    box(x+21,97,5,4,"#ffe2a12b");
    box(x+21,98,2,2,"#fff1c280");
    box(x-2,99,4,1,"#fff2dc");
  }

  function cat(x: number,y: number,t: number) {
    const fur="#ff993d";
    box(x-4,y-4,7,4,fur);
    box(x,y-7,5,5,fur);
    box(x,y-8,1,1,fur);
    box(x+4,y-8,1,1,fur);
    box(x+1,y-5,1,1,night);
    box(x+4,y-5,1,1,night);
    box(x+2,y-3,3,1,"#fff0c1");
    box(x-2,y-4,1,2,"#ba552b");
    line(x-4,y-2,x-6,y-3,fur);
    line(x-6,y-3,x-6+round(sin(t*4)),y-6,fur);
  }

  return (time: number) => {
    c.drawImage(still,0,0);
    // Warm broken reflections and a few blinking stars.
    for (let i=0;i<w/14;i++) {
      const x = (i*139+17)%w;
      for (let j=0;j<7;j++) {
        const offset = sin(i*32+j*15+time*2)*2;
        city.box(x+offset,81+j*2,1+abs(offset),1,j<3 ? "#ebaa6988" : "#c47d604d");
      }
      if (sin(i*49+time*2.7)>.91) city.box(x,7+(i*19)%28,1,1,light);
    }
    // A little launch passes in front of the bridge, behind the tram.
    const boat = round(w+22-((time+7)%31)/31*(w+44));
    const deck = 87+round(sin(time*2)*.55);
    city.box(boat+8,deck+1,8,1,"#89889c");
    city.box(boat+14,deck+2,5,1,"#605f75");
    city.box(boat-10,deck-1,21,2,shadow);
    city.box(boat-8,deck+1,17,1,red);
    city.box(boat-6,deck-4,13,3,"#d1ada1");
    for (let i=-5;i<7;i+=3) city.box(boat+i,deck-3,2,2,light);
    city.box(boat-4,deck-6,5,2,slate);
    city.box(boat-3,deck-7,1,1,light);
    front.clearRect(0,0,w,front.canvas.height);
    const phase = ((time+1.6)%15)/15;
    const x = round(-30+(w+60)*phase);
    tram(x,time);

    // A very short trip for one fare-dodging passenger.
    const u = (phase-.23)/.48;
    const lift = max(0,min(1,(u-.34)*5));
    const escape = max(0,(u-.63)/.37)**2;
    const sx = x+6+round(escape*w*.38);
    const sy = round(46-65*(max(0,1-u/.28)**2+escape)+sin(time*4));
    if (u>.27 && u<.62) {
      const radius = min(9,round(90*min(u-.27,.62-u)));
      for (let y=sy+4;y<87;y++) {
        const d=round(radius*(y-sy)/(87-sy));
        box(sx-d,y,2*d+1,1,y%4===floor(time*13)%4 ? "#83fddd6b" : "#91ffda30");
      }
      for (let i=0;i<10;i++) box(sx+sin(i*33)*radius*.55,84-(i*13+time*16)%30,1,1,"#c0ffe3");
    }
    if (lift<1) cat(x+6,round(87-lift*(87-sy)),time);
    if (u>0 && u<1) {
      box(sx-6,sy-5,13,6,"#477887");
      box(sx-4,sy-7,9,2,"#89d7ca");
      box(sx-5,sy-4,2,2,"#c3fff4");
      if (lift===1) cat(sx,sy+1,time);
      box(sx-11,sy,23,3,"#827992");
      box(sx-8,sy+3,17,1,"#46455a");
      box(sx-9,sy-1,19,1,"#d4cbd0");
      for (let i=-2;i<=2;i++) box(sx+i*4,sy+1,2,1,(floor(time*8)+i)%3 ? "#fff6ae" : "#ff765f");
    }
  };
}
