// Cut-paper pictures. Each page is composed from the same small set of
// shapes, so the motifs carry from the cover to the final fold.
const navy='#152e43', cream='#fff1c9', gold='#ffc354', coral='#de6141', plum='#512e49'
const group=(x,y,art,s=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const path=(fill,d)=>`<path fill="${fill}" d="${d}"/>`
const line=(stroke,w,d)=>`<path fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const twinkle=(x,y,s,color=cream)=>group(x,y,path(color,'M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10'),s)
const sky=(i)=>repeat(53,k=>dot((k*67+i*113)%420,(k*k*13+29+i*3)%225,1+k%3*.25,'#fff6d6a6'))+
  repeat(10,k=>twinkle(17+(k*107+i*3)%387,28+(k*53)%159,.4+(k%3)*.27,k%2?gold:cream))
const bird=(x,y,s=1)=>group(x,y,path(navy,'M-28-14Q-7-12 0 0Q6-13 25-18Q5-7 2 9H-1Q-12-8-28-14'),s)
const moon=(x,y,s=1)=>group(x,y,path(cream,'M-8-32A34 34 0 1 0 31 11Q-13 18-8-32')+
  line(navy,2,'M-22 1q4 5 8 0m4 14q4 2 8 0')+dot(-23,9,3,'#eb9d70'),s)
const cloud=(x,y,s,color)=>group(x,y,path(color,'M-96 0q-3-22 34-20 4-32 38-25 23-31 50-11 13 7 13 21 39-5 41 21Q96-14 99 0Z'),s)
const cottage=(x,y,s,wall=cream,roof=coral)=>group(x,y,
  rect(-32,-49,63,49,wall)+path(roof,'M-41-47L-3-78 41-47Z')+rect(15,-75,8,15,roof)+
  path(navy,'M-24 0v-19a9 9 0 0 1 18 0V0Z')+rect(5,-34,18,18,gold)+line('#ba643a',2,'M5-25h18M14-34v18')+dot(-10,-10,1.8,gold),s)
const hills = (a,b)=>path(a,'M0 210Q100 125 228 214T420 183V360H0Z')+path(b,'M0 248Q98 277 226 210T420 232V360H0Z')
const pine=(x,y,s,fill)=>group(x,y,rect(-3,-20,6,20,navy)+path(fill,'M0-93L-19-50H-11L-26-25H-16L-31-11H31L16-25H26L11-50H19Z'),s)
const star=(x,y,s,tilt=0)=>group(x,y,path(gold,'M0-62 18-20 63-16 29 13 39 57 0 33-40 57-29 12-63-16-18-20Z')+
  path('#ef8736','M0-62 18-20 63-16 12-12Z')+dot(-11,-3,4,navy)+dot(11,-3,4,navy)+line(plum,3,'M-6 9q7 7 13 0')+
  dot(21,5,4,coral)+dot(-21,5,4,coral),s,tilt)

function lamp(page) {
  const shy=page===1 || page===2 || page===4
  const x=page===3||page===4?120:193
  const face=shy?line(navy,4,'M-21 0q5 9 12 0M9 0q6 9 12 0'):
    dot(-14,0,4,navy)+(page===6?line(navy,4,'M9 0q6 9 12 0'):dot(14,0,4,navy))+line(navy,3,'M-5 12q5 5 10 0')
  const glow = repeat(4,k=>dot(0,0,136-22*k,'#ffcb4f18'))+
    repeat(14,k=>group(0,0,line(gold,2,'M0-98v-16'),1,k*360/14))
  const lantern = group(x,201,(page===1?dot(0,0,112,'#ffcb4f12'):glow)+
    line('#dc9560',8,'M-23-69v-21a23 23 0 0 1 46 0v21')+
    path(coral,'M-59-47L-25-81H25L59-47Z')+path('#ab4242','M-25-81H25L59-47H12Z')+
    rect(-33,-87,66,10,'#ec9661',5)+rect(-46,-48,92,109,gold,14)+
    rect(-34,-43,68,98,'#ffe99b',12)+rect(-29,-39,58,87,cream,15)+
    line(navy,7,'M-50-46L-42 54M50-46L42 54')+rect(-63,-51,126,9,'#ee8753',3)+
    rect(-54,49,108,10,'#df8052',3)+path(coral,'M-45 57H45L60 82H-60Z')+rect(-66,78,132,10,plum,3)+face)
  return rect(0,0,420,360,'#183553')+dot(37,25,290,'#1e415d')+sky(page)+
    moon(332,84,page===3||page===4?1.85:1.2)+hills('#2b6772','#235260')+
    repeat(8,i=>pine(i*64,291,.6+i%3*.4,i%2?navy:'#193950'))+
    path(navy,'M0 288Q150 258 420 293V360H0Z')+lantern+
    (page>3?repeat(5,i=>twinkle(217+i*39,203+Math.sin(i)*35,1.2,gold)):'')+
    repeat(21,i=>line('#477d87',2,'M'+(10+i*21)+' '+(320+i%3*7)+'l-7-7'))
}

function snail(page) {
  const x=[191,90,127,159,175,198,218,224][page]
  const tree=group(365,248,path('#855131','M-9 0L-2-173H11L14 0Z')+
    repeat(7,i=>dot(56*Math.cos(i),-140+50*Math.sin(i),55,i%2?'#377660':'#4b9163'))+
    repeat(16,i=>dot(-78+(i*41)%170,-208+(i*i*29)%146,7,page===4?cream:coral)))
  const mushroom=group(72,278,rect(-9,-68,18,68,cream,8)+path(coral,'M-48-50Q0-148 48-50Z')+
    dot(-18,-62,6,cream)+dot(2,-80,6,cream)+dot(21,-65,4,cream),page===3?1.35:.74)
  return rect(0,0,420,360,'#9edccc')+dot(93,71,41,'#ffda73')+cloud(198,104,.53,cream)+
    hills('#95be6d','#6caa6c')+tree+
    (page===2?group(145,87,path('#286480','M-47-14Q-3 5 8-9Q17-37 38-20L47-8Q12 40-19 13Z')+path(gold,'M40-18L61-11 43-7Z')+dot(28,-16,3,cream),1.3):bird(152,67))+
    (page===4?repeat(53,i=>dot(i*67%420,i*53%245,3,cream)):'')+
    path('#38795b','M0 265Q210 226 420 273V360H0Z')+mushroom+
    (page>=5?cottage(347,213,1.35):'')+
    line('#ffe2a0',3,'M0 269C28 233 39 306 '+(x-43)+' 253')+
    group(x,269,line('#914131',4,'M59-42l-4-44M82-45l10-45')+dot(55,-88,8,cream)+dot(92,-91,8,cream)+
      dot(58,-88,4,navy)+dot(95,-91,4,navy)+path(gold,'M-91-4Q-37-37 21-36Q41-36 54-58C78-91 112-55 89-28Q70-3 47 0H-80Z')+
      line(navy,2.5,'M71-42q6 7 15 0')+dot(62,-40,5,'#ed7741')+
      dot(-8,-63,55,'#a74c3a')+dot(-11,-66,51,coral)+
      line('#ffd281',8,'M30-38C63-94-23-148-50-84C-77-24 7-14 15-58C22-95-26-100-29-70Q-31-53-13-57'),page===0?1.31:1)+
    repeat(20,i=>group(7+22*i,304+(i%3)*13,line('#b7d274',2,'M0 3l-2-13M0 0l11-7')+dot(-3,-12,4,i%3?cream:gold)))
}

function boat(page) {
  const x=[200,130,160,175,186,222,257,283][page]
  const y=[208,234,232,224,213,193,167,132][page]
  const paint=[coral,'#ae5d35','#dc8a34','#3574ab','#2d8783','#b94842','#cc4b35','#93629e'][page]
  const mountain=(x,y,s,c)=>group(x,y,path(c,'M-134 230L0 0 142 230Z')+
    path('#122f4630','M0 0L142 230H-90L6 85 -10 70Z')+
    path(cream,'M-38 65L0 0 42 68 16 51 3 71-13 50Z'),s)
  return rect(0,0,420,360,'#6eb9c9')+dot(324,79,43,'#ffd982')+
    cloud(55,104,.65,'#b2e0d6')+cloud(349,141,.72,'#daece0')+
    mountain(29,118,1.5,'#497996')+mountain(379,151,1.3,'#497996')+
    mountain(265,214,.8,'#265770')+mountain(90,185,1.5,'#255b69')+
    cottage(60,237,.7)+pine(90,247,.56,navy)+bird(274,47,.64)+bird(300,66,.48)+
    (page===2?cottage(320,250,1.05):'')+
    path('#9acaca','M0 302Q280 197 420 248V360H0Z')+
    cloud(95,322-page*7,1.6,'#9acaca')+cloud(392,298-page*6,1.7,'#9acaca')+
    group(x,y,line(navy,5,'M-12-131V16')+path(coral,'M-12-133L36-123 -12-111Z')+
      path(cream,'M-18-109L-103-5H-18Z')+path('#fae4ad','M-6-109Q23-65-5-7H85Q75-63-6-109')+
      path('#fff5d7','M-6-109Q41-51 21-7H85Q75-63-6-109')+
      path(navy,'M-121 0H117Q75 51 38 53H-60Q-98 46-121 0')+
      path(paint,'M-119-5H116L89 25H-96Z')+rect(-125,-7,244,6,cream,3)+
      repeat(5,k=>dot(k*32-67,10,6,cream)+dot(k*32-67,10,4,navy))+
      (page===3?line('#c99758',6,'M52 4l58 26')+dot(117,33,10,coral):''),page===0?1.14:.94,page>4?-7:2)+
    rect(0,330,420,30,cream)+cloud(31,345,1.33,'#f8e9c6')+cloud(186,368,1.8,cream)+cloud(397,356,1.68,'#fffae4')+
    rect(0,345,420,15,cream)+group(317,216-page*7,bird(0,0,.55))
}

function soup(page) {
  let windows=''
  if(page===4||page===5) {
    windows=repeat(6,i=>cottage(i*79+11,185,.93,i%2?'#d96d50':'#719e99',navy))
  }
  const spoon=group(270,228,line('#71362e',23,'M0 0V-129')+
    line('#ffa765',15,'M0 0V-125')+path('#f2a765','M0-112C33-112 27-185 0-185S-33-112 0-112')+
    path('#9f5330','M0-124C20-124 18-173 0-173S-21-124 0-124')+
    repeat(6,k=>line(cream,4,'M-14 '+(-16*k-16)+'h28')),1,page>=5?11:24)
  const steam=repeat(3,k=>group(130+k*72,180,line('#ffe6b28a',4,'M0 0Q-24-20 0-40T0-80'),.8+.12*k))
  return rect(0,0,420,360,'#463950')+sky(page)+moon(69,56,.85)+windows+
    path('#b95035','M0 234Q68 215 420 234V360H0Z')+repeat(16,i=>line('#d47345',1.5,'M'+(i*37-86)+' 360l63-132'))+
    '<ellipse cx="207" cy="307" rx="161" ry="30" fill="#783634"/>'+
    line('#f2bc4f',14,'M111 217Q30 186 59 238L108 252M310 217Q390 186 361 238L310 252')+
    path('#246572','M84 190H335Q335 323 211 323T84 190')+
    path('#18495d','M208 323Q293 288 277 192H335Q335 322 208 323')+
    repeat(9,k=>group(127+k*20,266+14*Math.sin(k*Math.PI/8),twinkle(0,0,.56,k%2?gold:cream)))+
    '<ellipse cx="209" cy="193" rx="129" ry="42" fill="#fff1c9"/><ellipse cx="209" cy="195" rx="117" ry="32" fill="#f59441"/>'+
    repeat(7,k=>group(123+k*27,193+Math.sin(k*73)*12,line('#668c3e',5,'M-6 2q5-12 14-2'),1,k*41))+
    steam+spoon+group([203,172,211,226,173,272,278,237][page],[128,83,171,185,156,110,55,86][page],star(0,0,page===0?1:.69,-14+page*6))
}

function key(page) {
  const doors=['#224b58','#385879','#b24735','#395946','#a44736','#a86839','#305c68','#4c3c61']
  const door = page===2 ? path(doors[page],'M126 308V124L210 70 294 124V308Z'):
    page===4?rect(126,87,168,221,doors[page],9):path(doors[page],'M126 312V151a84 84 0 1 1 168 0V312Z')
  const home=group(210,163,rect(-111,-41,222,201,cream)+
    path(page%2?'#34435b':'#a34243','M-131-34L1-142 131-34Z')+
    rect(49,-128,21,44,navy)+dot(0,-84,21,gold)+line(cream,4,'M-20-84h40M0-106v42'))
  const cup=group(255,200,path('#ffe2a0','M-13-7H11Q11 9 0 9T-13-7M-4 6L-8 21H8L3 6Z')+
    line('#ffe2a0',3,'M10-4C23-7 20 6 9 4'))
  const ornate=group(page===7?163:142,page===3?179:214,
    line('#ff9a62',17,'M0 13V139H31V121H15V102H0')+
    line(gold,11,'M0 13V139H31V121H15V102H0')+
    dot(0,-18,39,gold)+dot(0,-18,28,doors[page])+
    line(cream,5,'M-18-20Q-18-38 0-38')+
    rect(-18,21,36,8,'#ffe2a0',4)+rect(-16,32,32,7,gold,3),1,page===7?-86:-56)
  return rect(0,0,420,360,'#494563')+sky(page)+moon(75,58,.67)+
    hills('#716381','#463857')+cottage(41,247,.98,'#ed9c62')+cottage(385,229,.78)+
    (page===3?dot(214,152,147,'#39654e')+rect(103,107,214,208,'#714931')+
      repeat(14,k=>dot(205+109*Math.sin(k*6.9),117+70*Math.cos(k*2),10,coral)):home)+
    (page===0||page===6?rect(98,28,221,130,cream,40):'')+
    door+line('#ffffff45',2,'M146 137V286M271 137V286')+dot(255,201,27,navy)+cup+
    path('#213b52','M0 305Q104 285 201 299T420 293V360H0Z')+
    pine(64,308,1.22,'#18364b')+pine(359,320,1.32,'#193648')+
    ornate+twinkle(119,147,.9)+twinkle(308,255,.7)
}

// The ridge folds in on itself. Its last patch of snow stays painted on the pot.
function kettle(page) {
  const cold=page===2 || page===3
  const waking=page===4
  const boiling=page>=6
  const copper=waking?'#955d49':'#c85233'
  const mountain=(x,y,s,tint)=>group(x,y,
    path(tint,'M-174 162-55 16-30 9 0-36 89 49 166 162Z')+
    path('#294763','M0-36 89 49 166 162 28 162 39 61 8 39Z')+
    path(cream,'M-55 16-30 9 0-36 63 24 35 13 17 25-2 2-28 28-24 6Z'),s)
  const steam=repeat(3,k=>group(66+k*14,210-8*k,
    line('#fff3c990',5,'M0 0Q-25-21 0-45T0-95'),boiling?1.3:.57,-6+k*7))
  const cup=(x,y,tilt)=>group(x,y,
    dot(25,-17,10,cream)+dot(25,-17,5,plum)+rect(-24,-31,48,30,cream,8)+
    rect(-24,-25,48,5,'#2f8c84')+rect(-16,-2,32,6,cream,3)+line('#874430',4,'M-17-30H17'),.94,tilt)
  const pot=group(218,242,
    line(navy,21,'M-74-16C-92-177 92-177 74-16')+
    line(gold,9,'M-71-76Q-54-124 0-124T71-76')+
    path(copper,'M-66-26Q-114-5-138-48L-167-48Q-138-24-135-5T-75 37Z')+
    rect(-169,-52,38,9,cream,4)+
    path(copper,'M-50-61Q-109-25-93 32L-76 48H76L93 32Q109-25 50-61Z')+
    path('#9d3732','M50-61Q109-25 93 32L76 48H34Q103 7 50-61Z')+
    rect(-88,29,176,8,gold,4)+rect(-81,43,162,9,navy,4)+
    mountain(-3,-22,.28,'#398687')+
    line(gold,4,'M-56-12L-61 5M53-12L60 5')+
    group(0,boiling?-9:0,path(gold,'M-63-60Q0-108 63-60Z')+
      rect(-63,-64,126,8,cream,4)+dot(0,-86,12,navy)+dot(-4,-90,3,cream),1,boiling?7:0),waking?.73:1,waking?11:0)
  return rect(0,0,420,360,cold?'#24476a':'#2b4454')+sky(page)+moon(332,65,1.24)+
    mountain(54,146,.89,'#426788')+mountain(383,128,.95,'#4f7883')+
    mountain(194,cold?103:waking?145:169,cold?1.34:1,'#589da3')+
    cloud(64,221,.86,'#c2dbd8')+cloud(349,230,1.2,'#c2dbd8')+
    path('#143748','M0 238Q127 264 214 249T420 231V360H0Z')+
    (cold?repeat(8,i=>pine(i*61,329,1.18-(i%3)*.19,'#1e565a'))+repeat(49,i=>dot(i*53%420,(i*83+page*73)%320,2,cream)):
      rect(0,281,420,79,'#81422e')+rect(0,287,420,13,'#b9763d')+
      (page>=5?repeat(6,i=>group(145+30*i,307,path(i%2?gold:coral,'M0 0Q-26 0-3-49Q20-7 0 0'),.81+i%2*.22)): '')+
      (waking?'':steam)+pot+(page>=5||page===0?cup(90,326,-5)+cup(327,322,4):''))+
    (page===7?twinkle(51,102,2)+twinkle(106,80,1.3)+twinkle(120,139,.8):'')
}

const pictures = {lamp,snail,boat,soup,key,kettle}
export function picture(book,page) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="360" viewBox="0 0 420 360" role="img" aria-label="'+book.picture+'">'+
    pictures[book.id](page)+'</svg>'
}
