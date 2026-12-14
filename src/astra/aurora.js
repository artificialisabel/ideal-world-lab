import * as T from 'three/webgpu'

function lightCurtain(seed) {
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=192
  const c=canvas.getContext('2d'),pixels=c.createImageData(canvas.width,canvas.height)
  let noise=seed
  const random=()=>{noise=(Math.imul(1664525,noise)+1013904223)>>>0;return noise/4294967296}
  let ray=.5
  for(let x=0;x<canvas.width;x++){
    const u=x/(canvas.width-1)
    ray=ray*.74+random()*.26
    const fold=.5+.5*Math.sin(8*u+seed+2.7*Math.sin(u*12.1))
    const crest=.55+.45*Math.sin(67*u+5.7*Math.sin(u*11))**2
    const hem=.79+.034*Math.sin(u*27)+.012*Math.sin(u*81)
    const strength=Math.sin(Math.PI*u)**.48*(.24+.76*fold)*(.44+ray)*crest
    for(let y=0;y<canvas.height;y++){
      const rise=hem-y/(canvas.height-1)
      const alpha=rise<0?Math.exp(-((rise/.026)**2))*.65:
        Math.exp(-rise*4.3)*(.56+.43*Math.exp(-(((rise-.03)/.036)**2)))
      const violet=Math.min(1,Math.max(0,(rise-.16)*3.5))
      const i=(y*canvas.width+x)*4
      pixels.data[i]=Math.round(68+violet*123)
      pixels.data[i+1]=Math.round(229-violet*103)
      pixels.data[i+2]=Math.round(171+violet*65)
      pixels.data[i+3]=Math.round(Math.min(1,alpha*strength)*255)
    }
  }
  c.putImageData(pixels,0,0)
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
  return texture
}

export function createAurora(scene) {
  const group=new T.Group();group.visible=false;group.name='Lights over the northern passage'
  scene.add(group)
  const segments=144,ribbons=[]
  function build() {
    const texture=lightCurtain(3317)
    for(let band=0;band<2;band++){
      const positions=new T.Float32BufferAttribute(new Float32Array((segments+1)*6),3)
      const uvs=[],indices=[]
      for(let i=0;i<=segments;i++){
        const u=i/segments;uvs.push(u,0,u,1)
        if(i<segments){const a=i*2;indices.push(a,a+1,a+2,a+2,a+1,a+3)}
      }
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',positions);geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.setIndex(indices)
      const material=new T.MeshBasicMaterial({map:texture,transparent:true,opacity:band?.41:.76,
        side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,depthWrite:false,toneMapped:false})
      const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=-74
      group.add(mesh);ribbons.push(positions)
    }
  }
  let last=-Infinity
  function update(time,camera,visible,reduced){
    group.visible=visible
    if(!visible)return
    if(!ribbons.length)build()
    group.position.copy(camera.position)
    const t=reduced?0:time
    if(t>=last&&t-last<.09)return
    last=t
    ribbons.forEach((positions,band)=>{
      const radius=405+band*32
      for(let i=0;i<=segments;i++){
        const u=i/segments
        const azimuth=-2.75+u*4.7+band*.49
        const flutter=.025*Math.sin(21*u+t*.045)+.010*Math.sin(63*u-t*.07)
        const base=.047+.055*Math.sin(7.2*u+band)+flutter+band*.065
        const span=.27+.13*Math.sin(12*u+band*4.3+t*.034)
        for(let k=0;k<2;k++){
          const elevation=base+span*k,angle=azimuth+k*.025*Math.sin(u*12)
          const horizontal=Math.cos(elevation)*radius
          positions.setXYZ(i*2+k,Math.sin(angle)*horizontal,Math.sin(elevation)*radius,-Math.cos(angle)*horizontal)
        }
      }
      positions.needsUpdate=true
    })
  }
  return {update}
}
