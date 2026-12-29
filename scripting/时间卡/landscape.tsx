import { Canvas, Rectangle, ZStack } from 'scripting'
import { elapsedPeriods, todayInfo, upcoming, upcomingTerms } from './model'
import { arrange, at, length, mergeDates, river } from './river'

export const landscapes = ['jade','midnight','ochre']
const palettes = [
  ['#FAF6EB','#E7EFE1','#273F36','#506B60','#AC4130','#25694F','#856126','#D6E3D5','#9DBEAD','#527E6C','#B1DCCD','#479B96','#FFF8E8','#765336'],
  ['#101B31','#184650','#FFF3DD','#C2DADA','#FFD398','#95E6D0','#E1BC78','#263F58','#2C636C','#427C70','#67B8BE','#276988','#203948','#D49F61'],
  ['#FFF2DE','#F0DFC6','#4D3729','#795D45','#A93F28','#50663C','#976323','#ECDAB9','#C9A474','#AE5731','#C9DFCA','#659C93','#FFF1D4','#77442D'],
] as const

export default function Landscape({ index: selected, family }: { index: number | 'auto'; family: string }) {
  const now = new Date(), info = todayInfo(now), festivals = upcoming(now), first = festivals[0]
  const small = family === 'systemSmall', large = family === 'systemLarge' || family === 'systemExtraLarge'
  const nodes = small ? [] : arrange(mergeDates(festivals.slice(1), upcomingTerms(now,8)))
  const periods = elapsedPeriods(now)
  const day = (now.getHours()*60 + now.getMinutes()) / 1440
  // 两种画境共享同一时刻和河道节点，外观切换交给原生遮罩。
  if (selected !== 'auto') return scene(selected)
  return <ZStack widgetBackground={{ light: palettes[0][0], dark: palettes[1][0] }}>
    {scene(0)}
    <ZStack mask={<Rectangle fill={{ light: 'clear', dark: 'white' }} />}>
      {scene(1)}
    </ZStack>
  </ZStack>

  function scene(index: number) {
    const night = index === 1
    const [sky,base,ink,sub,red,jade,gold,haze,hill,pine,pool,deep,paper,wood] = palettes[index]
    return <Canvas widgetBackground={selected === 'auto' ? undefined : sky} frame={{ maxWidth: Infinity, maxHeight: Infinity }} draw={(c,size) => {
    const W = small ? 170 : 360, H = large ? 360 : 170
    const scale = Math.min(size.width/W, size.height/H)
    if (!first || !(scale > 0)) return
    function wash(y: number, end: number, a: string, b: string) {
      const g = c.createLinearGradient(0,y,0,end)
      g.addColorStop(0,a); g.addColorStop(1,b)
      return g
    }
    c.fillStyle = wash(0,size.height,sky,base)
    c.fillRect(0,0,size.width,size.height)
    c.translate((size.width-W*scale)/2,(size.height-H*scale)/2)
    c.scale(scale,scale)
    c.lineCap='round'; c.lineJoin='round'; c.textAlign='center'; c.textBaseline='middle'
    function text(s:string,x:number,y:number,z:number,color=ink as string,font='Songti SC') {
      // 当前声明遗漏了 Canvas 文档支持的自定义字体对象。
      Object.assign(c, { font: { name: font, size: z } }); c.fillStyle=color; c.fillText(s,x,y)
    }
    function oval(x:number,y:number,w:number,h:number,color:string,alpha=1) {
      c.globalAlpha=alpha; c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); c.fill(); c.globalAlpha=1
    }
    function line(color:string,width:number,...coords:number[]) {
      c.beginPath(); c.moveTo(coords[0],coords[1]); c.strokeStyle=color; c.lineWidth=width
      for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
      c.stroke()
    }
    function box(x:number,y:number,w:number,h:number,color:string) {
      c.fillStyle=color; c.fillRect(x,y,w,h)
    }
    function mountain(x:number,y:number,w:number,h:number,color:string,alpha:number) {
      c.globalAlpha=alpha; c.beginPath(); c.moveTo(x,y)
      for(let i=1;i<=38;i++) {
        const t=i/38
        c.lineTo(x+t*w,y-h*Math.sin(t*Math.PI)**1.6*(.84+.14*Math.sin(15*t+x)+.06*Math.sin(53*t)))
      }
      c.closePath(); c.fillStyle=color; c.fill(); c.globalAlpha=1
    }
    function tree(x:number,y:number,k:number) {
      c.save(); c.translate(x,y); c.scale(k,k)
      line(wood,1,0,0,-1,-7,2,-13,0,-21)
      for(const [u,v,r] of [[-4,-7,6],[5,-11,5],[-3,-14,5],[3,-17,4],[0,-21,3]]) {
        line(wood,.7,0,v+3,u,v)
        oval(u,v,r,1.8,pine); oval(u+1,v-1,r*.75,1.5,jade,.8); oval(u-1,v-1.6,r*.55,.9,hill,.7)
      }
      c.restore()
    }
    function mountains() {
      if(small || large) {
        mountain(-35,H+1,W*.75,37,haze,1); mountain(W*.39,H+1,W*.79,45,hill,.44)
        mountain(-25,H+1,W*.64,21,hill,.63); mountain(W*.56,H+2,W*.6,16,pine,.38)
        tree(12,H-3,.63); tree(W-15,H-4,.83); tree(W-27,H-3,.32)
      }
      const sun=small?125:164, y=small?54:28
      if(night) for(const r of [25,19,14])oval(sun,y,r,r,red,.055)
      oval(sun,y,small?12:8,small?12:8,red,night?1:.69)
      oval(sun-10,y+4,17,.65,paper,.75)
      if(night) for(const x of [110,136,155,202,226])oval(x,5+x%13,.65,.65,red)
    }
    mountains()
    text(info.date+'  '+info.week,small?68:58,16,12)
    if(!small)text(info.year+'  '+info.lunar,288,16,11.5,sub)
    function stamp(x:number) {
      box(x-7.5,32,15,31,red)
      c.strokeStyle=paper; c.lineWidth=.55; c.strokeRect(x-6,33.5,12,28)
      text(first.name[0],x,41,10.5,paper); text(first.name[1],x,54,10.5,paper)
    }
    const date = first.date.replace(/-/g,'.')
    if(small) {
      text(first.days?'距':'今日',35,49,13,sub); stamp(63.5)
      line(hill,.65,16,113,72,113)
      if(first.days) {
        text(String(first.days),38,86,first.days>9?39:53,red,'Georgia')
        text('天',69,96,10)
      } else text('今天',44,86,27,red)
      text(date,44,124,10.5,sub,'Georgia'); text('好日可期',44,144,9,sub)
      mountain(77,108,104,36,haze,.85); mountain(82,109,66,24,hill,.75)
      tree(147,111,1.2); tree(133,110,.75)
      text(info.lunar,121,122,11); text(info.term||info.astro,121,139,10,sub)
      return
    }
    // 将远山限制在信息区下缘，日期两岸留白。
    mountain(80,93,113,56,haze,.88); mountain(122,96,96,62,hill,.5)
    mountain(157,102,105,46,haze,.76); mountain(87,104,102,42,hill,.47)
    mountain(131,109,110,40,pine,.32); mountain(-44,110,185,32,hill,.32)
    mountain(192,110,205,35,hill,.35); mountain(287,114,135,29,haze,.74)
    oval(146,65,44,2,sky,.54); oval(191,78,43,2.4,sky,.5)
    line(sub,.7,180,24,184,26,188,23); line(sub,.6,190,29,193,31,196,28)
    line(hill,.5,15,25,103,25); line(hill,.5,244,25,344,25)
    if(first.days) {
      text('距',20,49,13); stamp(40)
      text(String(first.days),77,48,first.days>99?25:first.days>9?34:42,red,'Georgia')
      text('天',first.days>9?108:99,58,12)
    } else { stamp(36); text('今天',79,48,23,red) }
    text(date,61,74,10,sub,'Georgia')
    // 竹竿沿二次曲线生长，竹叶落在实际进度末端。
    const bamboo = [
      { stem: '#38735A', track: '#C2D2BE', shine: '#91BA90', leaf: '#548460', number: jade },
      { stem: '#82CDB8', track: '#385869', shine: '#D0EFD3', leaf: '#A8D7A6', number: jade },
      { stem: '#A36529', track: '#DFCAAA', shine: '#E7BB70', leaf: '#936039', number: '#824B20' },
    ][index]
    periods.forEach(({label,progress},i)=>{
      c.save(); c.translate(226+i*49,52)
      text(label.slice(1),-12,-7,13)
      text(`${Math.floor(progress*100)}%`,8,-7,10.5,bamboo.number,'Georgia')
      const x = (t:number) => -18+36*t
      const y = (t:number) => 5-4*t*(1-t)
      function stem(t:number,color:string,width:number,dy=0) {
        if(t<=0) return
        c.beginPath(); c.moveTo(-18,5+dy)
        c.quadraticCurveTo(-18+18*t,5-2*t+dy,x(t),y(t)+dy)
        c.strokeStyle=color; c.lineWidth=width; c.stroke()
      }
      stem(1,bamboo.track,3.6)
      stem(progress,bamboo.stem,3.6)
      stem(progress,bamboo.shine,.65,-.85)
      for(let j=0;j<=3;j++) {
        const t=j/3, u=x(t), v=y(t)
        line(t<=progress?bamboo.stem:bamboo.track,1.2,u,v-2.4,u,v+2.4)
      }
      c.translate(x(progress),y(progress)+1)
      // 靠近两端时将长叶朝内，避免越过相邻竹节。
      if(progress<.5) c.scale(-1,1)
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(-1,5,-8,8)
      c.quadraticCurveTo(-6,3,0,0); c.fillStyle=bamboo.stem; c.fill()
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(4,1,5,6)
      c.quadraticCurveTo(1,5,0,0); c.fillStyle=bamboo.leaf; c.fill()
      c.restore()
    })
    // 两端延伸到画布边缘，首末日期仍在安全边距内。
    const edge = Math.max(0,(size.width/scale-W)/2)+2
    const left:number[][]=[[-edge,124]],right:number[][]=[[-edge,115]]
    river.forEach(({x,y,length:d},i)=>{
      const a=at(d).angle, w=4.7+.9*Math.sin(i*.16)+.65*Math.sin(i*.31)
      const dx=Math.sin(a)*w, dy=Math.cos(a)*w
      left.push([x-dx,y+dy]); right.push([x+dx,y-dy])
    })
    left.push([W+edge,121]); right.push([W+edge,112])
    c.beginPath(); c.moveTo(left[0][0],left[0][1])
    for(const [x,y] of left.concat(right.reverse())) c.lineTo(x,y)
    c.closePath(); c.strokeStyle=hill; c.lineWidth=1; c.stroke()
    const water=wash(108,129,pool,pool); water.addColorStop(.53,deep); c.fillStyle=water; c.fill()
    c.save(); c.clip()
    for(let i=0;i<70;i++) {
      const d=(i*37.73)%length, a=at(d), b=at(Math.min(length,d+2+i%8)), offset=3*Math.sin(i*5)
      c.globalAlpha=.35+(i%4)*.1; line('#F4FFF4',.55,a.x,a.y+offset,b.x,b.y+offset)
    }
    if(night) for(let i=0;i<5;i++)oval(164+Math.sin(i*3)*2,117+i*1.6,5-i*.6,.45,red,.7)
    c.restore()
    const boat=at(length*day)
    c.save(); c.translate(boat.x,boat.y); c.rotate(boat.angle)
    oval(0,0,8,2.4,wood); oval(-1,0,4,1.9,ink); line(gold,.7,2,-3,5,3); c.restore()
    for(const [i,node] of nodes.entries()) {
      const {x,y}=node
      for(const label of node.labels) {
        const color=label.outer?red:jade
        const end=label.y+(label.y<y?11:-11)
        line(color,.6,x,y,label.x,end)
        if(label.outer) {
          oval(label.x,label.y,19,13,sky,.82)
        }
        text(label.name,label.x,label.y-5,11.6,color)
        text(node.date.slice(5).replace('-','/'),label.x,label.y+6,9.4,sub,'Georgia')
      }
      const gap = Math.min(node.distance-(nodes[i-1]?.distance ?? -Infinity), (nodes[i+1]?.distance ?? Infinity)-node.distance)
      c.save(); c.translate(x,y)
      const factor = Math.min(1,gap/8)
      c.scale(factor,factor); c.translate(-x,-y)
      if(node.holiday) {
        box(x-3,y-3,6,6,red); c.lineWidth=.6; c.strokeStyle=paper; c.strokeRect(x-2,y-2,4,4)
        line(paper,.6,x-2,y,x+2,y)
      } else {
        c.save(); c.translate(x,y); c.rotate(-.45); oval(0,0,3.8,2.4,'#F4FFF4'); oval(0,0,3.4,2,jade); line(paper,.5,-2.6,0,2.6,0); c.restore()
      }
      c.restore()
    }
    if(large) {
      line(hill,.6,24,176,336,176)
      festivals.slice(1,6).forEach((item,i)=>{
        const y=198+31*i
        text(item.name,49,y,15); text(item.date.replace(/-/g,'.'),154,y,12,sub,'Georgia')
        text(item.days?`${item.days} 天`:'今天',302,y,15,red)
        if(i<4) {c.globalAlpha=.32; line(hill,.5,35,y+15,325,y+15); c.globalAlpha=1}
      })
    }
    }} />
  }
}
