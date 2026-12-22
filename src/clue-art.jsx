import React from 'react'

// All drawings use the same 160 × 104 stage. Parts move around explicit pivots,
// leaving a readable illustration at rest and when reduced motion is enabled.
const ink='#193358',white='#fffdf2',gold='#ffd04c',orange='#ff923e',red='#ff5a52'
const blue='#3d89e7',mint='#55e2bf',green='#49bf69',pink='#ff92ab',wood='#c5794b',cream='#ffda98'
const p=(d,fill='none',stroke=ink,w=3)=><path {...{d,fill,stroke}} strokeWidth={w}/>
const line=(d,stroke=ink,w=3)=>p(d,'none',stroke,w)
const oval=(cx,cy,rx,ry,fill=ink,stroke='none',w=3)=><ellipse {...{cx,cy,rx,ry,fill,stroke}} strokeWidth={w}/>
const dot=(cx,cy,r,fill=ink,stroke='none',w=3)=>oval(cx,cy,r,r,fill,stroke,w)
const box=(x,y,width,height,rx,fill,stroke=ink,w=3)=><rect {...{x,y,width,height,rx,fill,stroke}} strokeWidth={w}/>
const at=(x,y,scale=1,angle=0)=>'translate('+x+' '+y+') rotate('+angle+') scale('+scale+')'
function Move({to,origin='80px 52px',type='sway',delay=0,time=1.7,children}){
  return <g className={'clueMotion clue-'+type} style={{'--to':to,transformOrigin:origin,animationDelay:delay+'s',animationDuration:time+'s'}}>{children}</g>
}
const shadow=(y=88,rx=40)=>oval(80,y,rx,6,'#162a5840')
const shine=(x,y,r=1,delay=0)=><g transform={at(x,y,r)}><Move type="twinkle" origin="0px 0px" delay={delay}>
  {p('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',white,'none')}
</Move></g>
const burst=(x=80,y=50)=><g transform={at(x,y)}><Move origin="0px 0px" type="twinkle">
  {line('M-42 -9l-8 -4M-40 1l-9 3M41 -8l8 -5M41 3l8 3',white,4)}
