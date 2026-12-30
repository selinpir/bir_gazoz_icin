// Build original indexed, weighted GLBs offline with node tools/actors.mjs.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFile} from 'node:fs/promises'
globalThis.FileReader=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
const {PI,sin,cos}=Math
for(const name of ['traveller','calcite','veteran','boxer','merchant','hermit','emperor','student','scholar']){
  if(process.argv[2]&&process.argv[2]!==name)continue
  const scholar=name==='scholar',large=name==='calcite',veteran=name==='veteran',student=name==='student',emperor=name==='emperor',hermit=name==='hermit',merchant=name==='merchant',boxer=name==='boxer'
  const root=new T.Group(),bones=[],joint={},positions=[],indices=[[],[],[]],colors=[],skin=[],weights=[]
  const height=large?1.12:.92,ankle=large?.2:.09,shoulder=large?2.02:1.39
  function bone(name,parent,x,y,z=0){
    const b=new T.Bone()
    b.name=name
    b.position.set(x,y,z)
    joint[name]=bones.length
    bones.push(b)
    parent.add(b)
    return b
  }
  const hip=bone('hips',root,0,height),chest=bone('spine',hip,0,large?.39:.19)
  bone('head',chest,0,(large?2.3:1.48)-height-chest.position.y)
  const leg=large?.36:.094,arm=large?.89:merchant||hermit||emperor?.225:boxer?.244:.205,a=large?.58:.302,c=large?.53:.259
  for(const s of [-1,1]){
    const t=(height-ankle)/2
    const thigh=bone('thigh'+s,hip,leg*s,0)
    const knee=bone('shin'+s,thigh,0,-t)
    bone('foot'+s,knee,0,-t)
    const upper=bone('arm'+s,chest,s*arm,shoulder-height-chest.position.y)
    const elbow=bone('elbow'+s,upper,0,-a)
    bone('hand'+s,elbow,0,-c)
  }
  // Sparse per-vertex offsets: mouth, eyelid, brow, secondary cloth/hair motion.
  const acting=new Map()
  function mark(start,channel,offset){
    for(let i=start;i<positions.length;i+=3)
      acting.set(i/3,[channel,offset(positions[i],positions[i+1],positions[i+2])])
  }
  // Section profiles go from bottom to top. Smooth skin transitions at bends.
  function loft(bind,color,rows,mat=0,n=14,sculpt){
    const start=positions.length/3
    for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
      const [y,w,d,x=0,z=0]=rows[j],t=2*PI*i/n
      const v=new T.Vector3(x+w*sin(t),y,z+d*cos(t))
      const col=new T.Color(color)
      sculpt?.(v,t,j,col)
      positions.push(...v.toArray())
      colors.push(...col.toArray().map(x=>Math.max(0,Math.min(255,Math.round(255*x)))))
      const [one,two=one,mix=0]=typeof bind==='function'?bind(y):[bind]
      skin.push(joint[one],joint[two],0,0)
      const k=Math.round(mix*255)
      weights.push(255-k,k,0,0)
      const p=start+j*n+i,q=start+j*n+(i+1)%n
      if(j)indices[mat].push(p-n,q-n,p,q-n,q,p)
    }
  }
  function oval(b,col,x,y,z,w,h,d,m=0,n=10){
    const start=positions.length
    loft(b,col,Array.from({length:8},(_,j)=>{
      const u=PI*(j/7-.5)
      return [y+h*sin(u),w*cos(u),d*cos(u),x,z]
    }),m,n)
    if(b!=='head')return
    if(Math.abs(x)<.001&&y>1.51&&y<1.55&&h<.012)
      mark(start,0,(_,v)=>(v-y)/h*.009-.005)
    if((Math.abs(x)<.066&&y>=1.598&&y<=1.606&&h<.012&&w>.009)||large&&y===2.547)
      mark(start,1,(_,v)=>y-v)
    if(y>1.61&&y<1.635&&w>=.026&&h<.012)mark(start,2,()=>.008)
  }
  const split=(b,c,y,r)=>(v)=>[b,c,T.MathUtils.smoothstep(v,y-r,y+r)]
  const waist=split('hips','spine',height+.14,.18)
  const dark=0x252137,skinTone=0xd68d71,gold=0xe6ab50,teal=0x269996,white=0xfff6e5
  const bronze=0xb98547,iron=0x586364,tan=0xb57250,hide=0x572c20,wine=0x862e2a,silver=0xc0c1b6
  const wear=(v,t,j,col)=>col.multiplyScalar(.86+.11*cos(t*13+j)+.14*sin(t*29-j))
  const shell=0x1a1c22,trim=0x363842,hair=0x241b18
  const shirt=0xe6dcc2,vest=0x624132,pants=0x363e46
  const pine=0x27584b,rust=0xd87832,beard=0x593e30
  function gladius(){
    const blade=(col,rows)=>loft('hand1',col,rows.map(([y,r,d])=>[y,r,d,arm,0]),2,8)
    blade(0xe1e6e3,[[.083,.001,.001],[.22,.048,.014],[.47,.039,.016],[.66,.05,.018],[.685,.045,.016]])
    blade(gold,[[.663,.091,.037],[.688,.104,.038],[.718,.048,.032]])
    blade(hide,[[.705,.023,.024],[.907,.022,.024]])
    oval('hand1',bronze,arm,.91,0,.041,.046,.04,2)
  }
  const denim=0x456c88,hood=0x863049
  const wool=0x41434a,lapel=0x53555c,knit=0x191922,trouser=0x22222b,boot=0x211e22
  const complexion=0xd09a80,locks=0x211c20
  if(scholar){
    // A tapered wool shell with a cutaway front and notched lapels.
    loft(waist,knit,[[.83,.144,.104],[.95,.148,.11],[1.18,.136,.093],[1.32,.17,.107],[1.398,.183,.09],[1.444,.063,.063]],0,28)
    loft('spine',complexion,[[1.412,.055,.056],[1.56,.053,.056]])
    loft('spine',knit,[[1.396,.089,.092],[1.442,.074,.079],[1.453,.08,.08],[1.492,.071,.075],[1.5,.06,.067]],0,32,(v,t,j,col)=>{
      col.multiplyScalar(1+.23*cos(t*16));v.y+=.003*sin(t*3+j)
    })
    const coat=[[.897,.198,.154],[.982,.182,.144],[1.1,.161,.131],[1.23,.171,.13],[1.337,.202,.141],[1.385,.218,.124],[1.413,.185,.095],[1.454,.078,.078]]
    loft(waist,wool,coat,0,40,(v,t,j,col)=>{
      if(cos(t)<-.65)col.multiplyScalar(.85+.19*cos(t*8))
      if(cos(t)<-.85&&j>=3)v.z+=.08*(1-Math.abs(sin(t)))
    })
    for(const s of [-1,1]){
      loft(waist,lapel,[[1.071,.003,.004,.013*s,-.133],[1.315,.041,.009,.092*s,-.127],[1.357,.056,.013,.113*s,-.113],[1.365,.032,.009,.094*s,-.111],[1.387,.046,.014,.111*s,-.094],[1.455,.019,.012,.081*s,-.067]],0,10)
      loft(waist,0x303239,[[.941,.014,.008,s*.138,-.114],[1.057,.012,.008,s*.094,-.124]],0,8)
    }
    for(let j=0;j<3;j++)oval(waist,0x3b3634,.018,.946+j*.078,-.148+.008*j,.011,.011,.005,1)
    // Open front, vented back. Each half follows its own thigh below the hip.
    for(const s of [-1,1]){
      const rows=[[.445,.267,.185],[.505,.255,.177],[.623,.241,.167],[.745,.222,.161],[.85,.209,.157],[.905,.198,.154],[.968,.184,.145]]
      const hem=positions.length
      const n=19
      rows.forEach(([y,w,d],j)=>{
        for(let i=0;i<n;i++){
          const u=i/(n-1),t=u*(PI-.44*Math.max(0,.92-y))+.025*(.92-y)
          const fold=.009*sin(13*t+.4*y)*Math.max(0,.94-y)*2
          const k=positions.length/3
          positions.push(s*(w+fold)*sin(t),y+(j===0?.011*cos(5*t):0),d*cos(t)+.036*(.92-y)+fold)
          const col=new T.Color(i===n-1?lapel:wool).multiplyScalar(.95+.09*cos(13*t))
          colors.push(...col.toArray().map(v=>Math.round(v*255)))
          const weight=Math.round(255*T.MathUtils.smoothstep(y,.8,.95))
          skin.push(joint['thigh'+s],joint.hips,0,0);weights.push(255-weight,weight,0,0)
          if(i&&j)indices[0].push(k-n-1,k-n,k,k-n-1,k,k-1)
        }
      })
      mark(hem,3,(x,y,z)=>.03*s*T.MathUtils.smoothstep(.85-y,0,.42)*(.6+.4*cos(z*19)))
    }
    // Fine curves for wire spectacles, eyelids and combed strands.
    function curve(points,r,col,mat=0,tip=1){
      const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
      const m=points.length*2,frames=path.computeFrenetFrames(m,false)
      for(let j=0;j<=m;j++)for(let i=0;i<6;i++){
        const t=i*PI/3,k=positions.length/3,R=r*(1-(1-tip)*(j/m)**2)
        const v=path.getPointAt(j/m).addScaledVector(frames.normals[j],R*cos(t)).addScaledVector(frames.binormals[j],R*sin(t))
        positions.push(...v.toArray());colors.push(...new T.Color(col).toArray().map(v=>Math.round(v*255)))
        skin.push(joint.head,0,0,0);weights.push(255,0,0,0)
        const q=i===5?k-5:k+1
        if(j)indices[mat].push(k-6,q-6,k,q-6,q,k)
      }
    }
    loft('head',complexion,[[1.494,.024,.048,0,-.056],[1.507,.045,.064,0,-.047],[1.532,.071,.085,0,-.026],[1.565,.084,.098,0,-.014],[1.578,.086,.101,0,-.011],[1.584,.087,.103,0,-.01],[1.591,.089,.105,0,-.008],[1.596,.09,.106,0,-.007],[1.604,.091,.107,0,-.006],[1.645,.095,.106],[1.702,.089,.093],[1.75,.039,.045]],0,56,(v,t,j,col)=>{
      if(v.z<-.06){
        const shadow=Math.exp(-(((Math.abs(v.x)-.041)/.027)**2+((v.y-1.59)/.009)**2))
        col.lerp(new T.Color(0x774f50),shadow*.75)
        col.multiplyScalar(.81+.19*T.MathUtils.smoothstep(v.y,1.496,1.54))
      }
    })
    loft('head',0xcb9076,[[1.566,.009,.009,0,-.114],[1.574,.015,.016,0,-.123],[1.581,.011,.019,0,-.124],[1.606,.009,.012,0,-.113],[1.627,.008,.005,0,-.108]],0,12)
    oval('head',0x4f302d,0,1.54,-.113,.023,.003,.003)
    curve([[-.026,1.537,-.108],[0,1.54,-.112],[.026,1.537,-.108]],.0023,0x723f39)
    oval('head',0xb37366,0,1.534,-.109,.02,.0035,.003)
    for(const s of [-1,1]){
      oval('head',complexion,s*.091,1.585,.001,.014,.029,.017)
      oval('head',0xb67c68,s*.099,1.584,-.009,.007,.019,.006)
      const x=.04*s
      oval('head',0xe2c4aa,x,1.601,-.105,.021,.006,.006)
      oval('head',0x362824,x,1.601,-.11,.007,.006,.003)
      curve([[.02*s,1.601,-.112],[x,1.606,-.112],[.061*s,1.6,-.096]],.0026,0x583c35)
      curve([[.015*s,1.637,-.108],[.047*s,1.636,-.098],[.075*s,1.627,-.073]],.0047,locks,0,.17)
      curve(Array.from({length:17},(_,i)=>[s*(.044+.036*sin(i*PI/8)),1.601+.035*cos(i*PI/8),-.128+.005*sin(i*PI/8)]),.0024,0x352f2d,2)
      curve([[s*.08,1.606,-.123],[s*.097,1.609,-.062],[s*.097,1.607,.002]],.0025,0x453b34,2)
    }
    curve([[-.009,1.605,-.129],[0,1.61,-.13],[.009,1.605,-.129]],.0023,0x453b34,2)
    oval('head',locks,0,1.671,.026,.108,.107,.116,0,24)
    for(let j=0;j<22;j++){
      const t=2*PI*j/22,h=1.515+.145*Math.max(0,-cos(t))+.026*sin(3*j)
      const point=(a,y,w)=>[w*sin(a),y,.007+w*1.13*cos(a)]
      curve([point(t-.55,1.753,.042),point(t-.27,1.708,.096),point(t,1.66,.104),point(t+.15+.16*sin(j*4),h,.099+.018*sin(j*7))],.024+j%3*.003,[locks,0x302628,0x20191b][j%3],0,.035)
    }
    for(let j=0;j<9;j++){
      const s=j%2?1:-1
      curve([[s*.034,1.728,.014],[s*.083,1.75-j*.007,.02],[s*.114,1.706-j*.009,.024],[s*(.14-.007*(j%4)),1.73-j*.016,.031]],.009,locks,0,.03)
    }
    for(let i=0;i<6;i++)curve([[.054,1.736,.012-i*.01],[.019,1.763-i*.007,-.071],[-.056,1.723-i*.009,-.103],[-.095+i*.013,1.662-i*.005,-.106]],.017, i%2?locks:0x33292a,0,.02)
  }else if(student){
    loft(waist,hood,[[.82,.164,.121],[.887,.171,.136],[.93,.188,.143],[1.116,.169,.123],[1.31,.207,.137],[1.394,.216,.114],[1.44,.084,.069]],0,24)
    oval('spine',hood,0,1.34,.119,.186,.135,.088)
    loft('spine',skinTone,[[1.4,.061,.063],[1.538,.061,.067]])
    loft('head',skinTone,[[1.481,.035,.056,0,-.048],[1.55,.088,.102,0,-.017],[1.63,.101,.115],[1.71,.083,.1],[1.73,.034,.04]],0,20)
    oval('head',skinTone,0,1.57,-.125,.018,.025,.022)
    oval('head',hide,0,1.534,-.116,.028,.005,.005)
    oval('head',hair,0,1.672,.035,.116,.093,.118)
    oval('head',iron,0,1.604,-.14,.021,.004,.006)
    for(let j=0;j<15;j++){
      const a=j*PI*2/15
      oval('head',hair,.089*sin(a),1.666+.016*sin(j*2),.096*cos(a),.043,.056,.046)
    }
    for(const s of [-1,1]){
      oval('head',skinTone,s*.103,1.582,0,.017,.034,.017)
      oval('head',hair,s*.044,1.598,-.112,.013,.006,.006)
      oval('head',0xa76a60,s*.044,1.582,-.111,.022,.005,.005)
      for(let i=0;i<18;i++){
        const a=i*PI/9
        oval('head',shell,s*.048+.041*sin(a),1.598+.034*cos(a),-.133,.008,.007,.005,1,5)
      }
      loft('spine',white,[[1.233,.004,.004,s*.062,-.138],[1.427,.005,.005,s*.04,-.099]],0,6)
      oval('spine',0x202d38,s*.133,1.286,-.095,.028,.144,.03)
    }
    oval('spine',0x253549,0,1.133,.18,.176,.247,.103)
    oval('spine',denim,0,1.06,.252,.147,.118,.052)
    oval('spine',rust,0,1.223,.274,.036,.027,.009)
  }else if(emperor){
    // Ivory tunic, purple paludamentum, gilt belt and laurel wreath.
    const purple=0x652558,linen=0xffedc1
    loft(waist,linen,[[.68,.247,.161],[.78,.223,.158],[1.055,.177,.136],[1.29,.236,.147],[1.38,.237,.131],[1.433,.097,.085]],0,36,(v,t,j,col)=>{
      if(j<2)v.z+=.009*sin(16*t)
      col.multiplyScalar(.89+.11*cos(16*t))
    })
    loft(waist,gold,[[1.01,.19,.144],[1.079,.19,.148]],2,26)
    loft('spine',tan,[[1.375,.077,.076],[1.54,.073,.073]])
    loft('spine',purple,[[1.275,.239,.163],[1.399,.255,.151],[1.45,.099,.092]],0,24,(v,t)=>v.y+=.069*sin(t))
    loft(waist,purple,[[.455,.296,.046,-.052,.223],[.86,.254,.054,-.04,.182],[1.32,.235,.06,0,.119],[1.43,.123,.048,0,.094]],0,32,(v,t)=>v.z+=.011*cos(t*14))
    oval('spine',gold,.157,1.391,-.124,.049,.051,.019,2)
    loft('head',tan,[[1.467,.06,.068,0,-.041],[1.52,.099,.109,0,-.019],[1.61,.112,.129],[1.697,.115,.119],[1.74,.072,.067]],0,22)
    oval('head',tan,0,1.571,-.139,.023,.04,.027)
    oval('head',hide,0,1.528,-.131,.033,.005,.005)
    oval('head',hair,0,1.699,.013,.123,.076,.128)
    for(const s of [-1,1]){
      oval('head',tan,s*.112,1.581,0,.022,.038,.016)
      oval('head',hair,s*.047,1.605,-.12,.015,.008,.007)
      oval('head',hair,s*.047,1.627,-.119,.032,.008,.007)
      for(let i=0;i<9;i++){
        const t=s*(.21+i*.32)
        oval('head',hair,.097*sin(t),1.665,.097*cos(t),.034,.034,.034,0,7)
        oval('head',gold,.127*sin(t),1.666+i*.005,.133*cos(t),.021,.034,.024,2,7)
      }
    }
    gladius()
  }else  if(hermit){
    loft(waist,pine,[[.846,.18,.136],[.878,.191,.139],[1.03,.163,.121],[1.16,.173,.129],[1.32,.226,.147],[1.395,.229,.122],[1.448,.096,.08]],0,24,wear)
    loft(waist,0x1d3936,[[.85,.187,.142],[.904,.19,.142]])
    loft('spine',tan,[[1.39,.074,.076],[1.54,.079,.079]])
    loft('spine',rust,[[1.391,.146,.117],[1.433,.133,.113],[1.479,.084,.093]])
    loft('spine',silver,[[1.18,.005,.005,0,-.134],[1.31,.005,.005,0,-.15],[1.396,.005,.005,0,-.125]],2,6)
    loft('head',tan,[[1.5,.08,.074],[1.574,.114,.128,0,-.009],[1.689,.11,.122],[1.734,.082,.092]],0,22)
    loft('head',beard,[[1.412,.024,.034,0,-.105],[1.465,.074,.077,0,-.08],[1.526,.107,.111,0,-.05],[1.574,.115,.13,0,-.014]],0,24,(v,t,j,col)=>{
      if(j===3)v.y+=.047*cos(t*2+PI)+.022
      col.multiplyScalar(.83+.21*sin(11*t))
    })
    oval('head',tan,0,1.574,-.139,.023,.029,.028)
    oval('head',hair,0,1.536,-.161,.032,.005,.007)
    loft('head',rust,[[1.64,.114,.132],[1.705,.124,.137],[1.757,.09,.098],[1.78,0,0]],0,24)
    loft('head',0xb55222,[[1.635,.123,.141],[1.682,.126,.141]],0,32,wear)
    for(const s of [-1,1]){
      oval('head',tan,s*.11,1.589,0,.019,.034,.019)
      oval('head',hair,s*.044,1.603,-.126,.014,.008,.006)
      oval('head',beard,s*.045,1.619,-.126,.026,.006,.007)
      oval('head',beard,s*.03,1.552,-.145,.036,.013,.013)
    }
  }else if(merchant){
    loft(waist,shirt,[[.87,.166,.13],[1.15,.175,.13],[1.37,.196,.117],[1.444,.093,.083]])
    loft('spine',tan,[[1.38,.08,.077],[1.53,.079,.074]])
    // The neckline dips at the front, exposing the shirt.
    loft(waist,vest,[[.871,.185,.155],[.925,.202,.17],[1.09,.215,.182],[1.2,.215,.173],[1.36,.236,.154],[1.433,.193,.113]],0,32,(v,t,j,col)=>{
      if(j>3)v.y-=Math.max(0,-cos(t)-.78)*.63
      col.multiplyScalar(.94+.06*cos(t*16))
    })
    for(let j=0;j<4;j++)oval(waist,gold,0,.951+.083*j,-.18,.012,.012,.007,2)
    loft('head',tan,[[1.472,.056,.061,0,-.044],[1.52,.109,.113,0,-.021],[1.596,.119,.135],[1.688,.114,.12],[1.734,.081,.092],[1.756,0,0]],0,24)
    oval('head',tan,0,1.578,-.14,.026,.035,.03)
    oval('head',hide,0,1.519,-.135,.034,.006,.006)
    oval('head',0x51443c,0,1.703,.043,.117,.059,.09)
    for(const s of [-1,1]){
      oval('head',tan,s*.116,1.588,0,.021,.038,.018)
      oval('head',0x81776d,s*.108,1.65,.009,.017,.065,.079)
      oval('head',hair,s*.044,1.606,-.126,.013,.009,.006)
      oval('head',0x47382e,s*.046,1.625,-.124,.032,.008,.008)
      oval('head',hair,s*.031,1.543,-.141,.041,.018,.014)
      oval('head',hair,s*.061,1.53,-.128,.012,.023,.012)
      oval('spine',shirt,s*.072,1.397,-.111,.042,.054,.027)
      oval(waist,hide,s*.119,1.016,-.146,.061,.013,.014,1)
    }
  }else if(boxer){
    // Quilted nylon, raised collar, zip and a folded hood.
    loft(waist,trim,[[.79,.17,.13],[.94,.186,.137],[1.16,.189,.14],[1.42,.23,.13]])
    for(let i=0;i<5;i++){
      const y=.89+.11*i,w=[.195,.20,.213,.24,.253][i]
      loft(waist,shell,[[y,w,.153],[y+.029,w+.014,.164],[y+.09,w+.009,.161],[y+.115,w,.152]],1,26,wear)
    }
    oval('spine',shell,0,1.365,.121,.194,.148,.103,0,18)
    loft('spine',tan,[[1.35,.094,.088],[1.55,.083,.085]])
    loft('spine',shell,[[1.39,.26,.154],[1.455,.164,.127],[1.49,.122,.119],[1.49,.083,.08]],1,24)
    loft(waist,silver,[[.89,.006,.006,0,-.162],[1.41,.006,.006,0,-.165]],2,6)
    oval('spine',silver,0,1.39,-.168,.009,.022,.006,2)
    loft('head',tan,[[1.48,.062,.07,0,-.04],[1.525,.101,.1,0,-.02],[1.603,.114,.125,0,-.009],[1.69,.11,.114],[1.745,.05,.06]],0,24)
    loft('head',hair,[[1.62,.115,.117,0,.013],[1.685,.12,.132],[1.738,.098,.114],[1.763,.035,.044,-.021],[1.765,0,0]],0,24,(v,t,j)=>{if(!j)v.y-=.063*cos(t)})
    oval('head',tan,0,1.576,-.137,.022,.036,.026)
    oval('head',hair,0,1.544,-.128,.06,.012,.012)
    oval('head',hide,0,1.526,-.123,.035,.004,.007)
    for(const s of [-1,1]){
      oval('head',tan,.111*s,1.583,0,.019,.037,.017)
      oval('head',hair,.045*s,1.604,-.125,.015,.008,.007)
      oval('head',hair,.046*s,1.622,-.124,.031,.009,.008)
    }
  }else if(veteran){
    loft(waist,wine,[[.76,.215,.17],[.86,.222,.155],[1.06,.181,.133],[1.38,.241,.148],[1.456,.094,.094]])
    // Overlapping pteruges with rivets and a hammered breastplate.
    for(let i=0;i<20;i++){
      const t=i*PI/10,x=.21*sin(t),z=.156*cos(t)
      const tab=(y,r)=>[y,.034,.031,x*r,z*r]
      loft('hips',i%2?hide:0x743924,[tab(.732+.018*cos(t*3),1.1),tab(.77,1.086),tab(.93,1),tab(1.02,.9)],1,8)
      oval('hips',bronze,x*1.24,.795,z*1.28,.01,.011,.009,2,7)
    }
    loft(waist,iron,[[.966,.188,.149],[1.046,.183,.152],[1.16,.185,.142],[1.25,.215,.162],[1.338,.247,.185],[1.39,.238,.153],[1.44,.188,.114],[1.458,.084,.08]],2,32,wear)
    for(let j=0;j<4;j++){
      const y=.982+j*.06,w=.199-j*.003
      loft(waist,j?0x85683c:hide,[[y,w,.16],[y+.016,w+.003,.166],[y+.058,w-.007,.156]],j?2:1,24,wear)
    }
    oval('spine',bronze,0,1.321,-.176,.069,.069,.018,2,16)
    oval('spine',0x3a4441,0,1.321,-.193,.042,.043,.01,2,12)
    loft('spine',tan,[[1.38,.094,.079],[1.53,.08,.082]])
    loft('spine',wine,[[1.37,.214,.158],[1.448,.226,.148],[1.478,.111,.099]],0,24,(v,t)=>v.y+=.045*sin(t))
    loft('head',tan,[[1.472,.04,.055],[1.525,.102,.103,0,-.023],[1.61,.116,.129,0,-.008],[1.704,.112,.118],[1.745,.068,.084],[1.76,.001,.001]],0,24)
    oval('head',tan,0,1.577,-.14,.027,.037,.032)
    oval('head',0x502e28,0,1.522,-.176,.037,.005,.006)
    for(const side of [-1,1]){
      oval('head',tan,.115*side,1.578,0,.026,.04,.018)
      oval('head',0x28201c,.048*side,1.601,-.128,.017,.009,.008)
      loft('head',silver,[[1.606,.024,.012,.034*side,-.137],[1.625,.046,.019,.057*side,-.122],[1.643,.021,.012,.079*side,-.107]],0,9)
      oval('head',0xe0dfce,.044*side,1.55,-.152,.055,.021,.024)
    }
    for(let i=-6;i<=6;i++){
      const t=i*.226,x=.104*sin(t),z=-.128*cos(t)
      loft('head',i%2?silver:0x909698,[[1.404+.083*Math.abs(x)*10,.004,.005,x*.74,z-.044],[1.5,.032,.042,x,z-.014],[1.548+.022*Math.abs(x)*10,.029,.024,x,z]],0,8,wear)
    }
    for(let i=-7;i<=7;i++)oval('head',silver,.107*sin(i*.3),1.648,.108*cos(i*.3),.027,.065,.031,0,8)
    // Shield lies across the left wrist. The boss and rim are separate bronze inlays.
    const shield=(col,rows)=>loft('hand-1',col,rows.map(([y,r])=>[y,r,r*1.13,-arm,0]),2,40,wear)
    shield(iron,[[.648,.001],[.663,.155],[.70,.274],[.735,.315],[.766,.31],[.721,.192],[.698,.001]])
    shield(bronze,[[.599,.004],[.607,.041],[.642,.079],[.657,.105],[.672,.105]])
    shield(gold,[[.713,.293],[.724,.323],[.763,.323],[.775,.311]])
    for(let i=0;i<12;i++){
      const t=i*PI/6
      oval('hand-1',bronze,-arm+.255*sin(t),.686,.29*cos(t),.013,.012,.013,2,7)
    }
    gladius()
  }else if(!large){
    loft('hips',0x38425c,[[.826,.06,.07],[.865,.182,.13],[.927,.19,.14],[1.03,.154,.113],[1.053,.102,.09]])
    loft(waist,dark,[[1,.15,.11],[1.021,.175,.128],[1.054,.167,.123],[1.08,.18,.136],[1.12,.159,.118],[1.19,.155,.119],[1.26,.182,.14,0,-.009],[1.31,.202,.151,0,-.015],[1.36,.217,.137],[1.41,.207,.12],[1.44,.162,.106],[1.46,.074,.071]],1,26,
      (v,t,j,col)=>{v.z+=.004*sin(t*8+j);col.multiplyScalar(.99+.16*cos(t*6+j))})
    loft(waist,teal,[[1.03,.176,.134],[1.042,.174,.134]],0,24)
    loft('spine',skinTone,[[1.417,.08,.07],[1.53,.062,.062],[1.57,.057,.061]])
    loft('spine',0x644260,[[1.398,.144,.139],[1.44,.132,.118],[1.482,.105,.097],[1.468,.071,.073]],0,22,(v,t)=>v.y+=sin(t*4)*.009)
    // Tailored seams, brass fastening, satchel with inset flap and piping.
    for(const s of [-1,1]){
      loft(waist,0x926e68,[[1.052,.005,.005,.094*s,.107],[1.2,.004,.004,.093*s,.096],[1.34,.004,.004,.13*s,.106],[1.409,.004,.004,.125*s,.096]],1,6)
    }
    loft(waist,0x925a3c,[[1.038,.017,.015,-.153,.119],[1.15,.019,.014,-.089,.124],[1.3,.021,.014,.031,.149],[1.405,.02,.015,.121,.111],[1.454,.021,.014,.144,.025]],1,8)
    loft(waist,0x925a3c,[[1.04,.018,.013,-.153,-.099],[1.17,.021,.013,-.08,-.119],[1.33,.021,.013,.04,-.165],[1.41,.022,.012,.121,-.113],[1.454,.021,.014,.144,.025]],1,8)
    const bag=(color,rows)=>loft('hips',color,rows.map(([y,w,d,z])=>[y,w,d,-.157,z]),1,20,(v,t)=>v.y+=.013*sin(t))
    bag(0x13454d,[[.928,.065,.04,.13],[.945,.127,.066,.13],[1.08,.131,.074,.13],[1.121,.115,.054,.13],[1.137,.04,.03,.13]])
    bag(0x278a87,[[1,.065,.024,.2],[1.028,.13,.046,.17],[1.11,.137,.06,.154],[1.14,.102,.053,.13],[1.146,.034,.032,.13]])
    oval('hips',gold,-.156,1.028,.223,.024,.02,.006,2)
    loft('head',skinTone,[[1.485,.015,.025,0,-.058],[1.5,.049,.061,0,-.042],[1.526,.071,.089,0,-.027],[1.548,.085,.102,0,-.021],[1.578,.096,.109,0,-.017],[1.604,.099,.116,0,-.012],[1.676,.104,.115],[1.738,.069,.083],[1.754,.001,.001]],0,36)
    oval('head',skinTone,0,1.57,-.127,.014,.019,.015)
    oval('head',0x742f3b,0,1.54,-.122,.024,.004,.005,0,16)
    for(const s of [-1,1]){
      oval('head',0xffebd6,.041*s,1.602,-.12,.018,.008,.006)
      oval('head',dark,.041*s,1.602,-.125,.01,.008,.005)
      oval('head',0x583041,.044*s,1.626,-.115,.026,.004,.006)
      oval('head',gold,.107*s,1.55,-.026,.009,.023,.009,2)
    }
    // Asymmetric bob with combed clumps, violet tips and a swept fringe.
    const fringe=positions.length
    loft('head',0xdd307b,Array.from({length:15},(_,j)=>[j,1,1]),1,56,(v,t,j,col)=>{
      const u=1-j/14,front=T.MathUtils.smoothstep(-cos(t),.3,.84)
      const theta=u*(1.86-.55*front+.15*sin(t)),edge=(1-front)*u**4
      const radius=sin(theta)*(.136+.006*sin(13*t+u*3)+.003*cos(22*t-u))
      v.set(radius*sin(t)+.017*u*u,1.632+.16*cos(theta)-edge*(.12+.066*sin(t)+.018*cos(8*t)),radius*cos(t)*1.14+.012)
      col.lerp(new T.Color(0x561282),Math.min(1,edge*.98+.13+.12*cos(t*4))).multiplyScalar(1+.24*cos(t*13+u*3)+.12*sin(27*t))
    })
    mark(fringe,3,(_,y)=>.031*T.MathUtils.smoothstep(1.63-y,0,.25))
    for(const y of [1.637,1.659])oval('head',0x5ee4d4,-.123,y,-.059,.015,.005,.034,2)
  }else{
    const crag=(v,t,j,col)=>{
      const f=1+.044*sin(t*7+j*.23)+.029*cos(5*t)
      v.x*=f;v.z*=f;v.y+=.029*sin(5*t+j*.29)
      col.multiplyScalar(.89+.09*sin(7*t+j))
    }
    loft(waist,0x216567,[[.67,.12,.1],[.87,.58,.41],[1.12,.553,.379],[1.52,.675,.45],[2,.82,.54],[2.34,.66,.49],[2.45,.3,.3]],0,30,crag)
    for(let i=0;i<6;i++){
      const y=1.02+i*.214,w=.62+i*.067
      loft(waist,white,[[y-.1,w*.88,w*.62],[y-.048,w,w*.705],[y+.068,w+.06,w*.76],[y+.094,w,w*.68],[y+.1,w*.77,w*.47]],0,38,crag)
    }
    loft('head',white,[[2.14,.28,.265],[2.32,.53,.45],[2.65,.619,.54],[2.94,.57,.51],[3.01,.3,.35]],0,28,crag)
    oval('head',0x19363f,0,2.54,-.44,.525,.238,.172,1,20)
    for(let j=-4;j<=4;j++){
      const x=j*.098,z=-.71+Math.abs(x)*.45
      loft('head',white,[[1.78+Math.abs(x)*.89,.004,.01,x,z-.08],[2.23,.098,.09,x,z],[2.39,.123,.11,x,z+.025]],0,7)
    }
    for(const s of [-1,1]){
      oval('head',0x7ee7dc,.206*s,2.547,-.607,.106,.055,.034,2)
      loft('head',white,[[2.576,.095,.085,.125*s,-.619],[2.68,.243,.112,.282*s,-.55],[2.795,.092,.071,.467*s,-.467]],0,9)
      loft('head',white,[[2.286,.176,.088,.251*s,-.737],[2.384,.294,.11,.29*s,-.705],[2.452,.157,.077,.166*s,-.661]],0,10)
    }
    const jaw=positions.length
    oval('head',0x12353b,0,2.298,-.747,.138,.022,.027)
    mark(jaw,0,(_,v)=>1.6*(v-2.298)-.023)
    loft('head',gold,[[2.85,.604,.556],[2.917,.637,.58],[2.95,.598,.559],[3.04,.637,.594],[3.077,.482,.469]],2,24)
    for(let k=0;k<11;k++){
      const t=k*PI*2/11,x=.514*sin(t),z=.497*cos(t)
      loft('head',k%2?gold:0x66beaf,[[3,.165,.167,x,z],[3.179,.129,.123,x,z],[3.36+.24*cos(4*t),.002,.002,x*1.18,z*1.18]],2,6)
    }
  }
  for(const s of [-1,1]){
    const x=leg*s,u=arm*s
    const legBind=split('shin'+s,'thigh'+s,(height+ankle)/2,large?.145:.081)
    const sleeve=split('elbow'+s,'arm'+s,shoulder-a,large?.153:.075)
    const profile=(b,x,col,arr,m=0)=>loft(b,col,arr.map(([y,w,d,z=0,dx=0])=>[y,w,d,x+s*dx,z]),m,large?12:14)
    if(scholar){
      profile(legBind,x,trouser,[[.12,.054,.061],[.19,.064,.067],[.228,.058,.06],[.28,.062,.071],[.43,.069,.074],[.49,.066,.077],[.545,.068,.074],[.715,.077,.091],[.882,.085,.106],[.945,.082,.103]])
      profile('foot'+s,x,0x141319,[[.003,.067,.141,-.051],[.029,.07,.148,-.052],[.037,.068,.147,-.052]],1)
      profile('foot'+s,x,boot,[[.036,.069,.147,-.052],[.071,.066,.14,-.053],[.098,.058,.099,-.022],[.147,.064,.079],[.185,.067,.076]],1)
      for(let i=0;i<4;i++)oval('foot'+s,0x433a38,x,.102+i*.016,-.112+i*.012,.043,.004,.006,1,7)
      profile(sleeve,u,wool,[[.812,.049,.051],[.845,.051,.056],[1.034,.059,.064],[1.088,.059,.062],[1.129,.064,.072],[1.284,.067,.076],[1.367,.067,.081],[1.402,.05,.065],[1.423,.001,.002]])
      profile('elbow'+s,u,knit,[[.803,.045,.045],[.821,.046,.046]])
      for(let j=0;j<3;j++)oval('elbow'+s,0x25232a,u+.051*s,.844+.02*j,0,.005,.007,.007,1,7)
      oval('hand'+s,complexion,u,.775,0,.043,.061,.037)
      oval('hand'+s,complexion,u-s*.031,.77,-.025,.018,.037,.019)
      for(let i=0;i<4;i++)oval('hand'+s,complexion,u+s*(i-1.5)*.019,.727+i*.003,-.01,.011,.031,.017,0,6)
    }else if(student){
      profile(legBind,x,denim,[[.08,.057,.064],[.24,.068,.073],[.46,.064,.075],[.55,.08,.081],[.78,.096,.111],[.925,.09,.119]])
      profile('foot'+s,x,white,[[0,.075,.143,-.05],[.04,.079,.15,-.05],[.081,.073,.135,-.05],[.134,.06,.072]])
      profile('foot'+s,x,hood,[[.035,.078,.153,-.05],[.052,.079,.152,-.05]])
      profile(sleeve,u,hood,[[.814,.046,.052],[.876,.06,.059],[.901,.075,.074],[1.13,.08,.084],[1.32,.087,.097],[1.404,.074,.077],[1.432,0,0]])
      oval('hand'+s,skinTone,u,.77,0,.052,.074,.055)
      oval('hand'+s,skinTone,u-s*.034,.758,-.036,.023,.041,.024)
    }else if(hermit){
      profile(legBind,x,0x43483e,[[.115,.065,.069],[.27,.071,.079],[.46,.074,.076],[.526,.078,.087],[.73,.098,.11],[.912,.099,.121]])
      profile('foot'+s,x,shell,[[0,.078,.144,-.05],[.04,.084,.151,-.05]],1)
      profile('foot'+s,x,hide,[[.035,.084,.152,-.05],[.078,.075,.144,-.05],[.132,.074,.084],[.171,.077,.08]],1)
      for(let i=0;i<3;i++)oval('foot'+s,rust,x,.092+i*.015,-.142+i*.024,.046,.005,.008)
      profile(sleeve,u,pine,[[.817,.052,.054],[.88,.061,.062],[1.022,.078,.073],[1.1,.07,.074],[1.29,.088,.09],[1.384,.088,.094],[1.427,.058,.06],[1.443,0,0]])
      profile('elbow'+s,u,rust,[[.811,.057,.059],[.85,.058,.06]])
      oval('hand'+s,tan,u,.766,0,.057,.078,.059)
      oval('hand'+s,tan,u-s*.039,.758,-.039,.024,.044,.027)
    }else if(merchant){
      profile(legBind,x,pants,[[.067,.081,.082],[.128,.085,.089],[.158,.078,.085],[.45,.08,.085],[.53,.084,.091],[.8,.105,.127],[.94,.099,.122]])
      profile('foot'+s,x,hair,[[0,.071,.145,-.05],[.03,.077,.15,-.05],[.04,.077,.15,-.05]],1)
      profile('foot'+s,x,hide,[[.035,.076,.15,-.05],[.073,.071,.139,-.05],[.122,.063,.075]],1)
      profile(sleeve,u,tan,[[.76,.048,.05],[.94,.072,.068],[1.146,.071,.069]])
      profile(sleeve,u,shirt,[[.983,.074,.076],[1,.091,.086],[1.052,.092,.087],[1.061,.08,.08],[1.15,.082,.085],[1.32,.094,.096],[1.405,.083,.082],[1.439,.008,.008]])
      oval('hand'+s,tan,u,.771,0,.058,.079,.061)
      oval('hand'+s,tan,u-s*.038,.764,-.038,.026,.045,.028)
    }else if(boxer){
      profile(legBind,x,trim,[[.08,.055,.05],[.146,.06,.063],[.16,.076,.078],[.33,.085,.092],[.46,.08,.08],[.51,.092,.1],[.58,.082,.096],[.79,.113,.125],[.925,.098,.13]])
      profile(legBind,x,silver,[[.16,.006,.012,0,.075],[.49,.006,.012,0,.09],[.81,.006,.012,0,.114],[.914,.006,.012,0,.10]])
      profile('foot'+s,x,white,[[0,.071,.14,-.05],[.039,.081,.158,-.05],[.05,.074,.151,-.05]])
      profile('foot'+s,x,shell,[[.047,.078,.152,-.05],[.081,.073,.14,-.05],[.135,.061,.078],[.14,.044,.045]])
      for(let i=0;i<4;i++)oval('foot'+s,silver,x,.091+i*.009,-.135+i*.019,.046,.005,.009)
      profile(sleeve,u,shell,[[.8,.055,.057],[.86,.061,.068],[.88,.083,.085],[1.026,.091,.093],[1.09,.078,.078],[1.116,.088,.097],[1.22,.106,.102],[1.244,.097,.094],[1.31,.112,.116],[1.399,.105,.114],[1.445,.075,.089],[1.459,0,0]],1)
      oval('hand'+s,tan,u,.774,0,.059,.083,.069)
      for(let k=0;k<4;k++)oval('hand'+s,tan,u,.726,(k-1.5)*.03,.059,.037,.02,0,7)
      oval('hand'+s,tan,u-s*.044,.763,-.035,.025,.046,.032)
    }else if(veteran||emperor){
      profile(legBind,x,tan,[[.09,.054,.055],[.21,.056,.062],[.35,.082,.083],[.44,.069,.065],[.51,.073,.074],[.61,.086,.082],[.76,.104,.115],[.94,.094,.115]])
      profile('foot'+s,x,hide,[[0,.078,.143,-.049],[.026,.091,.161,-.05],[.044,.089,.155,-.05]],1)
      profile('foot'+s,x,tan,[[.038,.083,.15,-.052],[.07,.083,.141,-.051],[.111,.066,.09,-.012],[.136,.048,.052]])
      for(const z of [-.137,-.093,-.045])oval('foot'+s,hide,x,.083,z,.087,.024,.016,1)
      for(const y of [.114,.165,.277,.364]){
        const w=y>.24?.086:.067
        profile('shin'+s,x,hide,[[y,w,w],[y+.027,w,w]],1)
      }
      profile(sleeve,u,tan,[[.79,.052,.052],[.95,.069,.068],[1.026,.082,.079],[1.104,.069,.071],[1.229,.099,.099],[1.352,.108,.108],[1.432,.076,.071]])
      profile('elbow'+s,u,hide,[[.83,.071,.074],[1.016,.088,.086]],1)
      if(emperor){
        profile('arm'+s,u,0xffedc1,[[1.195,.119,.122],[1.37,.112,.127],[1.436,.053,.051]])
        profile('arm'+s,u,gold,[[1.198,.122,.124],[1.22,.122,.124]],2)
      }else for(let k=0;k<3;k++){
        const y=1.266+k*.068,w=.139-.017*k
        profile('arm'+s,u,k===0?bronze:iron,[[y,w,.14],[y+.022,w+.01,.154],[y+.085,w*.83,.128],[y+.104,.024,.048]],2)
      }
      oval('hand'+s,tan,u,.775,0,.061,.078,.063)
    }else if(!large){
      profile(legBind,x,skinTone,[[.13,.04,.04],[.23,.05,.05],[.36,.068,.072,.014],[.426,.059,.065,.008],[.49,.058,.061],[.524,.067,.066,-.007],[.59,.069,.071],[.704,.084,.09],[.82,.092,.099],[.92,.09,.095]])
      profile('thigh'+s,x,0x38425c,[[.762,.092,.106],[.79,.104,.114],[.87,.101,.13],[.943,.093,.105]])
      profile('thigh'+s,x,0x73758a,[[.751,.101,.111],[.779,.104,.117]])
      profile('shin'+s,x,0x271f2b,[[.079,.062,.062],[.132,.061,.07],[.157,.072,.073],[.178,.064,.071],[.26,.077,.078],[.286,.082,.084],[.291,.057,.06]],1)
      for(const y of [.178,.25])profile('shin'+s,x,0x85584d,[[y,.084,.08],[y+.017,.081,.082]],1)
      profile('foot'+s,x,0x302431,[[.022,.083,.144,-.05],[.067,.081,.144,-.05],[.09,.076,.127,-.044],[.137,.067,.076],[.15,.049,.062]],1)
      profile('foot'+s,x,0x181621,[[0,.079,.14,-.05],[.015,.086,.149,-.05],[.044,.086,.149,-.05]],1)
      profile(sleeve,u,dark,[[.835,.044,.043],[.9,.055,.054],[.958,.066,.06],[1.015,.061,.062],[1.076,.072,.073],[1.13,.067,.069],[1.218,.069,.076],[1.34,.084,.092],[1.393,.082,.079],[1.436,.054,.052,0,-.024],[1.445,.002,.002,0,-.05]],1)
      profile('elbow'+s,u,0x593e59,[[.825,.053,.051],[.877,.057,.055]])
      oval('hand'+s,skinTone,u,.773,-.008,.044,.078,.049)
      oval('hand'+s,skinTone,u-.032*s,.775,-.04,.019,.039,.019)
      profile('hand'+s,u,0x302034,[[.76,.046,.059],[.826,.048,.054]],1)
    }else{
      profile(legBind,x,0x2a6667,[[.15,.214,.225],[.48,.255,.265],[.65,.213,.228],[.9,.285,.265],[1.19,.229,.251]])
      profile('shin'+s,x,white,[[.205,.248,.247],[.53,.33,.31],[.65,.303,.34],[.677,.215,.24]])
      profile('foot'+s,x,0xc6d0bf,[[0,.302,.438,-.088],[.12,.356,.48,-.09],[.284,.311,.387,-.04],[.35,.13,.164]])
      profile(sleeve,u,0x215f64,[[.92,.193,.221],[1.21,.222,.253],[1.42,.217,.23],[1.63,.246,.231],[1.95,.361,.359],[2.2,.195,.21]])
      for(let j=0;j<3;j++){
        const dx=(j-1)*.135
        loft('arm'+s,j===1?0x5fa79f:white,[[2.24,.138,.167,u+dx,.021],[2.411,.097,.107,u+dx,.026],[2.515+.08*j,.001,.001,u+dx+s*.096,.05]],0,7)
      }
      for(let k=0;k<4;k++){
        const y=1.798+k*.149,r=.469-k*.043
        profile('arm'+s,u,white,[[y-.094,r*.72,r*.67],[y+.022,r,r],[y+.099,r*.91,r*.89],[y+.125,r*.62,r*.63],[y+.148,.001,.001]])
      }
      profile('elbow'+s,u,gold,[[1.018,.356,.359],[1.115,.365,.373],[1.14,.307,.302]],2)
      profile('elbow'+s,u,white,[[1.119,.321,.309],[1.354,.384,.34],[1.41,.231,.271]])
      profile('hand'+s,u,white,[[.451,.15,.13],[.53,.364,.361],[.813,.41,.423],[.989,.315,.301],[1.065,.18,.191]])
      for(let k=-1;k<=1;k++)oval('hand'+s,0xe5d7c5,u+k*.208,.66,-.312,.134,.181,.145,0,7)
    }
  }
  if(veteran||boxer||emperor){
    const scale=emperor?new T.Vector3(1.17,1.12,1.15):boxer?new T.Vector3(1.14,1.09,1.12):new T.Vector3(1.32,1.17,1.28)
    for(const bone of bones)bone.position.multiply(scale)
    for(let i=0;i<positions.length;i+=3){
      positions[i]*=scale.x;positions[i+1]*=scale.y;positions[i+2]*=scale.z
    }
  }
  const g=new T.BufferGeometry()
  const act=new Int8Array(positions.length/3*4)
  for(const [i,[component,value]] of acting)act[i*4+component]=Math.round(value*1800)
  g.setAttribute('act',new T.Int8BufferAttribute(act,4,true))
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4))
  g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true))
  g.setIndex(indices.flat())
  let offset=0
  indices.forEach((ii,i)=>{g.addGroup(offset,ii.length,i);offset+=ii.length})
  g.computeVertexNormals()
  const mats=[large?'Limestone':'Woven','Leather','Brass'].map((name,i)=>new T.MeshStandardMaterial({name,vertexColors:true,side:T.DoubleSide,roughness:[.84,.51,.33][i],metalness:i===2?.5:0}))
  const mesh=new T.SkinnedMesh(g,mats)
  root.add(mesh);root.updateMatrixWorld(true)
  mesh.bind(new T.Skeleton(bones))
  const data=await new GLTFExporter().parseAsync(root,{binary:true})

  await writeFile('public/'+name+'.glb',new Uint8Array(data))
  console.log(name,bones.length,'bones',offset/3,'triangles',data.byteLength)
}
