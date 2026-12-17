// Original articulated toys. Coordinates are local to each model. Models
// share meshes and materials, so a scene with 8 chicks still batches by shape.
const {TAU,halfPi,clamp,lerp,pulse,arc,ramp}=require('./diorama')
const {sin,cos,abs,max,min,PI}=Math
const cream='fff3d8',milk='fffdfa',ink='202842',navy='1a365a',steel='546385',gold='ffb222',sun='ffdc3e',
  mint='28ceac',aqua='19c7ec',blue='2574f0',red='f34334',pink='ff6681',rose='f53067',leaf='51bf57'
const palette=[red,gold,mint,blue,'a067ef',pink,'ff8c21','68cb3f','30c4f4','fb5a47']
const sides=[-1,1]
function curved(r,c,x,y,z,w,h,thickness=.032){
  const points=[]
  for(let i=0;i<=10;i++){
    const u=i/5-1
    points.push([x+w*u,y+h*(1-u*u),z-.04*u*u])
  }
  r.rope(c,points,thickness)
}
class Toys{
  constructor(r){this.r=r}
  tick(t,talking=0){
    this.t=t
    this.talk=talking*(.18+.82*abs(sin(t*13.2)*.75+sin(t*17.6)*.25))
    this.blink=1-.98*max(pulse(1.16,1.29,t%3.75),pulse(3.24,3.4,t%6.75))
  }
  eyes(gap,y,z,size,look=0,squint=0,brows=false){
    const {r}=this
    for(const a of sides){
      const x=a*gap,h=max(.05,(1-squint)*this.blink)
      if(h<.18){
        curved(r,ink,x,y,z+size*.35,size*.92,size*.42,.2*size)
        continue
      }
      r.group(x,y,z,0,a*.105,0,size,()=>{
        r.ball('fffcf4',0,0,-.035,.99,1.14,.56,0,0,0,.36)
        const dx=clamp(.5+look*.32)*.95-.49-a*.10
        r.ball('211828',dx,.022,.204,.812,.991,.53,0,0,0,.6)
        r.ball('985832',dx,-.199,.352,.695,.765,.39)
        r.ball('190f1c',dx,.079,.412,.668,.786,.41,0,0,0,.52)
        r.ball('ffffff',dx-.29,.52,.75,.266,.289,.141,0,0,0,-1)
        r.ball(milk,dx+.29,-.263,.782,.113,.111,.05,0,0,0,-1)
      },size*h,size)
      if(brows)r.ball('713922',x,y+size*1.48,z-.15,.62*size,.16*size,.22*size,0,.11*a,a*.19)
    }
  }
  mouth(x,y,z,s=1,open=.46){
    const {r,talk}=this
    open=max(open,talk)
    r.group(x,y,z,0,0,0,s,()=>{
      if(open<.16){curved(r,'512936',0,0,.028,.31,-.15,.04);return}
      r.ball('4f1d34',0,-.07,0,.32-.09*open,.09+.22*open,.077)
      r.ball('f85875',0,-.12-.087*open,.052,.18-.04*open,.05+.07*open,.04)
    })
  }
  smile(y,z,s=1,open=.36,look=0){
    const {r}=this
    r.group(0,y,z,0,0,0,s,()=>{
      for(const a of sides){
        const x=a*.39
        if(this.blink<.3)curved(r,ink,x,0,0,.123,.053,.034)
        else{
          r.ball(ink,x+look*.046,0,0,.116,.17*this.blink,.067,0,0,0,.45)
          r.ball('ffffff',x+look*.046-.023,.06,.061,.041,.045,.019,0,0,0,-1)
        }
        r.ball('ff8494',a*.613,-.144,-.065,.14,.074,.04)
      }
      this.mouth(0,-.16,.025,.62,open)
    })
  }
  sign(text,x,y,z,w,h,border=gold,accent='',rotate=0){
    const r=this.r
    r.group(x,y,z,0,0,rotate,1,()=>{
      r.box(border,0,0,0,w,h,.18)
      r.box('fff9df',0,0,.08,w-.095,h-.09,.122,0,0,0,.11)
      r.label(text,0,.012,.149,w-.17,h-.16,navy,accent)
    })
  }
  star(x,y,z,s,twist=0,face=false,tint=sun,spin=0){
    this.r.group(x,y,z,-.06,spin,twist,s,()=>{
      this.r.mesh('star',tint,0,0,0,1,1,.315,0,0,0,.54)
      if(face)this.smile(.018,.295,.62,.42)
    })
  }
  bot(x,y,z,size=1,o={}){
    // Starbean: floppy orange ears, ceramic joints and a cyan dot matrix face.
    const {r,t}=this,bob=sin(t*3.8)*.045
    const {yaw=0,tilt=0,nod=0,roll=0,arms=0,walk=0,jump=0,happy=false,wow=false,ears=0,look=0}=o
    r.group(x,y+jump,z,0,yaw,roll,size,()=>{
      r.group(0,1.16+bob,0,0,0,0,1,()=>{
        r.ball(milk,0,-.018,0,.67,.76,.63,0,0,0,.5)
        r.ball('fbc966',0,-.13,-.5,.53,.56,.36)
        r.drum('e18119',0,.454,0,.56,.16)
        r.drum('ffc234',0,.51,0,.594,.141)
        r.drum('c26216',0,.32,.622,.132,.081,halfPi)
        this.star(0,.094,.71,.294,sin(t*3)*.12,false,'ffc01b')
        for(const a of sides){
          const lift=arms+(a<0?(o.left||0):(o.right||0)+(o.wave||0)*(1.453+.372*sin(t*8)))
          const dz=a*.28*walk
          r.ball('9497ad',a*.594,.128,0,.244,.24,.25)
          r.group(.65*a,.15,0,-.42+dz,0,a*(.54+lift+.076*sin(t*3+a)),1,()=>{
            r.ball(milk,0,-.35,0,.212,.488,.256,0,0,0,.44)
            r.drum('d0c8c5',0,-.62,0,.198,.137)
            r.ball(milk,0,-.83,.02,.27,.312,.3,0,0,0,.54)
            r.ball('963f22',0,-.88,.241,.195,.222,.064)
            r.ball('ffb429',0,-.936,.299,.112,.08,.044)
            for(let j=-1;j<=1;j++)r.ball('ffc238',j*.098,-.79+abs(j)*.034,.304,.045,.058,.026)
          })
        }
      })
      for(const a of sides){
        r.group(a*.34,.68,0,a*walk*.68+.2*jump,0,.11*a,1,()=>{
          r.ball(steel,0,-.1,0,.2,.285,.2)
          r.ball(milk,0,-.303,.02,.243,.32,.251)
          r.ball('f68b17',0,-.485,.104,.306,.204,.38,0,0,0,.55)
          r.ball(cream,0,-.419,.139,.306,.207,.337)
          r.box(steel,0,-.62,.1,.49,.11,.569)
        })
      }
      r.group(0,2.39+bob,0,nod,look*.27,tilt+.039*sin(t*3),1,()=>{
        r.ball(milk,0,0,0,1.29,1.085,1.009,0,0,0,.48)
        r.ball('d99762',0,-.026,.546,1.206,.956,.57,0,0,0,.4)
        r.ball('182236',0,-.024,.6,1.164,.912,.59,0,0,0,.88)
        r.ball(steel,0,1.014,0,.351,.085,.33)
        r.ball(aqua,0,1.061,.028,.187,.055,.176,0,0,0,-.62)
        for(const a of sides){
          r.drum('e4831c',1.214*a,-.118,-.056,.368,.186,0,0,halfPi)
          r.drum(milk,1.31*a,-.118,-.056,.296,.072,0,0,halfPi)
          r.group(.88*a,.614,-.04,.31,a*.1,a*(.74+.12*sin(5*t)+ears),1,()=>{
            r.ball('ffbf38',a*.144,.009,0,.343,.253,.351)
            r.mesh('pear','ff8d15',a*.401,-.378,0,.388,.85,.333,0,0,a*.35,.49)
            r.ball('ffc147',a*.514,-.717,.09,.223,.24,.302)
          })
          const ex=.46*a+look*.083,ey=.092
          if(happy||this.blink<.36)curved(r,'5cfff5',ex,ey,1.15,.218,.166,.046)
          else{
            r.ball('0ef4ef',ex,ey,1.161,.119,(wow?.32:.243)*this.blink,.065,0,a*.36,0,-.92)
            r.ball('deffff',ex-a*.027,ey+.091,1.219,.056,.06,.03,0,0,0,-1)
          }
          for(let j=-1;j<=1;j++)r.box('ff7394',a*(.731+j*.081),-.177+j*.016,1.043-j*.037,.072,.108,.067,0,a*.5,-.18,-.82)
        }
        if(wow||this.talk>.08){
          r.ball('45fffb',0,-.217,1.224,.126,.088+(wow?.102:this.talk*.15),.04,0,0,0,-1)
        }else curved(r,'4cffff',0,-.131,1.205,.173,-.142,.035)
      })
    })
  }
  pet(kind,x,y,z,size=1,o={}){
    const {r,t}=this,cat=kind==='cat',rabbit=kind==='rabbit'
    const coat=rabbit?'fff7f0':cat?'ff9a38':'d98944',ear=rabbit?'ffe7dc':cat?'f38928':'86421d'
    const {yaw=0,tilt=0,nod=0,jump=0,squint=0,look=0,wag=0,arms=0,ears=0}=o
    r.group(x,y+jump,z,0,yaw,0,size,()=>{
      r.group(.48,.61,-.46,.11,-.2,-.58+.53*sin(t*8.8),1,()=>{
        r.ball(coat,.1,.54,0,.235,.72,.226)
        r.ball(cream,.097,1.078,0,.192,.327,.215)
      })
      r.mesh('pear',coat,0,1.04,0,.92,.994,.841)
      r.ball(cream,0,.984,.426,.661,.744,.49)
      for(const a of sides){
        r.ball(coat,.639*a,.534,-.029,.445,.444,.537)
        r.ball(cream,.846*a,.258,.224,.311,.253,.35)
        for(let i=-1;i<=1;i++)r.ball('fffaf4',.853*a+i*.118,.224,.439,.112,.135,.132)
        r.group(.468*a,1.188,.591,-.32-arms*.915,0,a*(-.057+.07*sin(t*7)+arms*.85),1,()=>{
          r.ball(coat,0,-.342,0,.271,.5,.29)
          r.ball(cream,0,-.828,.012,.3,.317,.376)
          for(let i=-1;i<=1;i++)r.ball(milk,i*.137,-.91,.257,.118,.163,.129)
        })
      }
      r.drum(cat?'d93948':'1485d6',0,1.537,0,.842,.24)
      r.drum('ffd246',0,1.384,.9,.18,.068,halfPi)
      this.star(0,1.384,.959,.132,0,false,'ed8814')
      r.group(0,2.383+.036*sin(t*4),.017,nod,look*.181,tilt,1,()=>{
        for(const a of sides){
          if(rabbit){
            r.group(a*.584,.657,-.112,0,0,-a*(.24+ears+.067*sin(t*5)),1,()=>{
              r.ball(coat,0,.69,0,.371,.999,.287)
              r.ball('ffa2ab',0,.726,.134,.235,.762,.176)
            })
          }else if(cat){
            r.mesh('cone',ear,a*.815,.805,-.123,.562,.766,.431,-.37,.07,-a*.376)
            r.mesh('cone','ffb3ad',a*.864,.898,.078,.323,.46,.258,-.31,.07,-a*.376)
          }else{
            r.group(a*.9,.605,-.246,.23,a*.06,a*(.55+ears+.09*cos(t*5.2)),1,()=>{
              r.mesh('pear',ear,a*.226,-.368,0,.472,.82,.364,0,0,a*.124)
              r.ball('b96431',a*.23,-.619,.104,.332,.464,.286)
            })
          }
        }
        r.ball(coat,0,0,0,1.314,1.079,1.002)
        r.ball(cream,0,-.331,.244,1.184,.705,.911)
        if(cat){
          for(let i=-1;i<=1;i++)r.ball('ca5b24',i*.323,.769-abs(i)*.012,.584,.102,.282,.192,.64,0,-i*.14)
          for(const a of sides)for(let j=0;j<2;j++){
            r.rod("884325",[a*.738,-.272-.113*j,1.008],[a*1.467,-.273-.294*j,1.141],.019)
            r.ball('c45e2a',a*1.135,.031+j*.216,.328,.082,.063,.278,0,a*.43,.08*a)
          }
        }else if(!rabbit){
          r.ball(cream,0,.299,.42,.359,.786,.613)
          r.ball('b5622a',-.55,.13,.462,.571,.57,.527)
        }
        this.eyes(.54,.112,.872,.343,look,squint,true)
        for(const a of sides)r.ball('ff9983',.88*a,-.195,.82,.157,.088,.061,0,a*.52)
        this.mouth(0,-.521,1.125,.81,.62+wag*.235)
        if(!cat&&!rabbit)r.ball('ff647e',0,-.713-.055*sin(t*12),1.17,.163,.243,.097)
        for(const a of sides)r.ball('fff5e4',a*.242,-.333,1.034,.328,.236,.225)
        r.ball(cat||rabbit?'f57580':'341e23',0,-.19,1.25,cat?.147:.202,.139,.139,0,0,0,.57)
        r.ball('ffe9e1',-.054,-.135,1.368,.043,.021,.018,0,0,0,-.78)
      })
    })
  }
  wheel(x,y,z,s=1,spin=0,yaw=0,letter=''){
    const r=this.r
    r.group(x,y,z,0,yaw,spin,s,()=>{
      r.drum('20283c',0,0,0,.693,.468,halfPi)
      r.mesh('ring','32384a',0,0,.19,.645,.43,.645,halfPi)
      r.drum('f9ead9',0,0,.253,.407,.091,halfPi)
      r.drum('667994',0,0,.311,.33,.094,halfPi)
      if(letter){
        r.drum('fff4db',0,0,.37,.45,.11,halfPi)
        r.label(letter,0,0,.438,.664,.664,'172f56')
      }else{
        for(let j=0;j<6;j++)r.drum('abc6db',sin(j*TAU/6)*.235,cos(j*TAU/6)*.235,.366,.06,.047,halfPi)
        r.drum('ffc639',0,0,.4,.165,.09,halfPi)
      }
    })
  }
  car(x,y,z,size=1,o={}){
    const {r,t}=this
    const {yaw=-.61,jump=0,tip=0,spin=-t*5,squint=0,missing=false,plate='汽车',body=red}=o
    r.group(x,y+jump,z,0,yaw,tip,size,()=>{
      for(const a of sides)for(const b of sides){
        if(a>0&&b>0&&missing){
          r.drum(ink,a*1.535,.729,b*1.067,.463,.18,halfPi)
          r.drum('c5d3df',a*1.535,.729,b*1.188,.28,.27,halfPi)
        }else this.wheel(a*1.535,.712,b*1.07,1,spin,b<0?PI:0)
      }
      r.group(0,.064*sin(9*t),0,0,0,0,1,()=>{
        r.box('952530',0,.861,0,4.6,.44,1.992,0,0,0,.28,'pillow')
        r.box(body,0,1.342,0,4.893,1.264,2.128,0,0,0,.47,'pillow')
        r.box('fec34b',-.1,.916,0,4.767,.139,2.163)
        r.box(body,-.138,2.013,0,3.397,1.92,1.947,0,0,0,.52,'pillow')
        r.box('bd2637',-.205,2.239,0,3.28,1.372,2.04,0,0,0,.19,'pillow')
        r.box('3995be',-.119,2.24,0,3.231,1.131,2.138,0,0,0,.8,'block')
        r.box('cdf7ff',1.22,2.262,0,1.01,1.248,1.874,0,0,.27,.35,'pillow')
        r.group(1.728,2.321,0,0,halfPi,.018,1,()=>{
          this.eyes(.439,0,0,.349,-.18,squint)
        })
        r.box(body,-.159,2.926,0,3.162,.344,2.006,0,0,0,.44,'pillow')
        r.box('fff8cf',-.221,3.095,0,1.842,.096,.45)
        for(const a of sides){
          r.box(body,-.35,2.267,1.048*a,.176,1.196,.113)
          r.box(cream,-.719,1.776,1.101*a,.342,.085,.094)
          r.box('b8312b',1.158,1.988,1.092*a,.29,.283,.402,0,0,0,.58,'pillow')
          r.drum('f9f4df',2.301,1.402,.723*a,.35,.245,0,0,halfPi)
          r.drum('ffd449',2.44,1.402,.723*a,.273,.177,0,0,halfPi)
          r.ball('fff7ce',2.517,1.429,.715*a,.075,.218,.219,0,0,0,-.63)
          r.ball('842337',-2.354,1.45,.752*a,.118,.276,.23)
          r.ball('ffb133',-2.446,1.45,.752*a,.086,.148,.156)
        }
        r.box(cream,2.317,.895,0,.432,.336,2.024)
        r.box('fff3d4',-2.341,.956,0,.308,.289,2.066)
        this.sign(plate,-.03,1.361,1.098,1.435,.699,'ec861c','车')
        r.group(2.433,1.446,0,0,halfPi,0,1,()=>{
          curved(r,ink,0,-.052,.045,.35,-.138,.059)
          if(this.talk>.27)this.mouth(0,-.103,.079,.76,this.talk)
        })
      })
    })
  }
  bird(x,y,z,s=1,o={}){
    const {r,t}=this
    const {yaw=0,roll=0,nod=0,flap=0,walk=0,open=0,sky=false}=o
    const plume=sky?'36b9f3':'ffdb3d',wing=sky?'2772dd':'ffad1d'
    r.group(x,y,z,0,yaw,roll,s,()=>{
      for(const a of sides){
        const dz=a*walk*.178
        r.rod('e68811',[.21*a,.14,dz],[.205*a,.387,0],.056)
        r.ball('ff901d',.212*a,.112,dz+.082,.158,.11,.234)
        for(const i of sides)r.ball('ffad2d',.212*a+.082*i,.097,dz+.208,.095,.089,.192,.02,.16*i)
        r.group(a*.423,.762,-.078,0,0,a*(.48+.88*flap),1,()=>{
          r.mesh('leaf',wing,.098*a,-.263,0,.444,.241,.25,0,.15,-a*.996)
        })
      }
      r.ball(plume,0,.748,0,.618,.638,.606)
      r.ball(cream,0,.66,.222,.475,.478,.438)
      r.group(0,1.215,.113,nod,0,-.057*sin(4*t),1,()=>{
        r.ball(plume,0,0,0,.737,.65,.686)
        for(const a of sides){
          r.ball(wing,.109*a,.609,-.052,.085,.218,.101,-.37,.04,-a*.66)
          r.ball('ff9867',.448*a,-.071,.53,.117,.069,.04,0,a*.61)
        }
        this.eyes(.282,.062,.573,.164)
        r.ball('832b29',0,-.129,.724,.155,.048+open*.075,.115)
        for(const a of sides)r.ball(a>0?'ff9b1b':'f17a0a',0,-.122+a*(.043+open*.069),.721,.186,.073,.204,-a*open*.18)
      })
    })
  }
  plane(x,y,z,size=1,pitch=0,yaw=-.52,bank=-.06){
    const {t,r}=this
    r.group(x,y,z,bank,yaw,pitch,size,()=>{
      r.ball('f34436',0,0,0,2.28,.695,.693,0,0,0,.52)
      r.ball('fff1d4',.336,-.278,0,1.633,.489,.592)
      r.ball('1866a2',.563,.417,0,.878,.548,.663,0,0,0,.61)
      r.ball('7de0ff',.61,.52,.003,.813,.484,.641,0,0,0,.53)
      r.box(gold,-1.812,.492,0,.63,1.323,.185,0,0,.45,.27,'pillow')
      r.drum(gold,1.776,0,0,.615,.439,0,0,halfPi)
      r.drum(navy,2.084,0,0,.241,.26,0,0,halfPi)
      r.ball('ff582e',2.312,0,0,.289,.261,.26,0,0,0,.5)
      r.group(2.162,0,0,t*27,0,0,1,()=>{
        for(const a of sides){
          r.ball(ink,0,.624*a,0,.073,.67,.123)
          r.ball(sun,0,1.218*a,0,.071,.162,.088)
        }
      })
      for(const a of sides){
        r.ball('ffd43b',-.192,-.157,a*1.284,.647,.107,1.684,0,-a*.13,0,.51)
        r.ball('ef422f',-.367,-.143,a*2.672,.422,.091,.289,0,-a*.13)
        r.ball(red,-1.723,.121,a*.571,.438,.087,.607,0,-a*.12)
        r.rod(navy,[.64,-.476,.274*a],[.806,-.888,.386*a],.057)
        this.wheel(.823,-.908,.412*a,.36,-t*4,a<0?PI:0)
      }
      r.group(.682,.592,.58,0,.31,0,1,()=>this.eyes(.259,0,0,.201,0,0))
      this.star(-.726,.153,.608,.237,0,false,'fffbd6')
    })
  }
  tree(x,y,z,s,crown='5aca56',wind=0){
    const r=this.r
    r.group(x,y,z,0,0,wind,s,()=>{
      r.mesh('cone','a6613d',0,1.596,0,.36,1.76,.302)
      for(const a of sides)r.rod('995738',[0,1.16,0],[a*.76,2.264,0],.13)
      r.ball('2a9d53',0,2.239,-.24,1.519,.946,1.109)
      r.ball('53ba48',.728,2.489,.009,.992,.985,.936)
      r.ball(crown,-.855,2.424,.04,.989,1.034,.887)
      r.ball(crown,.034,3.216,-.061,1.231,1.171,1.119)
      r.ball('85d748',-.415,2.693,.383,.972,.868,.908)
      r.ball('63ce42',.63,2.822,.519,.787,.712,.688)
      for(const a of sides)r.mesh('leaf','aced59',-.039+a*.579,3.178,1.064,.279,.108,.053,0,a*.18,.6*a)
    })
  }
  pine(x,y,z,s,snow=false){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.drum('996548',0,.59,0,.149,1.18)
      for(let j=0;j<3;j++){
        const w=1-j*.189
        r.mesh('cone',snow?['407da5','3197a8','44a7ba'][j]:['259763','36af63','65c942'][j],0,1.48+j*.67,0,w,1,w)
        if(snow)r.mesh('cone','eaffff',0,1.887+j*.67,0,w*.73,.779,w*.73)
      }
    })
  }
  flower(x,y,z,s=1,tone='ff7e97',grow=1,face=false,tilt=0){
    const {r}=this
    r.group(x,y,z,0,0,tilt,s,()=>{
      const h=1.36*(.33+.67*grow)
      r.rod('35984f',[0,0,0],[0,h,0],.057)
      for(const a of sides)r.mesh('leaf',a>0?'68ce32':'3fb756',a*.308,.24+.14*grow,.038,.405,.169,.092,-.27,0,a*(.56+grow*.08))
      r.group(0,h,0,-.175,0,0,.361+.64*grow,()=>{
        for(let i=0;i<7;i++){
          const a=i*TAU/7
          r.group(0,0,0,0,0,a,1,()=>r.ball(tone,0,.398,.0,.232,.312,.164,.98*(1-grow),0,0,.3))
        }
        r.ball('ffd639',0,0,.14,.379,.383,.193)
        if(face)this.smile(.021,.312,.391,.46)
      })
    })
  }
  apple(x,y,z,s=.5,angle=0,face=false){
    const r=this.r
    r.group(x,y,z,0,0,angle,s,()=>{
      r.rod('62351f',[0,.593,0],[.178,1.097,-.025],.069)
      r.mesh('leaf','67c234',-.322,.984,.089,.481,.231,.109,0,.35,-.35)
      for(const a of sides)r.ball('f33630',.243*a,0,0,.713,.891,.854,0,.092,-a*.2,.48)
      r.ball('fff0dc',-.455,.486,.699,.116,.196,.068,0,-.393,-.527,-.47)
      if(face)this.smile(-.048,.833,.947,.53)
    })
  }
  drop(x,y,z,s=1,face=true){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.mesh('drop','24bcf7',0,0,0,.87,1.241,.863,0,0,0,.77)
      r.ball('d5ffff',-.398,.277,.519,.118,.232,.096,-.44,-.42,-.6,-.71)
      r.ball('d4ffff',-.556,.025,.559,.06,.073,.048,0,0,0,-.93)
      if(face)this.smile(-.349,.842,.894,.71)
    })
  }
  fire(x,y,z,s=1,face=true){
    const {r,t}=this
    r.group(x,y,z,0,0,.051*sin(7*t),s,()=>{
      for(const i of sides)r.mesh('drop','ff5822',i*.497,.02,0,.429,.833+sin(7*t+i)*.084,.55,0,.07,-i*.291,.27)
      r.mesh('drop','ff6925',0,.19,0,.776,1.33+.141*sin(10*t),.76,0,0,.064*sin(7*t))
      r.mesh('drop','ffb016',0,-.152,.264,.791,.948,.58,0,0,-.159,-.42)
      r.ball('ffe94a',0,-.504,.49,.578,.534,.432,0,0,0,-.44)
      if(face)this.smile(-.362,.894,.872,.71)
    })
  }
  balloon(x,y,z,s,c,a=0,face=false){
    const r=this.r
    r.group(x,y,z,0,0,a,s,()=>{
      r.mesh('pear',c,0,0,0,.779,1,.804,0,0,PI,.695)
      r.mesh('cone',c,0,-1,0,.147,.144,.14)
      r.ball('fff7fb',-.391,.498,.604,.077,.2,.078,-.32,-.28,-.58,-.74)
      r.ball('fff7fb',-.492,.236,.624,.052,.053,.066,0,0,0,-.65)
      if(face)this.smile(.042,.781,.811,.49)
    })
  }
  fish(x,y,z,s=1,body='ff8a16',yaw=0,face=true,phase=0){
    const {t,r}=this
    r.group(x,y,z,0,yaw,.053*sin(t*3+phase),s,()=>{
      r.group(-.781,0,0,0,sin(t*10+phase)*.534,0,1,()=>{
        for(const a of sides)r.mesh('leaf',body,-.235,.167*a,0,.426,.217,.142,0,0,-a*.671)
      })
      r.ball(body,0,.453,0,.376,.217,.105,0,0,-.43)
      r.ball(body,0,0,0,.856,.568,.511,0,0,0,.51)
      r.ball('fff9de',.033,-.034,0,.266,.568,.526)
      r.ball(cream,.177,-.251,0,.59,.313,.41)
      for(const a of sides){
        r.mesh('leaf',body,-.27,-.16,.465*a,.269,.142,.092,0,a*.51,.31*sin(t*10+phase))
        if(face){
          r.ball(milk,.505,.101,.353*a,.228,.241,.103)
          r.ball(ink,.523,.099,.423*a,.151,.171,.086)
          r.ball(milk,.488,.177,.502*a,.047)
        }
      }
      r.ball('ff8768',.834,-.092,0,.108,.098,.18)
    })
  }
  // A regulation pattern is made from the projected vertices of an icosahedron.
  ball(kind,x,y,z,s,spin=0,face=false){
    const r=this.r,soccer=kind==='soccer',basket=kind==='basket'
    r.group(x,y,z,spin,.6*spin,-.19,s,()=>{
      r.ball(soccer?milk:basket?'f98523':'cbf537',0,0,0,1,1,1,0,0,0,.36)
      if(basket){
        for(const angle of [0,halfPi])r.mesh('hoop','73321e',0,0,0,1.006,.54,1.006,0,0,angle)
        for(const a of sides)r.mesh('hoop','783518',.598*a,0,0,.811,.5,.811,0,a*.13,halfPi)
      }else if(soccer){
        for(let i=0;i<12;i++){
          const angle=i<2?0:(i-2)*PI/5
          const pitch=i===0?halfPi:i===1?-halfPi:(i%2?-.465:.465)
          r.group(0,0,0,pitch,angle,0,1,()=>{
            r.ball(ink,0,0,.957,.322,.322,.055)
            for(let n=0;n<5;n++){
              const a=n*TAU/5
              r.rod(ink,[sin(a)*.242,cos(a)*.242,.964],[sin(a)*.53,cos(a)*.53,.835],.022,.16,false)
            }
          })
        }
      }else for(const a of sides)r.mesh('hoop',milk,0,.621*a,0,.808,.543,.808)
      if(face)this.smile(.076,1,.873)
    })
  }
  bone(x,y,z,s=1,rot=0){
    const r=this.r
    r.group(x,y,z,0,0,rot,s,()=>{
      r.box('ffeec9',0,0,0,1.466,.357,.3)
      for(const a of sides)for(const b of sides)r.ball(cream,.753*a,.153*b,0,.27,.24,.236)
    })
  }
  yarn(x,y,z,s=1,rot=0){
    const r=this.r
    r.group(x,y,z,0,0,rot,s,()=>{
      r.ball('ea3d62',0,0,0,.47)
      for(let i=-2;i<=2;i++)r.mesh('hoop','ff869c',0,i*.068,0,.491-abs(i)*.013,.66,.491-abs(i)*.013,.02*i,.213*i,.58)
      r.mesh('hoop',pink,0,0,0,.5,.7,.5,.178,.27,-.83)
    })
  }
  note(x,y,z,s,c,angle=0){
    const r=this.r
    r.group(x,y,z,0,0,angle,s,()=>{
      r.ball(c,-.064,-.239,0,.231,.141,.143,0,0,.28)
      r.rod(c,[.109,-.212,0],[.109,.419,0],.055)
      r.rod(c,[.13,.419,0],[.331,.31,0],.087)
    })
  }
  hand(x,y,z,s=1,rot=0,side=1,bend=0,skin='ffc386'){
    const r=this.r
    r.group(x,y,z,-bend*.291,0,rot,s,()=>{
      r.ball(skin,0,-.041,0,.718,.724,.266)
      for(let j=0;j<4;j++){
        const u=(j-1.5)*.338
        r.group(side*u,.302,0,bend*(.5+j*.105),0,-u*.33*side,1,()=>{
          const l=[.826,.966,.879,.629][j]
          r.rod(skin,[0,0,0],[0,l*.548,0],.172)
          r.rod(skin,[0,l*.548,0],[0,l*(.548+.453*cos(bend)),l*.452*sin(bend)],.167)
        })
      }
      r.rod(skin,[-.432*side,-.234,.049],[-.871*side,.104,.129],.214)
      r.rod(skin,[-.871*side,.104,.129],[-1.066*side,.404,.217],.199)
      r.box(skin,0,-.736,0,.83,.593,.414)
      r.box('15acbb',0,-.997,0,1.038,.396,.607)
      r.box('63e3d9',0,-.913,.03,1.066,.075,.607)
    })
  }
  person(x,y,z,size=1,adult=false,o={}){
    const {r,t}=this
    const {yaw=0,roll=0,walk=0,hands=0,tilt=0,joy=0,tee=adult?'2094d7':'ff7841',badge=''}=o
    const {skin='ffc38c',hair='5e2e27',pants='344c91',sit=0,nod=0,rest=0,look=0,sad=0,braids=false}=o
    r.group(x,y,z,0,yaw,roll,size,()=>{
      const l=adult?1.275:.926
      for(const a of sides){
        r.group(.31*a,l,0,a*walk*.55+(a>0?(o.lift||0):0),0,.04*a,1,()=>{
          const reach=sit*(adult?.708:.609)
          if(sit)r.rod(pants,[0,0,0],[0,0,reach],.223)
          r.rod(pants,[0,0,reach],[0,-l+.256,reach],.224)
          r.ball(cream,0,-l+.244,reach,.232,.193,.228)
          r.ball(red,0,-l+.186,.123+reach,.252,.19,.411)
          r.box(milk,0,-l+.083,.104+reach,.506,.149,.769,0,0,0,.21,'pillow')
        })
      }
      r.group(0,l+.489+.044*abs(walk),0,0,0,0,1,()=>{
        r.mesh('pear',tee,0,.013,0,.735,.753,.562)
        r.drum(cream,0,.497,0,.426,.162)
        for(const a of sides){
          r.group(.508*a,.222,0,-.306-a*walk*.3,0,a*(.378+hands+(a<0?o.left||0:o.right||0)),1,()=>{
            r.rod(skin,[0,.071,0],[0,-.848,0],.156)
            r.ball(tee,0,-.107,0,.242,.341,.239)
            r.ball(skin,0,-.869,0,.205,.249,.21)
            r.ball(skin,.17*a,-.771,.09,.091,.131,.095)
          })
        }
        if(badge)this.sign(badge,0,-.061,.556,1.038,.56,cream)
        else this.star(0,-.07,.558,.27,.105)
        r.group(0,1.356,0,-.053+nod,.184*look,tilt,adult?.933:1.074,()=>{
          for(const a of sides)r.ball(skin,a*.93,.02,0,.226,.257,.211)
          r.ball(hair,0,.153,-.122,1.056,1.015,.981)
          r.ball(skin,0,0,.083,1.017,.938,.957)
          for(let i=0;i<5;i++){
            const d=(i-2)*.363
            r.ball(hair,d,.747-.256*d*d,.439-.311*d*d,.356,.302,.397,-.03,.096,.39)
          }
          for(const a of sides)r.ball('fc8b72',.623*a,-.184,.847,.183,.085,.059,0,a*.59)
          this.eyes(.395,.037,.926,.216,look,max(rest,joy>.79?1:joy*.24))
          if(sad)for(const a of sides)r.ball(hair,.427*a,.398,.918,.203,.048,.053,0,0,-a*.37)
          r.ball('ffad70',0,-.146,1.036,.099,.08,.078)
          if(sad)curved(r,ink,0,-.441,.986,.226,.143*sad,.037)
          else if(rest>.84)r.ball('673439',0,-.389,.986,.112,.056+.055*sin(t*3.14),.036)
          else{
            this.mouth(0,-.36,.949,.798,o.open??(.49+.22*joy))
            r.box(milk,0,-.391,1.012,.293,.095,.051)
          }
          if(o.beard)for(const a of sides)r.ball(hair,.19*a,-.288,1.002,.282,.094,.136,0,0,-.269*a)
          if(braids){
            for(const a of sides){
              r.ball(hair,.994*a,.074,-.151,.294,.688,.461,0,0,a*.116)
              r.ball(hair,1.056*a,-.445,-.241,.367,.573,.329,0,0,a*.143)
              r.ball(rose,.936*a,.338,.282,.152)
            }
            r.mesh('heart',rose,-.653,.789,.784,.205,.199,.078,0,0,.267)
          }else if(!adult&&o.cap!==false){
            r.ball('1682e1',0,.844,-.039,1.037,.586,.938)
            r.ball('ffbf18',.079,.854,.839,1.038,.109,.559,-.06,0,-.07)
            r.ball('ffd443',0,1.423,0,.131,.081,.126)
          }
          if(o.glasses??(adult&&!braids)){
            for(const a of sides)r.mesh('hoop',navy,.417*a,.04,1.078,.349,.544,.327,halfPi)
            r.rod(navy,[-.095,.059,1.09],[.095,.059,1.09],.029)
          }
        })
      })
    })
  }
  hippo(x,y,z,s,open){
    const r=this.r
    r.group(x,y,z,0,0,.04*sin(this.t*4),s,()=>{
      r.ball('7c70ce',0,.75,-.104,1.181,.751,.922)
      for(const a of sides)r.ball('a597f3',a*.876,.397,.228,.49,.487,.593)
      r.ball('9887e8',0,1.98,.026,1.364,1.377,1.09)
      for(const a of sides){
        r.ball('9586ed',a*.969,2.927,.194,.341,.337,.241)
        r.ball('eca3c2',a*.969,2.911,.357,.209,.199,.14)
      }
      this.eyes(.56,2.939,.684,.269,0,max(0,open-.79)*2.51)
      r.ball('b2a2f4',0,1.304,.995,1.265,.448,.721)
      const half=.095+.387*open
      r.ball('572145',0,1.292+half,1.35,1.116,half+.104,.362)
      r.ball('ff7392',0,1.401,1.535,.684,.214,.317)
      r.group(0,1.718+open*.495,1.152,-open*.192,0,0,1,()=>{
        for(const a of sides)r.box(cream,.534*a,-.252,.463,.344,.451,.252)
        r.ball('c6b2ff',0,.019,0,1.32,.515,.784)
        for(const a of sides){
          r.ball('7965c4',a*.616,.147,.655,.157,.111,.093)
          r.ball('503f8c',a*.619,.165,.695,.106,.076,.088)
        }
      })
    })
  }
  tooth(x,y,z,s=1,wink=0){
    const {r}=this
    r.group(x,y,z,0,0,.06*wink,s,()=>{
      for(const a of sides){
        r.mesh('pear','f9fcff',a*.603,.956,-.005,.511,.907,.6,0,0,a*.128+PI,.63)
        r.ball(milk,a*.491,1.92,0,.974,1.126,.967,0,0,0,.588)
      }
      r.box('fffefc',0,1.885,.088,2.942,2.07,1.866,0,0,0,.52,'pillow')
      this.eyes(.599,2.1,1.006,.219,0,wink)
      this.mouth(0,1.727,1.032,.939,.502)
      for(const a of sides)r.ball('ff8fa4',a*.957,1.877,.988,.189,.084,.058)
    })
  }
  brush(x,y,z,s=1,rz=-.37){
    const r=this.r
    r.group(x,y,z,0,0,rz,s,()=>{
      r.box('168bc7',0,0,0,3.304,.288,.371)
      r.box('6cf2f7',.806,.012,.025,1.995,.413,.489)
      r.label('牙刷',.857,0,.279,.728,.325,'15497a')
      for(let i=0;i<8;i++)r.box(i%3?milk:blue,-1.507+i*.129,.296,.015,.147,.407,.304)
    })
  }
  telescope(x,y,z,s=1,rx=0,ry=0){
    const r=this.r
    r.group(x,y,z,rx,ry,0,s,()=>{
      for(const a of sides){
        r.drum(navy,.59*a,0,0,.521,1.278,halfPi)
        r.drum('2787ca',.59*a,0,.45,.563,1.051,halfPi)
        r.drum(gold,.59*a,0,.357,.568,.191,halfPi)
        r.drum('283454',.59*a,0,.959,.628,.293,halfPi)
        r.ball('44cbf0',.59*a,0,1.084,.509,.503,.132,0,0,0,.94)
        r.ball('b3ffff',.59*a-.157,.181,1.207,.117,.145,.034,0,0,0,-1)
      }
      r.box(navy,0,0,.371,.849,.244,.592)
      r.drum(steel,0,0,.713,.193,.782,halfPi)
    })
  }
  // Small set pieces are reused by the teaching loops and playable scenes.
  planter(x,y,z,s,tone,label='',accent=''){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.mesh('pot',tone,0,.501,0,.827,.5,.83)
      r.drum('824a33',0,.922,0,.68,.077)
      if(label)this.sign(label,0,.51,.758,1.37,.657,'fcc771',accent)
    })
  }
  box(x,y,z,s,color,label,opening=0){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.box(color,0,.633,0,1.982,1.277,1.44)
      r.box('a15e30',0,1.26,0,1.826,.062,1.337)
      r.box('a87246',0,.64,.723,.39,1.233,.057)
      r.group(0,1.297,-.701,-opening*1.597,0,0,1,()=>{
        r.box('ffbf67',0,0,.751,2.119,.224,1.575)
        r.box('ffdf8a',0,.02,.761,.393,.239,1.61)
      })
      if(label)this.sign(label,0,.635,.793,1.671,.801,'ba702e')
    })
  }
  bell(x,y,z,s,tone){
    const r=this.r
    r.group(x,y,z,0,0,.13*sin(this.t*6),s,()=>{
      r.mesh('hoop',gold,0,.53,0,.179,.58,.184,halfPi)
      r.mesh('pot',tone,0,0,0,.543,.475,.556,PI)
      r.ball('ffe346',0,-.474,0,.147)
    })
  }
}
module.exports=Object.assign(Toys,{palette,cream,milk,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,curved})