</Move></g>
const bubbles=(x,y)=><g transform={at(x,y)}>{[0,1,2].map(i=><Move key={i} to="translateY(-28px)" type="puff" delay={i*.26} time={1.4}>
  {dot(i===1?-6:3,-i*10,i===0?5:3,'#b3fffb80',white,1.8)}
</Move>)}</g>
const sparkles=<>{shine(27,30,.85)}{shine(126,65,.66,.37)}{shine(35,68,.4,.6)}</>
const breeze=<Move to="translateX(26px)" type="puff">{line('M-10 34H27q13 0 13 -7t-11 -3M-5 41H51M8 48H30q11 0 9 8',white,3)}</Move>
function Cloud({x,y,s=1,color=white}){
  return <g transform={at(x,y,s)}>{p('M-25 7a10 10 0 0 1 6 -19a15 15 0 0 1 28 -3a12 12 0 0 1 16 6Q40 4 25 7Z',color,'none')}</g>
}
const palettes={
  bay:['#71ccff','#ffefb5'],ice:['#4ca5ff','#defaff'],sea:['#3ecee4','#2163ad'],
  meadow:['#6ed1ff','#d0f9cb'],sand:['#5acbff','#fff1ad'],table:['#ff9b72','#ffe7a9'],
  room:['#888afa','#eacafc'],night:['#283579','#7566b5'],rain:['#41508e','#82bde2'],
  jungle:['#197d8a','#9df4ac'],magic:['#774bcb','#db91f9']
}
export function Scenery({place,id}){
  const [a,b]=palettes[place]
  return <>
    <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient></defs>
    {box(0,0,160,104,0,'url(#'+id+')','none')}
    {['bay','meadow','sand','ice'].includes(place)&&<>
      <Cloud x={22} y={28} s={.65}/><Cloud x={148} y={46} s={.71}/>
      {p('M-2 80L16 60L28 67L51 49L94 78L133 51L172 78V110H-2Z',place==='meadow'?'#78ce8d':'#719ed2','none')}
      {place==='ice'&&p('M-4 74L19 64L26 72L55 52L67 71L124 78L147 60L168 68V110H-4Z','#c6f4ff','none')}
      {p('M-3 78Q26 68 69 77T165 75V108H-3Z',place==='meadow'?'#a1df69':place==='ice'?'#f4fcff':'#33b6da','none')}
      {place==='sand'&&p('M-4 79Q72 74 164 83V110H-4Z','#ffe3a2','none')}
      {place==='bay'&&line('M6 88h28m-15 7h25m67 -5h16m5 -8h19','#8ffaf4',3)}
    </>}
    {place==='sea'&&<>
      {p('M20 0L-5 65V0M50 0L17 84L83 0M115 0L54 99L129 0','#ffffff25','none')}
      {p('M0 104Q-3 59 12 62Q20 78 13 83Q33 49 34 68L23 92Q46 77 48 90L38 104M160 104Q163 45 150 54L146 80Q131 51 129 65L137 95L113 89L112 104','#116795','none')}
      {p('M-5 90Q22 87 63 96T165 87V110H-5Z','#21588e','none')}
      {dot(16,23,4,'none','#cbffff',2)}{dot(23,14,2,'#cbffff')}
    </>}
    {(place==='room'||place==='table')&&<>
      {line('M10 0V80M28 0V80M46 0V80M64 0V80M82 0V80M100 0V80M118 0V80M136 0V80M154 0V80','#ffffff2b',8)}
      {box(0,77,160,27,0,place==='room'?'#9c7bc8':'#e88851','none')}
      {line('M0 78H160M0 93H25M121 86H160','#fff0d580',3)}
    </>}
    {(place==='night'||place==='magic')&&<>
      {dot(36,15,2,white)}{dot(125,31,1.5,white)}{dot(117,87,1.8,white)}{dot(46,74,1.7,white)}
      {dot(11,60,1.6,white)}{dot(138,53,1.4,white)}{dot(62,94,1.5,white)}
      {place==='night'&&p('M0 76L22 89L50 81L78 95L110 77L136 89L160 64V110H0Z','#273b76','none')}
    </>}
    {place==='jungle'&&<>
      {p('M0 0H44Q44 25 30 18Q38 44 14 29Q20 56 0 62ZM160 0H120Q110 23 140 24Q124 47 160 50Z','#116d68','none')}
      {p('M0 104V56Q18 59 15 76Q50 56 30 94Q89 75 119 95Q105 67 138 77Q147 50 160 55V104Z','#329764','none')}
      {line('M0 104L24 77M160 97L142 78M7 10L32 32','#87d368',3)}
    </>}
  </>
}
const eyes=(x,y,w=13)=><>{oval(x-w,y,3,4)}{oval(x+w,y,3,4)}{dot(x-w-1,y-1,1,white)}{dot(x+w-1,y-1,1,white)}</>
const cheeks=(x,y,w=19)=><>{oval(x-w,y,5,3,pink)}{oval(x+w,y,5,3,pink)}</>
const smile=(x,y)=><g transform={at(x,y)}>{line('M-5 0Q0 6 5 0',ink,2.4)}</g>
const ripples=<>{line('M20 85q9 -5 18 0t18 0t18 0t18 0t18 0t18 0t18 0','#cefffb',3)}{line('M46 95h20m35 -2h11','#6aebf4',3)}</>
const splash=(x,y)=><g transform={at(x,y)}><Move type="puff" to="translateY(-14px)" delay={.2}>{line('M-10 -3l-6 -5M-5 -9l-2 -8M5 -3l6 -9',white,4)}</Move></g>
const beak=p('M70 46Q80 39 90 46L80 54Z',gold,ink,2)
const feet=<>{oval(63,84,15,6,orange,ink)}{oval(97,84,15,6,orange,ink)}</>
function Buddy({outfit}){
  return <>{shadow(91,37)}{feet}
    {p('M47 72C36 86 31 69 45 52C47 8 110 6 115 52C129 69 124 86 113 72Q104 90 80 86Q56 90 47 72',ink)}
    {p('M54 54C50 26 73 25 80 37C87 25 110 26 106 54Q119 83 80 84Q41 83 54 54',white,'none')}
    {eyes(80,43)}{cheeks(80,51)}{beak}
    {outfit==='hat'?<Move to="translateY(-7px) rotate(-8deg)" origin="76px 36px">
      {p('M46 35Q45 9 77 9Q105 8 112 31L93 36L55 40Z',blue)}
      {dot(78,9,4,gold,ink,2)}{line('M76 12Q58 14 60 33','#8cdfef',4)}
      {p('M45 32Q88 23 116 28Q131 35 114 37Q93 32 47 39Z',mint)}
    </Move>:<>
      <Move to="rotate(-22deg)" origin="102px 63px">{p('M98 59Q122 80 144 54L150 70Q126 94 98 72Z',red)}
        {line('M132 64l5 13m-13 -10l4 14','#ffdf94',4)}</Move>
      {p('M48 54Q78 64 111 53Q118 54 116 66Q85 79 46 67Q42 60 48 54',red)}
      {line('M60 60l-3 9m14 -7l-2 9m16 -9l1 9m10 -10l3 8','#ffdf94',4)}
    </>}
  </>
}
const harbour={
  fish:['sea','Fins, scales and bubbles',()=><>
    {bubbles(119,59)}
    <Move to="translate(11px,-6px) rotate(4deg)">
      <Move to="scaleX(.55) rotate(-17deg)" origin="56px 54px" time={.8}>
        {p('M57 54Q31 22 22 31L29 54L22 77Q35 82 57 54',orange)}
        {line('M30 43L46 53M30 67L46 56','#e85a46')}
      </Move>
      {p('M61 35L69 16Q89 16 93 37M62 65L68 83L91 69',orange)}
      {p('M44 54Q80 2 114 54Q80 102 44 54',gold)}
      {line('M65 44q8 6 0 12m-7 -3q8 6 0 12m16 -17q8 6 0 12','#ea813d')}
      {p('M91 33Q116 43 114 54Q110 69 91 73Q76 52 91 33',orange)}
      {dot(99,47,5)}{dot(100,45,2,white)}{smile(107,56)}
    </Move>
  </>],
  hat:['meadow','Shade for two little eyes',()=><>{dot(20,18,11,gold)}<Buddy outfit="hat"/>{shine(127,48,.75)}</>],
  penguin:['ice','Webbed feet waddling on ice',()=><>
    <Move to="translateX(10px) rotate(9deg)" origin="80px 84px">
      {p('M40 -10H120Q139 71 80 78Q21 71 40 -10',ink)}
      {oval(80,21,32,49,white)}
      {p('M42 8Q16 35 23 54Q37 58 51 24M118 8Q144 35 137 54Q123 58 109 24',ink)}
      <Move to="translateY(-13px)">{p('M44 89Q41 58 68 69L76 87L63 83L55 90L51 84Z',orange)}</Move>
      <Move to="translateY(-12px)" delay={.6}>{p('M116 89Q119 58 92 69L84 87L97 83L105 90L109 84Z',orange)}</Move>
    </Move>{shine(26,74,.7)}
  </>],
  seal:['bay','Whiskers peeking out of the water',()=><>
    <Move to="translateY(17px) rotate(5deg)">
      {p('M43 84C17 3 143 3 117 84Z','#8da3c5')}
      {oval(80,67,30,22,'#d7e1ed')}{eyes(80,45,17)}
      {oval(80,56,9,6)}{line('M80 60v6q-8 9 -15 1M80 66q8 9 15 1')}
      {line('M61 59L26 54M61 63H23M61 67L26 73M99 59L134 54M99 63H137M99 67L134 73',ink,2)}
    </Move>
    {box(0,83,160,25,0,'#33b6da','none')}{ripples}
  </>],
  boat:['bay','Wind filling a sail',()=><>
    {breeze}<Move to="translate(10px,4px) rotate(5deg)" origin="78px 80px">
      {line('M74 12V74',ink,4)}{p('M74 10L50 17L74 23Z',red)}
      {p('M81 17Q112 32 121 62H81Z',white)}
      {p('M81 28Q101 36 109 45H81Z',red,'none')}
      {p('M67 28L35 62H67Z',gold)}
      {p('M26 70H127L111 86H42Z',wood)}{line('M42 76H110',cream)}
    </Move>{ripples}
  </>],
  key:['magic','A lock springs open',()=><>
    {shadow(91,34)}
    <Move to="translateY(11px)">{line('M60 55V31a20 20 0 0 1 40 0v1',ink,15)}
    {line('M60 55V31a20 20 0 0 1 40 0v1','#b9efff',9)}{line('M63 25q3 -9 14 -11',white)}</Move>
    {box(46,41,68,46,10,gold)}{line('M53 51v-2h49',white)}
    {p('M47 72Q76 86 113 68V79Q111 86 104 86H55Q47 86 47 78Z',orange,'none')}
    <Move to="rotate(90deg)" origin="80px 62px">{dot(80,59,8)}{p('M77 62L74 74H86L83 62',ink)}</Move>
    {burst(80,37)}{shine(118,26,.76,.55)}
  </>],
  bucket:['sand','Building a sandcastle',()=><>
    {shadow(88,52)}{p('M38 85L42 61H99L106 85Z',cream)}
    {p('M54 83L58 43H87L92 83Z',gold)}
    {p('M66 84V72a7 7 0 0 1 14 0V84','#9a573d')}
    <Move to="translateY(-19px)">
      {p('M48 51L54 21Q73 17 92 21L98 51Z',red)}
      {line('M54 39Q27 6 73 9Q119 6 93 39')}
      {line('M59 27l-2 14',white)}{box(44,47,58,8,4,orange)}
    </Move>
    {p('M114 81L131 49L139 52L123 84Z',mint)}
    {box(127,39,19,12,5,mint)}{dot(26,90,3,wood)}
  </>],
  scarf:['ice','Staying warm in a cold wind',()=><>{breeze}<Buddy/>{shine(121,28,.65)}</>]
}

