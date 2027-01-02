// Four folded pockets share their rim points. The two pairs open in turn.
(() => {
  const cover = document.querySelector("#fortune");
  const label = cover.querySelector(".fortuneLabel");
  const value = label.querySelector("span");
  const canvas = cover.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inks = [
    ["#ff9280", "#ce4653", "#783445"],
    ["#72dfcb", "#279eaa", "#13556b"],
    ["#84baff", "#4367c5", "#283e86"],
    ["#ffda78", "#e99038", "#994329"],
  ];
  const stamps = symbols.slice(0,4).map(key => paperIcons[key].map(d => new Path2D(d)));
  const smooth = t => (t = Math.max(0, Math.min(1,t)), t*t*(3-2*t));
  function face(a,b,c,color) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.lineTo(...c);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#fff6d977";
    ctx.lineWidth = .007;
    ctx.stroke();
  }

  function draw(time, exit) {
    const w = cover.clientWidth, h = cover.clientHeight;
    const dpi = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w*dpi) || canvas.height !== Math.round(h*dpi)) {
      canvas.width = Math.round(w*dpi);
      canvas.height = Math.round(h*dpi);
    }
    ctx.setTransform(dpi,0,0,dpi,0,0);
    ctx.clearRect(0,0,w,h);
    const flat = smooth(exit/.5), grow = smooth((exit-.35)/.65);
    const fold = 1-flat, swing = Math.sin(time*Math.PI/720);
    const xGap = Math.max(0,swing)*fold, yGap = Math.max(0,-swing)*fold;
    const size = Math.min(w,h,800)*.174;
    const scale = size*(1+flat*.15) + grow*Math.max(w,h)*.64;
    ctx.translate(w/2,h*(.46+.04*flat));
    ctx.scale(scale,scale);
    ctx.save();
    ctx.globalAlpha = fold;
    ctx.strokeStyle = "#ffdf993d";
    ctx.lineWidth = .005;
    ctx.beginPath();
    ctx.arc(0,0,1.37,0,Math.PI*2);
    ctx.stroke();
    for (let i=0;i<16;i++) {
      ctx.rotate(Math.PI/8);
      const r = i%4 ? .018 : .05;
      ctx.fillStyle = "#ffe5a6";
      ctx.fillRect(1.37-r,-r/2,r*2,r);
    }
    ctx.restore();

    // Oblique projection brings the front pair over the inner creases.
    const angle = fold*(.31+.07*swing);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const point = (x,y,z) => [x*cos-y*sin,(x*sin+y*cos)*(1-.17*fold)-z+.19*fold];
    const center = point(0,0,0);
    const pockets = [];
    for (const y of [-1,1]) for (const x of [-1,1]) {
      const i = pockets.length;
      const X = x*(1-.19*fold+.21*xGap), Y = y*(1-.19*fold+.21*yGap);
      const corner = point(X,Y,0);
      const a = point(X,0,.19*fold), b = point(0,Y,.19*fold);
      const tip = point(x*(.13*fold+.49*xGap),y*(.13*fold+.49*yGap),(.52+.12*y)*fold);
      pockets.push({i,corner,a,b,tip});
      face(center,a,tip,inks[i][2]);
      face(center,b,tip,inks[i][2]);
    }
    for (const {i,corner,a,b,tip} of pockets) {
      const [light,dark] = inks[i];
      face(corner,a,tip,i%2 ? dark : light);
      face(corner,b,tip,i%2 ? light : dark);
      // Keep the rear stamps on the wider visible face as the pocket tilts.
      const area = p => Math.abs((corner[0]-tip[0])*(p[1]-tip[1]) -
        (corner[1]-tip[1])*(p[0]-tip[0]));
      const weight = i < 2 ? area(a)**3 / (area(a)**3 + area(b)**3 || 1) : .5;
      const [cx,cy] = corner.map((v,k) =>
        (v + tip[k] + weight*a[k] + (1-weight)*b[k])/3);
      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(angle);
      ctx.scale(.014,.014*(1-(i<2 ? .35 : .08)*fold));
      ctx.translate(-12,-12);
      ctx.fillStyle = "#fff6ce";
      ctx.fill(stamps[i][0]);
      ctx.fillStyle = "#72335145";
      ctx.fill(stamps[i][1]);
      ctx.restore();
    }
    label.style.opacity = 1-smooth(exit/.28);
    if (grow) {
      const r = grow*(w+h)*.51;
      const x = w/2, y = h/2;
      cover.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,
        ${x}px ${y-r}px,${x+r}px ${y}px,${x}px ${y+r}px,${x-r}px ${y}px,${x}px ${y-r}px)`;
    }
  }

  function decode(path) {
    const img = new Image();
    img.src = globalThis.embedded?.[path] || path;
    return img.decode();
  }
  const city = matchMedia("(max-aspect-ratio: 1/1)").matches ? "vertical" : "city";
  const jobs = [
    decode("assets/"+city+".webp"),
    decode(asset(S.team[0],0)),
    document.fonts.load("17px k","เมือง"),
    document.fonts.load("24px c","Craft"),
  ];
  let done = 0;
  for (const job of jobs) job.then(() => done++, () => done++);
  main.inert = true;
  let start, ready;
  function finish() {
    main.inert = false;
    cover.remove();
  }
  function frame(now) {
    start ??= now;
    const elapsed = now-start;
    // Allow the city to stay usable even if a request stalls indefinitely.
    const loaded = elapsed > 10000 ? 1 : done/jobs.length;
    const percent = Math.floor(100*Math.min(loaded,still ? 1 : elapsed/1620));
    value.textContent = percent+"%";
    cover.style.setProperty("--loaded",percent+"%");
    cover.setAttribute("aria-valuenow",percent);
    if (percent === 100) ready ??= now;
    const exit = ready == null ? 0 : Math.max(0,(now-ready-210)/950);
    if (exit >= 1 || (still && ready != null)) return finish();
    draw(still ? 360 : elapsed,exit);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
