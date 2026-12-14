import * as T from 'three/webgpu'

function dialFace(label,marks,compass=false) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192
  const c=canvas.getContext('2d'),cx=96,cy=96
  c.fillStyle='#223b39';c.fillRect(0,0,192,192)
  c.lineWidth=1.2;c.strokeStyle='#8eab94';c.beginPath();c.arc(cx,cy,85,0,Math.PI*2);c.stroke()
  const sweep=compass?Math.PI*2:Math.PI*1.47,begin=compass?-Math.PI/2:Math.PI*.765
  const divisions=compass?32:30
  for(let i=0;i<=(compass?divisions-1:divisions);i++) {
    const a=begin+i/divisions*sweep,major=i%(compass?4:5)===0,inner=major?66:73
    c.strokeStyle=major?'#f5e4b9':'#9eaf96';c.lineWidth=major?2.2:1.2
    c.beginPath();c.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);c.lineTo(cx+Math.cos(a)*80,cy+Math.sin(a)*80);c.stroke()
  }
  c.fillStyle='#f2e2b9';c.font='500 18px monospace';c.textAlign='center';c.textBaseline='middle'
  marks.forEach((mark,i)=>{
    const a=begin+i/(compass?marks.length:marks.length-1)*sweep
    c.fillText(mark,cx+Math.cos(a)*55,cy+Math.sin(a)*55)
  })
  c.font='500 11px monospace';c.fillStyle='#e2c38c';c.fillText(label,cx,compass?117:138)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map:tex,toneMapped:false})
}

export function createCockpit() {
  const group=new T.Group();group.visible=false;group.position.set(0,.96,-.49)
  const metal=new T.MeshStandardMaterial({color:0xc69355,roughness:.47,metalness:.35})
  const wood=new T.MeshStandardMaterial({color:0x694631,roughness:.83})
  const dark=new T.MeshStandardMaterial({color:0x384b43,roughness:.7})
  const ivory=new T.MeshBasicMaterial({color:0xffecc0})
  const pointerMat=new T.MeshBasicMaterial({color:0xef955d})
  const panel=new T.Shape();panel.moveTo(-.67,-.3);panel.lineTo(-.65,.035)
  panel.quadraticCurveTo(-.45,.17,0,.18);panel.quadraticCurveTo(.45,.17,.65,.035);panel.lineTo(.67,-.30);panel.closePath()
  group.add(new T.Mesh(new T.ExtrudeGeometry(panel,{depth:.052,bevelEnabled:true,bevelSize:.016,bevelThickness:.012,bevelSegments:2}),wood))
  const needles=[]
  for(const [i,[label,marks,compass]] of [['M/S',['0','5','10','15','20','25','30'],false],['HDG',['N','E','S','W'],true],['ALT',['0','30','60','90','120','150','180'],false]].entries()){
    const cluster=new T.Group();cluster.position.set((i-1)*.244,.023,.066);group.add(cluster)
    const bezel=new T.Mesh(new T.CylinderGeometry(.103,.106,.018,34).rotateX(Math.PI/2),metal)
    cluster.add(bezel)
    const face=new T.Mesh(new T.CircleGeometry(.094,40),dialFace(label,marks,compass));face.position.z=.014;cluster.add(face)
    const needle=new T.Group();needle.position.z=.019;cluster.add(needle)
    const hand=new T.Mesh(new T.BoxGeometry(.005,.074,.003),pointerMat);hand.position.y=.027;needle.add(hand)
    const pivot=new T.Mesh(new T.CircleGeometry(.009,12),ivory);pivot.position.z=.001;needle.add(pivot)
    needles.push(needle)
  }
  for(const x of [-.505,.505]){
    const base=new T.Mesh(new T.CircleGeometry(.025,10),metal);base.position.set(x,.021,.067);group.add(base)
    const screw=new T.Mesh(new T.BoxGeometry(.026,.004,.004),dark);screw.position.set(x,.021,.071);screw.rotation.z=x;group.add(screw)
  }
  function update(speed,alt,yaw) {
    needles[0].rotation.z=2.31-T.MathUtils.clamp(speed/30,0,1)*4.62
    needles[1].rotation.z=yaw
    needles[2].rotation.z=2.31-T.MathUtils.clamp(alt/180,0,1)*4.62
  }
  return {group,update}
}