const leaf=(x,y,r=-15)=><g transform={at(x,y,1,r)}>{p('M0 0Q0 -18 25 -15Q20 4 0 0',green,ink,2.4)}{line('M1 -1L13 -9',ink,2)}</g>
const plate=<>{shadow(91,56)}{oval(80,80,61,14,white,ink)}{oval(80,79,49,8,'#bbdaef')}</>
const market={
  apple:['meadow','A crunchy snack with two seeds',()=><>
    {shadow()}<Move to="rotate(9deg) translateY(-4px)">
      {line('M78 40Q85 17 71 11',wood,5)}{leaf(81,27)}
      {p('M80 34C39 10 32 71 62 84Q70 88 80 83Q101 95 111 62Q96 58 105 48Q94 45 110 33Q96 24 80 34',red)}
      {p('M80 41Q65 31 56 48Q51 72 75 78Q86 75 91 76L104 64L96 56L100 48L94 39Z','#ffedc5','none')}
      {oval(74,58,3,6)}{oval(86,58,3,6)}{line('M56 35l-5 5',white)}
    </Move>{shine(122,38,.78)}
  </>],
  banana:['table','Peeling a curved yellow fruit',()=><>
    {shadow()}<Move to="rotate(-9deg)">
      {p('M41 60Q91 76 101 19L114 22Q115 103 41 74Z','#fff2bc')}
      {p('M29 56Q61 76 85 48L103 62Q77 97 30 68Z',gold)}
      <Move to="rotate(26deg)" origin="88px 51px">{p('M79 52Q116 26 132 58Q119 46 99 68Z',gold)}</Move>
      {line('M45 70q12 6 26 1',orange)}{line('M29 58l2 9',ink,6)}
    </Move>{shine(66,29)}
  </>],
  carrot:['meadow','Pulling a root out of the soil',()=><>
    {p('M-3 54Q19 50 42 57T164 54V108H-3Z','#966049','none')}
    <Move to="translateY(-15px)">
      {p('M79 48Q54 42 61 29Q69 26 74 40Q68 19 80 19T86 39Q97 22 102 34Q105 46 79 48',green)}
      {p('M59 52Q58 39 80 40T100 52Q97 73 78 96Q64 83 59 52Z',orange)}
      {line('M61 55h15m9 12h10M69 77h9','#cc5534')}
    </Move>
    {line('M22 73h12m75 16h10m-3 -19h5M44 91h3','#d78c5c',4)}{shine(37,36,.7)}
  </>],
  cheese:['table','Milk and a wedge full of holes',()=><>
    {plate}<g transform="translate(-6,4)">{p('M42 18H61V32L71 46V73Q52 81 32 73V46L42 32Z',white)}{box(39,12,25,9,3,blue)}{box(32,46,39,17,1,'#73cee8','none')}</g>
    <g transform="translate(34 23) scale(.74)"><Move to="translateY(-13px) rotate(-7deg)">
      {p('M42 44L91 23L119 48L42 59Z','#fff29c')}{p('M42 44L119 48V82H42Z',gold)}
      {dot(61,62,8,orange)}{dot(88,71,6,orange)}{dot(103,58,5,orange)}{oval(85,36,9,4,orange)}
    </Move></g>{shine(110,25)}
  </>],
  bread:['table','Two warm slices pop up',()=><>
    {shadow()}<Move to="translateY(-19px)" type="hop">
      {[-1,1].map(n=><g key={n} transform={at(80+n*13,57,1,n*12)}>
        {p('M-15 17V-7C-30 -25 29 -28 15 -7V17Z',wood)}
        {p('M-11 13V-8C-23 -20 21 -20 11 -8V13Z',cream,'none')}
      </g>)}
    </Move>
    {box(33,50,94,35,11,red)}{line('M48 54H111',ink,4)}{dot(109,68,8,white,ink)}{line('M109 68l3 -4')}
    {line('M43 61h14','#ffbaa0',4)}{burst(81,38)}
  </>],
  egg:['table','A chick breaks out',()=><>
    {plate}<Move to="translateY(-11px)">
      {dot(80,51,24,gold,ink)}{eyes(80,49,11)}{cheeks(80,54,16)}{p('M74 54L80 50L86 54L80 59Z',orange,ink,2)}
      <Move to="rotate(14deg)" origin="80px 34px">{p('M55 38Q59 19 80 19Q101 19 105 38L93 32L83 39L72 32L64 39Z',white)}</Move>
    </Move>{p('M49 57L62 66L70 56L82 66L94 55L102 65L111 57Q108 84 80 84T49 57',white)}{sparkles}
  </>],
  strawberry:['meadow','A green cap and tiny seeds outside',()=><>
    {shadow()}<Move to="rotate(-9deg)">
      {p('M80 87Q24 47 54 29Q80 17 106 29Q136 47 80 87Z',red)}
      {p('M80 26Q57 5 54 18L68 27L48 35L70 34L80 44L89 34L111 36L93 27L104 14Q94 11 80 26',green)}
      {[60,80,100,68,91,80].map((x,i)=><g key={i}>{oval(x,i<3?48:i<5?59:71,2.5,4,cream)}</g>)}
    </Move>{sparkles}
  </>],
  tomato:['table','Red sauce for pasta',()=><>
    {plate}{p('M40 77Q49 40 80 51Q111 40 120 77Z',gold)}
    {line('M52 72q17 -30 38 3m-22 -1q17 -29 40 2m-30 -2q12 -23 31 -8',orange,4)}
    <Move type="puff" to="translateY(24px)">{dot(80,34,6,red,ink,2)}</Move>
    {p('M51 58Q55 39 83 47Q99 41 113 57Q107 72 96 58Q84 73 74 58Q65 68 51 58',red)}
    {p('M80 47Q58 37 77 35Q82 22 86 38L97 36L85 47',green,ink,2)}
    <Move to="rotate(-12deg)" origin="77px 22px">{p('M58 14H100L91 24H85V31H74V24H68Z',red)}{line('M73 23h13',white,3)}</Move>
  </>]
}

