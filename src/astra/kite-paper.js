import * as T from 'three/webgpu'

// Print to the uncut sheet. The four sections fold away from a central
// bamboo cross, and the painted feathers meet on either side of the spine.
export const patterns=[
  ['Kingfisher','#14506b','#23a398','#ffb243','#fff7d7','#db5938'],
  ['Emperor moth','#452c59','#825698','#ffbb52','#fff3c0','#d75356'],
  ['Sun carp','#b73f2c','#e85e35','#ffbf42','#fff6d2','#147a88'],
]
function paper(index) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')
  const [,ink,body,gold,cream,red]=patterns[index]
  function paint(d,color){
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  function oval(x,y,rx,ry,color,r=0){
    c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  c.fillStyle=ink
  c.fillRect(0,0,512,512)
  c.translate(256,0)
  for(const side of [-1,1]){
    c.save()
    c.scale(side,1)
    paint('M0 32L235 187L0 481Z',cream)
    paint('M0 44L224 190L0 468Z',body)
    if(index===0){
      paint('M0 64Q52 83 71 138L194 184Q180 230 97 264L0 426Z',ink)
      paint('M0 126L69 162Q117 220 0 364Z',cream)
      paint('M0 247L50 229Q70 285 0 393Z',red)
      for(let i=0;i<4;i++)oval(164-i*20,199+i*30,12,50-i*4,i%2?gold:body,1.18)
      oval(40,163,36,32,gold)
      oval(39,161,25,25,cream)
      oval(36,159,18,19,'#182f3b')
      oval(29,149,5,5,cream)
      paint('M0 178L24 202L0 243Z',gold)
    }else if(index===1){
      paint('M7 206Q100 112 206 182L175 222L63 274L7 238Z',red)
      paint('M10 249Q126 201 119 292L31 410L4 304Z',ink)
      for(const [x,y,r] of [[127,194,38],[64,295,36]]){
        oval(x,y,r,r,gold)
        oval(x,y,r*.72,r*.72,cream)
        oval(x,y,r*.5,r*.5,ink)
        oval(x-7,y-6,6,6,body)
      }
      for(let j=0;j<4;j++)oval(40+j*13,181+j*21,6,6,cream)
      paint('M0 207Q17 143 76 128Q38 159 8 223Z',gold)
      oval(0,244,13,81,gold)
    }else{
      paint('M0 71Q128 174 43 319L0 396Z',cream)
      for(let row=3;row>=0;row--)for(let col=0;col<2;col++){
        const x=col*42+row%2*16
        oval(x,226+row*31,26,33,ink)
        oval(x,221+row*31,24,33,row%2?gold:body)
      }
      paint('M0 50Q125 122 69 222Q29 232 0 214Z',ink)
      oval(44,157,24,28,cream)
      oval(42,155,15,18,'#213448')
      oval(36,150,5,5,cream)
      paint('M90 179L202 190L98 272Z',red)
      paint('M0 347L63 352L0 446Z',red)
    }
    for(let i=0;i<3;i++)oval(10+i*13,423-i*14,4,4,cream)
    c.restore()
  }
  c.setLineDash([4,5]);c.lineWidth=2;c.strokeStyle=cream
  c.stroke(new Path2D('M0 13L245 182L0 497L-245 182Z'))
  c.setLineDash([]);c.strokeStyle='#fff8cb50';c.lineWidth=3
  c.stroke(new Path2D('M0 0V512M-256 182H256'))
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  return texture
}

export function makeKitePaper() {
  const geometry=new T.BufferGeometry()
  const pts=[[0,1.55,0],[-1.44,.48,-.29],[0,-1.51,-.1],[1.44,.48,-.29],[0,.48,.225]]
  geometry.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute([.5,1,0,.645,.5,0,1,.645,.5,.645],2))
  geometry.setAttribute('color',new T.Float32BufferAttribute([1,1,1,1,.95,.84,.85,.68,.59,.62,.57,.56,1,1,1],3))
  geometry.setIndex([0,1,4,1,2,4,2,3,4,3,0,4])
  geometry.computeVertexNormals()
  const cloth=patterns.map((_,i)=>paper(i))
  const sail=new T.Mesh(geometry,new T.MeshBasicMaterial({map:cloth[0],vertexColors:true,side:T.DoubleSide,toneMapped:false}))
  const spars=new T.MeshBasicMaterial({color:0x643c22})
  const spar=new T.Mesh(new T.CylinderGeometry(.013,.014,3.08,6),spars)
  spar.position.z=.05
  sail.add(spar)
  return {sail,setPattern(i){sail.material.map=cloth[i]}}
}
