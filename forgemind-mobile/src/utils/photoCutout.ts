import { hexToLab, labToHex, rgbToHex } from './colorSpace';

/** Approximate foreground from a border-connected background, then cluster its colors in Lab. */
export function analyzeCutout(rgba: ArrayLike<number>, width: number, height: number) {
  const total = width * height;
  if (width < 1 || height < 1 || rgba.length < total * 4) return null;
  const border: number[] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (x === 0 || y === 0 || x === width - 1 || y === height - 1) border.push(y * width + x);
  const med = (channel: number) => { const values = border.map(i => rgba[i * 4 + channel]).sort((a, b) => a - b); return values[Math.floor(values.length / 2)]; };
  const bg = hexToLab(rgbToHex(med(0), med(1), med(2)));
  const labs: [number, number, number][] = Array.from({ length: total }, (_, i) => hexToLab(rgbToHex(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2])));
  const distance = (a: number[], b: number[]) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
  const background = new Uint8Array(total), queue = new Int32Array(total); let head = 0, tail = 0;
  const isBackground = (i: number) => rgba[i * 4 + 3] < 128 || distance(labs[i], bg) < 18;
  for (const i of border) if (!background[i] && isBackground(i)) { background[i] = 1; queue[tail++] = i; }
  while (head < tail) { const i = queue[head++], x = i % width, y = Math.floor(i / width); for (const n of [x ? i-1 : -1, x+1 < width ? i+1 : -1, y ? i-width : -1, y+1 < height ? i+width : -1]) if (n >= 0 && !background[n] && isBackground(n)) { background[n] = 1; queue[tail++] = n; } }
  const seen = new Uint8Array(total); let largest: number[] = [];
  for (let start = 0; start < total; start++) { if (background[start] || seen[start] || rgba[start*4+3] < 128) continue; const part: number[] = []; head=0; tail=0; queue[tail++]=start; seen[start]=1;
    while (head < tail) { const i=queue[head++], x=i%width, y=Math.floor(i/width); part.push(i); for (const n of [x?i-1:-1,x+1<width?i+1:-1,y?i-width:-1,y+1<height?i+width:-1]) if(n>=0&&!background[n]&&!seen[n]&&rgba[n*4+3]>=128){seen[n]=1;queue[tail++]=n;} }
    if(part.length>largest.length) largest=part;
  }
  if(largest.length<Math.max(4,total*.01)) return null;
  let minX=width,maxX=0,minY=height,maxY=0; for(const i of largest){const x=i%width,y=Math.floor(i/width); minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  // Deterministic farthest-point seeds followed by Lab k-means.
  const centers: number[][] = [labs[largest[Math.floor(largest.length/2)]].slice()];
  for(let k=1;k<3;k++){let far=largest[0], score=-1; for(const i of largest){const d=Math.min(...centers.map(c=>distance(labs[i],c)));if(d>score){score=d;far=i;}} if(score<10) break; centers.push(labs[far].slice());}
  let groups: number[][] = [];
  for(let pass=0;pass<8;pass++){groups=centers.map(()=>[]);for(const i of largest){let best=0;for(let k=1;k<centers.length;k++)if(distance(labs[i],centers[k])<distance(labs[i],centers[best]))best=k;groups[best].push(i);}groups.forEach((group,k)=>{if(group.length) centers[k]=[0,1,2].map(c=>group.reduce((s,i)=>s+labs[i][c],0)/group.length);});}
  const dominant = (indices:number[]) => {const included = new Set(indices); const counts=groups.map(g=>g.reduce((n,i)=>n+(included.has(i)?1:0),0));let best=0;for(let k=1;k<counts.length;k++)if(counts[k]>counts[best])best=k;return counts[best]?labToHex(centers[best][0],centers[best][1],centers[best][2]):null;};
  const ranked=groups.map((g,k)=>({ count:g.length, color:labToHex(centers[k][0],centers[k][1],centers[k][2]) })).filter(g=>g.count>=largest.length*.05).sort((a,b)=>b.count-a.count);
  const mid=(minY+maxY)/2, top=largest.filter(i=>Math.floor(i/width)<=mid), bottom=largest.filter(i=>Math.floor(i/width)>mid);
  return {mainColor:ranked[0]?.color ?? null, colors:ranked.map(g=>g.color), topColor:dominant(top), bottomColor:dominant(bottom), widthRatio:(maxX-minX+1)/width,heightRatio:(maxY-minY+1)/height,pixelCount:largest.length};
}