const room={
  book:['room','Pages turning',()=><>
    {shadow(88,56)}
    {box(22,29,116,54,5,blue)}{p('M28 22Q57 15 80 28Q103 15 132 22V73Q105 67 80 80Q55 67 28 73Z',white)}
    {line('M80 28V80')}{line('M38 36h26m-26 9h30m-30 9h24M93 38h27M93 47h22M93 56h27','#8c9bc3')}
    <Move to="scaleX(-1)" origin="80px 55px">
      {p('M80 28Q96 14 116 11V61Q98 61 80 80Z','#fff2bc',ink,2)}
      {line('M90 33l16 -7M90 43l16 -7M90 53l16 -7',wood,2)}
    </Move>{shine(33,14,.62)}
  </>],
  box:['room','A surprise under the lid',()=><>
    {shadow()}{box(43,43,74,43,5,red)}{box(72,43,16,43,1,gold)}{line('M47 54h21m24 0h21','#c73d4f',5)}
    <Move to="translate(-6px,-18px) rotate(-8deg)">
      {p('M79 37C31 39 61 4 79 37C100 7 125 41 79 37',gold)}
      {box(37,34,86,17,4,red)}{box(71,34,18,17,2,gold)}
    </Move>{burst(80,48)}{shine(95,40,.75)}
  </>],
  pencil:['table','A point drawing on paper',()=><>
    {shadow(91,56)}{p('M33 31H111L130 87H21Z',white)}
    {line('M40 64q10 -20 16 0q8 17 18 0Q82 51 84 61',blue,3)}
    <Move to="translate(21px,-4px) rotate(5deg)">
      {p('M70 72L77 50L111 11L125 23L91 61Z',gold)}
      {p('M70 72L77 50L91 61Z',cream)}{p('M70 72L74 61L81 67Z',ink)}
      {p('M104 19L114 8Q118 5 129 16L119 31Z',pink)}
      {line('M86 50l20 -23',white,3)}
    </Move>{shine(44,40,.63)}
  </>],
  chair:['room','Four legs and a soft cushion',()=><>
    {shadow(91)}{box(47,15,66,54,12,wood)}{box(55,23,50,21,5,cream)}
    {box(47,61,11,29,3,wood)}{box(102,61,11,29,3,wood)}
    {box(40,58,80,13,4,wood)}
    <Move type="hop" to="translateY(-13px) rotate(-5deg)">
      {box(39,44,82,17,8,mint)}{line('M48 51h57',white,2)}
    </Move>{burst(80,47)}
  </>],
  clock:['room','Two hands moving at different speeds',()=><>
    {shadow(92)}{dot(80,50,39,red,ink)}{dot(80,50,32,white,ink,2)}
    {Array.from({length:12},(_,i)=><g key={i} transform={'rotate('+i*30+' 80 50)'}>{line('M80 22v4',ink,2.7)}</g>)}
    <Move type="turn" to="rotate(360deg)" origin="80px 50px">{line('M80 50V25',blue,4)}</Move>
    <Move type="turn" to="rotate(30deg)" origin="80px 50px">{line('M80 50L95 43',ink,5)}</Move>
    {dot(80,50,5,gold,ink,2)}{burst()}
  </>],
  mirror:['magic','A smile in the glass',()=><>
    {box(74,76,12,22,6,gold)}{oval(80,45,33,38,gold,ink)}{oval(80,45,27,32,'#93def4',ink,2)}
    <Move to="translateX(5px)">{eyes(78,41,11)}{cheeks(78,49,15)}{smile(78,51)}</Move>
    <Move to="translate(16px,5px)" type="puff">{line('M58 44L81 19M60 53L85 25',white,4)}</Move>
    {sparkles}
  </>],
  bell:['magic','Ringing with a swing',()=><>
    <Move to="rotate(-35deg)" origin="80px 20px">
      {dot(80,20,10,orange,ink)}<Move to="rotate(33deg)" origin="80px 42px">{dot(82,77,11,orange,ink)}</Move>
      {p('M48 70Q57 65 57 51Q57 25 80 25T103 51Q103 65 112 70V78H48Z',gold)}
      {line('M68 43q3 -9 12 -9',white,4)}{line('M53 69h54',orange,4)}
    </Move>{burst(80,52)}
  </>],
  door:['room','An entrance opens to the garden',()=><>
    {shadow(91,50)}{box(43,10,74,80,4,wood)}{box(50,17,60,72,1,'#73d6fa')}{dot(99,33,8,gold)}
    {p('M51 71Q76 40 109 69V87H51Z',green,'none')}
    <Move to="scaleX(.35)" origin="51px 50px">
      {box(50,17,58,72,2,'#ee9963')}{box(58,25,42,27,3,wood)}{box(58,65,42,17,3,wood)}
      {dot(98,58,5,gold,ink,2)}
    </Move>{shine(128,64,.8)}
  </>]
}
const sea={
  whale:['bay','A giant back and a spout',()=><>
    <Move to="translateY(6px)">
      {p('M12 85Q25 37 81 53Q111 65 137 74V88Z','#467bb7')}{dot(44,69,4)}{dot(45,68,1.4,white)}{smile(33,75)}
      <Move type="puff" to="translateY(-10px) scale(1.12)" origin="66px 54px">
        {p('M65 53Q57 29 30 39C20 24 48 10 65 34Q64 18 78 17Q87 16 78 34Q110 9 111 33Q107 38 101 34Q82 31 71 53Z','#c6f9ff','#309bd6',2)}
        {dot(42,15,4,white)}{dot(109,17,3,white)}
      </Move>
    </Move>{ripples}
  </>],
  dolphin:['bay','A long nose leaping above the water',()=><>
    <Move type="hop" to="translate(13px,-19px) rotate(12deg)">
      {p('M31 80Q38 50 62 45L51 32Q71 29 78 40Q105 32 115 56L132 60Q136 67 116 68Q78 49 43 82L42 94L30 85L15 86L24 75Z','#55b7de')}
      {p('M44 76Q67 44 115 66Q85 54 44 76',white,'none')}{dot(103,51,3)}
      {p('M71 57L61 75Q78 72 84 59','#55b7de',ink,2)}
    </Move>{splash(35,68)}{ripples}
  </>],
  turtle:['sea','Swimming with hard armour',()=><>
    <Move to="translate(13px,-6px)">
      {oval(105,50,17,13,green,ink)}{dot(110,46,3)}{smile(114,52)}
      {p('M33 58Q38 15 69 21Q93 22 101 59Z','#6cbd65')}
      {line('M39 42H95M60 25L54 42L63 57M75 24L80 42L75 58','#23685c')}
      {oval(66,59,38,8,cream,ink)}<Move to="rotate(-36deg)" origin="81px 56px">{p('M70 56Q72 81 93 81L85 57',mint)}</Move>
      {oval(42,66,9,7,green,ink)}
    </Move>{bubbles(141,53)}
  </>],
  crab:['sea','Sideways steps and two pincers',()=><>
    <Move to="translateX(-20px)">
      {[-1,1].map(n=><g key={n} transform={'translate(83 55) scale('+n+' 1)'}>
        {line('M18 5L35 -7M19 11L34 16L38 27M14 15L23 24L24 31',ink,5)}
        <Move to="rotate(22deg)" origin="18px 5px">{p('M29 -3Q51 2 50 -25L39 -15L33 -30Q17 -20 29 -3',red)}</Move>
      </g>)}
      {oval(83,58,28,18,red,ink)}{dot(72,40,9,white,ink)}{dot(94,40,9,white,ink)}{eyes(83,40,11)}{smile(83,59)}
    </Move>
  </>],
  shark:['bay','A fin cutting the water',()=><>
    <Move to="translateX(33px)">{p('M34 82Q59 54 49 19Q93 41 95 82Z','#55749c')}
      {line('M59 33Q81 53 84 69','#96c0d8',4)}{splash(37,77)}
    </Move>{ripples}
  </>],
  octopus:['sea','Eight curling arms',()=><>
    {Array.from({length:8},(_,i)=><g key={i} transform={at(80,54,.9,i*45)}>
      <Move to="rotate(16deg)" origin="0px 0px" delay={i*.08}>
        {line('M0 16Q12 30 1 43Q-9 49 -11 40',ink,13)}{line('M0 16Q12 30 1 43Q-9 49 -11 40','#ed82bf',8)}
      </Move>
    </g>)}
    {dot(80,51,23,'#f895ce',ink)}{eyes(80,48,10)}{smile(80,55)}{bubbles(130,58)}
  </>],
  shell:['sand','A pearl in a sea animal’s home',()=><>
    {shadow(89)}{p('M45 77Q35 59 51 56Q33 40 55 37Q48 21 68 26Q79 7 92 26Q112 20 105 38Q129 37 112 57Q129 69 110 78Z',pink)}
    {line('M80 76L57 43M80 76L70 30M80 76L94 31M80 76L108 44','#c25389')}
    {oval(80,76,39,12,'#ba5591',ink)}<Move to="translateY(-10px)">
      {dot(80,65,16,'#e1f3ff',ink,2)}{dot(75,59,5,white)}
    </Move>{shine(97,48)}
  </>],
  wave:['bay','A curl of water breaking into foam',()=><>
    <Move to="translateX(20px) rotate(4deg)">
      {p('M-28 91C33 90 44 -10 110 32Q128 44 113 58Q102 46 92 53Q67 78 175 87L180 116H-30Z','#168dce','#174e82')}
      {p('M42 53Q73 3 110 32Q128 44 113 58Q97 40 81 58Q78 44 70 51T54 53Z','#c9fcff','none')}
      {line('M30 89Q47 64 62 64M51 93L65 77','#6cf1ea',5)}
    </Move>{splash(110,36)}{ripples}
  </>]
}

