const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
function boot(r,x,y,z,s,w,q=0,k=0){
  const rain=w==='雨靴',heel=w==='皮鞋',sand=w==='凉鞋',hike=w==='登山鞋',flat=w==='平底鞋',lace=w==='系鞋带'
  const c=rain?gold:hike?'cb6731':heel?'4d343b':sand?mint:flat?milk:red
  r.group(x,y,z,0,-.394+.311*sin(q),.082*sin(2*q),s,()=>{
    r.box(heel||hike?navy:cream,0,-.551,0,2.919,.255,1.353,0,0,0,.219,'pillow')
    if(hike)for(let j=0;j<8;j++)r.box(steel,-1.201+j*.346,-.723,0,.234,.238,1.291)
    if(sand){
      r.box(oak,0,-.41,0,2.857,.173,1.275)
      for(let i=0;i<3;i++)r.group(-.936+.877*i,-.388,0,0,halfPi,0,1,()=>arcTube(r,mint,0,0,0,.638,.742-.112*i,.174,0,PI))
      r.box(blue,-1.267,-.045,0,.297,.586,1.265)
    }else{
      r.box(c,-.568,-.162,0,1.698,.837,1.326,0,0,0,.302,'pillow')
      r.ball(c,.479,-.212,0,1.081,.423,.689)
      r.ball(c,-.249,.034,0,.781,.456,.619)
      if(!rain&&!hike)r.ball(heel?ink:oak,-.791,.321,0,.498,.128,.467)
      if(rain||hike){
        const h=rain?1.56:.853
        r.drum(c,-.689,.29,0,.697,h)
        r.drum(hike?wood:red,-.689,.31+h*.5,0,.747,.223)
        r.drum(cocoa,-.689,.424+h*.5,0,.583,.041)
      }
      if(hike||lace||heel){
        for(let i=0;i<3;i++)r.rod(hike?sun:cream,[-.124+.201*i,.422-.073*i,-.464],[-.104+.201*i,.354-.043*i,.481],.059)
        if(lace)for(const d of sides){
          r.group(-.029,.484,0,d*-.419,0,.246,1,()=>{
            arcTube(r,milk,.436*d*k,.169,0,.046+.432*k,.028+.206*k,.041)
            r.rod(cream,[0,.137,0],[d*(1.201-.468*k),.531-.768*k,.611],.055)
          })
        }
      }
      if(rain)r.mesh('star',milk,-.673,.554,.714,.281,.277,.098)
    }
  })
}
function sweater(r,x,y,z,s,w,k=0){
  const coat=w==='外套'||w==='穿衣服',apron=w==='围裙',c=apron?blue:coat?'ff7034':mint
  r.group(x,y,z,0,0,.058*sin(k*TAU),s,()=>{
    r.box(c,0,0,0,1.958,2.465,.729)
    if(apron){
      arcTube(r,blue,0,1.231,0,.472,.551,.079,0,PI)
      r.box(aqua,0,-.348,.385,1.312,.972,.124)
      r.mesh('heart',cream,0,-.372,.447,.283,.258,.092)
    }else{
      r.ball(cream,0,1.144,.014,.576,.231,.428)
      r.ball(navy,0,1.227,.174,.436,.162,.282)
    }
    for(const d of sides){
      if(apron)r.rod(blue,[.891*d,.076,0],[1.77*d,-.339,0],.071)
      else{
        r.group(.926*d,.882,0,0,0,d*(.597+.206*k),1,()=>{
          r.box(c,0,coat?-.712:-.246,0,.674,coat?2.165:1.198,.745)
          r.box(cream,0,coat?-1.667:-.784,0,.684,.266,.763)
        })
        if(coat)r.box(cream,d*.564,-.577,.371,.547,.523,.126)
      }
    }
    if(coat){
      r.box(wood,0,-.113,.389,.098,2.211,.097)
      for(let j=0;j<4;j++)cap(r,sun,.086,.657-.467*j,.446,.102)
    }else if(!apron)r.mesh('star',gold,0,-.086,.389,.588,.619,.183)
  })
}
function scarf(r,x,y,z,s,q){
  r.group(x,y,z,.131,0,.175,s,()=>{
    r.mesh('ring',red,0,.824,0,1.349,1.782,.786)
    r.box(rose,0,.619,.112,2.647,.491,1.306)
    for(const d of sides){
      r.group(.454*d,.512,.344,0,0,d*.317+.136*sin(q*2),1,()=>{
        r.box(red,0,-.831,0,.811,2.071,.411)
        for(let i=0;i<5;i++){
          r.box(cream,0,-.299*i-.342,0,.824,.093,.421)
          r.rod(rose,[(i-2)*.134,-1.859,0],[(i-2)*.16,-2.147,0],.046)
        }
      })
    }
  })
}
function tie(r,x,y,z,s,c=blue){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(c,0,.072,0,.643,1.853,.227)
    for(let i=0;i<5;i++)r.box(gold,0,.596-i*.321,.118,.705,.133,.071,0,0,.306)
    r.box(c,0,-.862,0,.476,.476,.223,0,0,.785)
    r.box(c,0,1.037,0,.563,.565,.305,0,0,.785)
    for(const a of sides)r.box(cream,a*.499,1.077,0,.563,.531,.219,0,0,.785)
  })
}
function hat(r,x,y,z,s,w,c=blue){
  r.group(x,y,z,0,0,0,s,()=>{
    if(w==='礼帽'){
      r.drum(ink,0,-.517,0,1.258,.162)
      r.drum(navy,0,.171,0,.832,1.278)
      r.drum(red,0,-.249,0,.859,.248)
    }else if(w==='王冠'){
      r.drum('ff9411',0,-.327,0,1.141,.547)
      r.drum(gold,0,-.493,0,1.205,.183)
      radial(7,(u,v,i)=>{
        cone(r,sun,.941*u,.285,.94*v,.427,.781)
        r.ball(gold,u*.945,1.041,v*.941,.149)
        r.ball(palette[i],u*1.106,-.259,v*1.105,.162)
      })
    }else{
      r.ball(c,0,0,0,1.214,.827,1.057)
      r.ball(navy,0,-.311,.84,1.19,.126,.878)
      r.ball(gold,0,.827,0,.139)
      r.mesh('star',milk,0,.15,1.034,.363,.351,.097)
    }
  })
}
function shades(r,x,y,z,s,a=0){
  r.group(x,y,z,0,0,a,s,()=>{
    for(const d of sides){
      cap(r,ink,d*.539,0,0,.498,.141)
      cap(r,'203867',d*.539,0,.081,.399)
      r.rod('68cfff',[.521*d-.168,.014,.146],[d*.539+.069,.244,.146],.044)
      r.rod(navy,[.921*d,.085,0],[1.253*d,.134,-.838],.079)
    }
    r.rod(ink,[-.184,.11,0],[.184,.11,0],.074)
  })
}
function bag(r,x,y,z,s,w,k){
  const suit=w==='行李箱',shop=w==='购物袋',tote=w==='提包',c=suit?blue:shop?mint:tote?rose:oak
  r.group(x,y,z,0,-.154,0,s,()=>{
    r.box(c,0,-.174,0,2.327,1.927,1.048)
    if(suit){
      for(const d of sides){
        r.rod(steel,[.471*d,.721,0],[.471*d,1.563+.212*k,0],.064)
        cap(r,navy,.881*d,-1.159,.07,.216,.489)
        for(let i=0;i<2;i++)r.box(aqua,d*(.296+.414*i),-.163,.516,.185,1.427,.131)
      }
      r.box(navy,0,1.579+.211*k,0,1.157,.157,.197)
    }else{
      r.box(cocoa,0,.738,0,2.113,.117,.887)
      for(const d of sides)arcTube(r,c,0,.782,.3*d,.673,.829,.102,0,PI)
      if(tote){
        r.box('b51b44',0,.227,.54,2.294,.895,.155)
        cap(r,gold,0,-.137,.635,.195)
      }else if(shop){
        r.box(cream,0,-.133,.523,1.667,1.374,.165)
        blade(r,0,-.176,.62,.634,leaf,.654)
      }else r.mesh('star',gold,0,-.176,.554,.649,.611,.169)
    }
  })
}
function fan(r,x,y,z,s,k){
  r.group(x,y,z,0,0,.266*sin(k*PI),s,()=>{
    for(let i=-7;i<=7;i++){
      r.group(0,0,0,0,0,i*(.043+.113*k),1,()=>{
        r.box(wood,0,.718,0,.074,2.191,.093)
        r.box(i%2?rose:pink,0,1.357,.071,.297,.819,.086)
        r.box(gold,0,1.287,.134,.257,.114,.072)
      })
    }
    cap(r,gold,0,0,.101,.136)
  })
}
function spool(r,x,y,z,s,q,c=rose){
  r.group(x,y,z,0,0,-.38,s,()=>{
    r.drum(wood,0,0,0,.376,2.313)
    for(const d of sides)r.drum(oak,0,.953*d,0,.913,.144)
    for(let i=-8;i<=8;i++)r.drum(i%2?c:red,0,i*.104,0,.721+.027*sin(3*i),.114)
    r.rope(c,[[.627,.192,.093],[1.227,.271,.211],[1.479,-.543,.165],[2.011,-.281+.266*sin(q*2),.617]],.047)
  })
}
function knot(r,x,y,z,s,q,festival=false,c=red){
  r.group(x,y,z,0,0,.182*sin(q),s,()=>{
    if(festival){
      ring(r,c,0,1.104,0,.292,.091)
      for(let i=-2;i<=2;i++){
        for(const d of sides)r.box(i%2?c:'ff5127',i*.17*d,i*.17,d*.014,.173,1.539,.171,0,0,.786*d)
      }
      for(const d of sides){
        ring(r,c,1.114*d,0,0,.293,.093)
        r.rod(c,[0,-.874,0],[d*.27,-1.512,0],.114)
        r.ball(gold,d*.274,-1.271,0,.169)
        for(let j=0;j<4;j++)r.rod(red,[.282*d,-1.493,0],[d*.273+.128*(j-1.5),-2.162,0],.067)
      }
    }else{
      r.rope(c,Array.from({length:62},(_,i)=>{
        const a=TAU*i/61
        return [sin(a)+.841*sin(2*a),cos(a)-.841*cos(2*a),-.452*sin(3*a)]
      }),.153)
    }
  })
}
function register({model,action,idea}){
  exhibit(model,'room','鞋底、鞋面和鞋带','平底鞋 凉鞋 皮鞋 雨靴 登山鞋 系鞋带',(v,w,t,q)=>{
    boot(v.r,0,w==='雨靴'?-.166:0,0,1.464,w,q,wave(t))
    if(w==='皮鞋')v.sparkle(1.461,.361,.884,.542,(t*.5)%1)
  },1,{yaw:-.164,turn:.158})
  exhibit(model,'room','条纹长袜','袜子',({r},w,t,q)=>{
    for(const d of sides){
      r.group(.937*d,.175,0,0,0,d*.061*sin(2*q),1,()=>{
        r.drum(red,0,0,0,.421,2.072)
        r.ball(red,.351,-.965,0,.772,.412,.421)
        for(let i=0;i<5;i++)r.drum(cream,0,.848-i*.337,0,.435,.172)
        r.ball(cream,.863,-.964,0,.317,.367,.373)
      })
    }
  },1.273)
  exhibit(model,'room','两条裤腿与口袋','短裤',({r},w,t,q)=>{
    r.box(navy,0,.66,0,2.412,.615,.896)
    for(const d of sides){
      r.box(blue,.685*d,-.214,0,1.327,1.852,.9,0,0,.13*d)
      r.box('32abff',.739*d,-.941,.038,1.369,.356,.913,0,0,.127*d)
      r.box(aqua,.769*d,.247,.456,.641,.552,.091)
    }
    cap(r,gold,0,.703,.451,.107)
  },1.354)
  exhibit(model,'room','袖子和衣领','衣服 外套 围裙',(v,w,t,q)=>sweater(v.r,0,0,0,1.212,w,wave(t)))
  action('room','外套套上双臂','穿衣服',(v,t,q)=>{
    const p=wave(t)
    v.person(.584,0,0,1,false,{hands:.351})
    sweater(v.r,-2.633+3.21*p,2.113-.701*p,1.034,1.011-.383*p,'穿衣服',p)
  })
  exhibit(model,'room','领结与斜纹','领带',(v,w,t,q)=>tie(v.r,0,-.125,0,1.343))
  exhibit(model,'snow','针织条纹与流苏','围巾',(v,w,t,q)=>scarf(v.r,0,.427,0,1.226,q))
  exhibit(model,'room','帽檐与头饰','礼帽 帽子 王冠',(v,w,t,q)=>{
    hat(v.r,0,w==='王冠'?-.208:0,0,1.456,w)
    if(w==='王冠')v.sparkle(1.34,.686,.783,.652,(t*.5)%1,6)
  })
  exhibit(model,'room','拉杆、提手与袋口','提包 行李箱 购物袋 袋子',(v,w,t,q)=>bag(v.r,0,-.185,0,1.186,w,wave(t)))
  exhibit(model,'room','钱包卡扣和小猫装饰','钱包',({r},w,t,q)=>{
    r.box(wood,0,0,0,2.886,1.736,.645)
    r.box('ffa663',0,.25,.294,2.861,1.201,.211)
    r.box(wood,.179+.967,.124,.414,.691,.583,.13)
    cap(r,gold,1.054,.126,.504,.16)
    r.ball(cream,-.239,.083,.441,.598,.389,.165)
    for(const d of sides){
      cone(r,cream,-.241+.366*d,.484,.427,.207,.304)
      r.ball(navy,-.235+.254*d,.116,.589,.08)
    }
    r.ball(pink,-.241,-.114,.594,.081)
  },1.318)
  model('park','遮光镜片和镜框','墨镜',(v,t,q)=>{
    const k=wave(t,.428,1.614,4.616,5.989)
    v.pet('dog',0,.06,0,1.108,{wag:.678})
    shades(v.r,0,4.19-1.303*k+.039*sin(t*4),1.399,1.161,.131*(1-k))
  })
  action('road','小车伸出尾翼、戴上墨镜','很酷',(v,t,q)=>{
    const p=wave(t)
    v.car(0,.059,0,1.036,{yaw:-1.342,plate:'星'})
    for(const d of sides)v.r.box(blue,d*(1.214+.742*p),1.862+.382*p,-.845,2.537*p+.118,.291,1.184,0,0,.291*d)
    if(p>.117)shades(v.r,.408,3.451-.959*p,1.987,1.021*p,.035)
    v.sparkle(.869,2.746,2.117,.797,t-1.899)
  })
  exhibit(model,'room','口罩褶皱和耳带','口罩',({r},w,t,q)=>{
    for(const d of sides)ring(r,cream,1.234*d,0,0,.553,.062)
    r.box('64cdff',0,0,0,2.323,1.417,.404)
    for(let j=-1;j<=1;j++)r.box('b0f0ff',0,.266*j,.196,2.191,.076,.114)
    for(const d of sides)r.box(milk,0,.62*d,.164,2.244,.112,.155)
  },1.386)
  exhibit(model,'room','扇骨依次展开','扇子',(v,w,t,q)=>fan(v.r,0,-.867,0,1.588,wave(t)))
  exhibit(model,'room','线轴和丝线','线轴',(v,w,t,q)=>spool(v.r,-.43,0,0,1.37,q))
  exhibit(model,'room','穿过针眼的红线','缝衣针',({r},w,t,q)=>{
    r.rod(metal,[-.628,-1.559,0],[.312,1.118,0],.072)
    ring(r,steel,.378,1.272,0,.193,.058)
    r.rope(rose,[[-1.734,.579+.285*sin(q),-.15],[-1.221,1.383,-.263],[.413,1.261,0],[1.379,1.018,.327],[1.674,-.861+.39*sin(q),.612]],.042)
  },1.121)
  exhibit(model,'room','弯折的金属别针','别针',({r},w,t,q)=>{
    arcTube(r,metal,-1.237,-.118,0,.318,.314,.098,.42,PI*1.57)
    r.rod(metal,[-1.227,-.434,0],[1.276,-.434,0],.082)
    r.rod(steel,[-1.129,.121,0],[1.261,.119+.657*wave(t),.044],.066)
    r.box(gold,1.358,-.129,0,.653,.826,.34)
  },1.421,{roll:.331})
  exhibit(model,'room','绳线穿插和流苏','绳结 中国结',(v,w,t,q)=>knot(v.r,0,w==='中国结'?.4:0,0,w==='中国结'?1.052:1.024,q,w==='中国结'))
  exhibit(model,'room','拉伸后自己弹回','橡皮筋',({r},w,t,q)=>{
    const p=wave(t)
    for(let i=-1;i<=1;i++)arcTube(r,[red,blue,gold][1+i],0,.282*i,0,1.147+1.127*p,.976-.654*p,.076)
  })
  action('room','毛线与交错的织针','织围巾',(v,t,q)=>{
    const {r}=v,k=wave(t,.112,4.239,4.779,5.962)
    for(const d of sides)r.rod(oak,[2.489*d,3.459+.364*d*sin(8*q),0],[-1.045*d,2.083,.172],.088)
    spool(r,2.651,1.146,.026,.814,q)
    for(let i=0;i<18;i++){
      if(i/18>k)break
      r.box(i%4===3?cream:red,0,2.834-i*.133,.319,2.091,.169,.194)
    }
    r.rope(rose,[[.079,2.981,0],[1.134,2.47,.331],[1.69,.738,.312],[2.333,.851,.292]],.041)
  })
}
module.exports=Object.assign(register,{boot,sweater,scarf,tie,hat,shades,bag,fan,spool,knot})