const weather={
  sun:['bay','Light rising over the horizon',()=><>
    <Move to="translateY(-28px)">
      <Move type="turn" to="rotate(45deg)" origin="80px 64px">
        {Array.from({length:8},(_,i)=><g key={i} transform={'rotate('+i*45+' 80 64)'}>{line('M80 34V30',gold,6)}</g>)}
      </Move>
      {dot(80,64,23,gold,'#e47333')}{eyes(80,60,10)}{smile(80,67)}{cheeks(80,66,15)}
    </Move>
    {box(0,77,160,29,0,'#33b6da','none')}{ripples}
  </>],
  star:['night','Five points twinkling at night',()=><>
    <Move to="rotate(18deg) scale(.8)">
      {p('M80 10L92 35L122 40L100 61L106 89L80 75L54 89L60 61L38 40L68 35Z',gold)}
      {line('M53 44l19 -3l8 -16',white,3)}{eyes(80,50,12)}{smile(80,56)}
    </Move>{sparkles}
  </>],
  moon:['night','A changing shape in the sky',id=><>
    {dot(80,48,36,'#ffecab',ink)}
    {dot(59,42,8,'#e7bf66')}{dot(69,64,5,'#e7bf66')}{dot(86,28,5,'#e7bf66')}
    <clipPath id={id+'disc'}>{dot(80,48,36)}</clipPath>
    <g clipPath={'url(#'+id+'disc)'}>
      <Move to="translateX(48px)">{dot(101,38,33,'#464991')}</Move>
    </g>{sparkles}
  </>],
  cloud:['rain','Floating drops of rain',()=><>
    {[53,71,91,109].map((x,i)=><g key={x} transform={at(x,52)}>
      <Move to="translate(-8px,31px)" type="puff" delay={i*.15} time={1.35}>{p('M0 0Q-10 14 0 14T0 0','#7dfaff',white,1.5)}</Move>
    </g>)}
    <Move to="translateX(11px)"><Cloud x={73} y={44} s={1.5} color="#c6dcff"/><Cloud x={70} y={39} s={1.4}/>
      {eyes(69,37)}{smile(69,41)}
    </Move>
  </>],
  snowman:['ice','A carrot nose and buttons',()=><>
    {shadow(94)}{oval(80,73,28,23,white,ink)}{dot(80,70,3)}{dot(80,81,3)}
    <Move to="rotate(18deg)" origin="80px 54px">
      {dot(80,37,22,white,ink)}{eyes(80,34,10)}{p('M80 38L108 42L80 45Z',orange,ink,2)}
      {box(56,53,48,9,4,red)}{box(63,5,34,15,4,ink)}{box(55,17,50,6,3,ink)}
    </Move>{sparkles}
  </>],
  snowflake:['night','Six icy arms drifting down',()=><>
    <Move to="translate(6px,9px) rotate(60deg)">
      {Array.from({length:6},(_,i)=><g key={i} transform={'rotate('+i*60+' 80 49)'}>
        {line('M80 49V12M68 20L80 31L92 20','#bcfaff',5)}
      </g>)}{dot(80,49,9,blue,white)}
    </Move>{sparkles}
  </>],
  rainbow:['meadow','Colours growing after rain',()=><>
    <Move to="scaleY(.5)" origin="80px 75px">
      {[red,orange,gold,green,blue,'#7859c8'].map((c,i)=><g key={c}>
        {line('M'+(21+i*7)+' 76a'+(59-i*7)+' '+(59-i*7)+' 0 0 1 '+(118-i*14)+' 0',c,8)}
      </g>)}
    </Move>
    <Cloud x={30} y={79} s={.9}/><Cloud x={130} y={79} s={.9}/>{shine(98,24,.92)}
  </>],
  lightning:['rain','A bright zigzag in a storm',()=><>
    {line('M25 51l-9 19m29 -10l-12 25m90 -26l-8 21m23 -16l-7 12','#8cccf5',3)}
    <Cloud x={76} y={42} s={1.72} color="#25376d"/><Cloud x={75} y={36} s={1.64} color="#697eac"/>
    <Move to="scale(1.13) translateX(4px)" origin="80px 40px">
      {p('M80 33L56 66H78L66 93L108 51H87L101 33Z',gold,white)}
    </Move>{burst(82,54)}
  </>]
}
const animals={
  dog:['meadow','A tail wagging beside a bone',()=><>
    {shadow(89)}<Move to="rotate(46deg)" origin="97px 63px">
      {p('M85 65Q122 49 117 21Q143 59 98 76Z',wood)}{p('M112 44Q121 32 117 21Q134 41 125 51Z',white)}
    </Move>
    {oval(83,68,31,20,cream,ink)}{oval(97,83,12,6,white,ink)}
    {dot(58,52,29,cream,ink)}
    {p('M36 29Q11 36 21 54T42 37Z',wood)}{p('M75 26Q103 27 96 53Q88 66 78 42Z',wood)}
    {oval(70,50,10,12,wood)}{eyes(58,49,12)}{oval(58,63,18,11,white)}{oval(58,58,7,5)}
    <g transform="translate(58 72) rotate(-8)">
      {p('M-18 -4C-23 -17 -36 -6 -27 0C-36 6 -23 17 -18 4H18C23 17 36 6 27 0C36 -6 23 -17 18 -4Z',white)}
    </g>
  </>],
  cat:['room','Pointed ears and twitching whiskers',()=><>
    {shadow(91)}<Move to="rotate(-8deg)">
      {p('M46 51L43 14L67 30Q80 26 93 30L117 14L114 51Q126 88 80 88T46 51',orange)}
      {p('M51 28L61 36L52 40M109 28L99 36L108 40',pink,ink,2)}
      {line('M59 53q6 -9 12 0M89 53q6 -9 12 0M80 62q-6 10 -12 3M80 62q6 10 12 3')}
      {p('M76 58H84L80 62Z',pink,ink,2)}
      <Move to="scaleY(.6)" origin="80px 60px">{line('M60 60L30 55M60 65L27 70M100 60L130 55M100 65L133 70',ink,2.4)}</Move>
    </Move>{shine(30,34,.6)}
  </>],
  mouse:['room','Two round ears peeking through a hole',()=><>
    {p('M38 81V55a42 42 0 0 1 84 0V81Z',ink)}
    <Move to="translateY(17px)">
      {dot(62,46,16,'#9babc9',ink)}{dot(98,46,16,'#9babc9',ink)}
      {dot(62,46,10,pink)}{dot(98,46,10,pink)}{oval(80,63,26,22,'#acbcdb',ink)}
      {eyes(80,59,11)}{oval(80,67,6,4,pink,ink,2)}{line('M64 65l-17 -3M64 70h-19M96 65l17 -3M96 70h19',white,2)}
    </Move>{box(0,81,160,24,0,'#9c7bc8','none')}{p('M95 94L104 78L133 83V94Z',gold)}{dot(120,87,3,orange)}
  </>],
  rabbit:['meadow','Long ears hopping out of the grass',()=><>
    {shadow(91)}<Move to="translateY(-10px)" type="hop">
      {[-1,1].map(n=><g key={n} transform={at(80+n*12,56,1,n*15)}>
        <Move to={'rotate('+n*13+'deg)'} origin="0px 0px">{oval(0,-20,10,25,white,ink)}{oval(0,-20,5,19,pink)}</Move>
      </g>)}
      {oval(80,68,33,24,white,ink)}{eyes(80,65,13)}{cheeks(80,72,21)}{smile(80,75)}{oval(80,71,4,3,pink)}
    </Move>{p('M12 104L7 80L38 94L40 81L59 101L91 97L124 87L118 100L150 82L143 110',green,'none')}
  </>],
  elephant:['jungle','Big ears and a nose spraying water',()=><>
    {oval(45,50,23,30,'#a8b5dc',ink)}{oval(115,50,23,30,'#a8b5dc',ink)}
    {oval(45,50,16,22,pink)}{oval(115,50,16,22,pink)}
    {dot(80,48,35,'#9db3da',ink)}{eyes(80,45,17)}
    <Move to="rotate(-13deg)" origin="80px 58px">
      {line('M80 60Q74 92 104 86Q123 82 118 65',ink,22)}{line('M80 59Q74 92 104 86Q123 82 118 65','#9db3da',16)}
      {line('M74 67h12m-10 8l11 -2m26 -6l11 -1','#566e9a',2)}{splash(122,54)}
    </Move>{bubbles(140,46)}
  </>],
  tiger:['jungle','Black stripes hiding in the grass',()=><>
    <Move to="translateX(12px)">
      {dot(54,27,13,orange,ink)}{dot(106,27,13,orange,ink)}{oval(80,54,38,34,orange,ink)}
      {p('M64 24L71 39L72 22M84 21L80 39L76 21M96 24L89 39L88 22M44 47L60 53L44 55M116 47L100 53L116 55',ink)}
      {oval(80,69,22,14,white)}{eyes(80,50,14)}{p('M73 61H87L80 67Z',ink)}{smile(80,70)}
    </Move>
    {p('M0 104Q9 51 39 64L43 92L51 68L76 104M160 104Q151 54 130 62L115 89L104 76L90 104',green,ink,2)}
  </>],
  monkey:['jungle','Swinging from a branch',()=><>
    {line('M0 8Q79 17 160 8',ink,14)}{line('M0 8Q79 17 160 8',wood,8)}
    <Move to="rotate(19deg)" origin="80px 13px">
      {line('M46 12L61 62M115 12L100 62',ink,13)}{line('M46 12L61 62M115 12L100 62',wood,8)}
      {dot(46,12,7,cream,ink)}{dot(115,12,7,cream,ink)}
      {dot(54,59,13,cream,ink)}{dot(106,59,13,cream,ink)}{dot(80,58,29,wood,ink)}
      {p('M80 46C52 24 48 81 80 81C112 81 108 24 80 46',cream,'none')}{eyes(80,55,11)}{smile(80,68)}
    </Move>{leaf(12,18,40)}
  </>],
  frog:['meadow','Jumping from a lily pad',()=><>
    {box(0,75,160,29,0,'#3eb8c9','none')}{ripples}{oval(78,84,48,11,'#36985f',ink)}
    <Move type="hop" to="translate(6px,-22px)">
      {oval(80,62,35,20,'#82d850',ink)}
      {[61,99].map(x=><g key={x}>{dot(x,46,15,'#82d850',ink)}{dot(x,45,10,white)}{dot(x,45,5)}</g>)}
      {line('M58 62Q80 82 102 62')}{cheeks(80,60,24)}
      {oval(54,79,11,5,green,ink)}{oval(106,79,11,5,green,ink)}
    </Move>{splash(32,78)}
  </>]
}
export const scenes={...harbour,...market,...room,...sea,...weather,...animals}

// Matching a whole picture to a pictogram would solve many listening questions.
// Show a characteristic detail first. Other exercises use the full scene.
const details={
  fish:[14,30,72],hat:[36,3,96],penguin:[28,39,100],seal:[31,34,98],
  boat:[50,4,87],key:[27,19,108],bucket:[36,21,99],scarf:[49,29,99],
  apple:[41,10,83],banana:[43,35,90],carrot:[39,16,84],cheese:[23,19,99],
  bread:[32,14,96],egg:[36,29,88],strawberry:[49,23,71],tomato:[40,13,85],
  book:[51,14,84],box:[33,8,90],pencil:[40,34,86],chair:[34,28,90],
  clock:[46,25,68],mirror:[41,22,82],bell:[37,35,86],door:[53,30,76],
  whale:[14,7,100],dolphin:[49,14,96],turtle:[22,16,79],crab:[66,15,80],
  shark:[24,10,96],octopus:[28,45,83],shell:[38,9,83],wave:[49,8,93],
  sun:[35,29,90],star:[41,3,80],moon:[32,23,85],cloud:[24,37,106],
  snowman:[44,28,80],snowflake:[46,21,65],rainbow:[11,11,86],lightning:[39,22,84],
  dog:[65,25,82],cat:[41,9,80],mouse:[32,22,81],rabbit:[37,4,82],
  elephant:[58,39,90],tiger:[39,16,81],monkey:[24,1,100],frog:[38,22,90]
}
export function frameFor(word,detail){
  if(!detail)return '0 0 160 104'
  const [x,y,w]=details[word]
  return [x,y,w,w*104/160].join(' ')
}
