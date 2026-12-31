// Static vector illustrations for the Reef edition. Rebuild with node build-reef.cjs.
'use strict';
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const root=join(__dirname,'assets','reef');
mkdirSync(root,{recursive:true});
const outline='#102035', lemon='#ffeb40', chalk='#fffcf1';
const defs=`<defs>
<linearGradient id="lemon" x2=".25" y2="1"><stop stop-color="#fff264"/><stop offset=".42" stop-color="#ffec37"/><stop offset="1" stop-color="#ffda21"/></linearGradient>
<linearGradient id="honey" x2=".4" y2="1"><stop stop-color="#ffdd21"/><stop offset="1" stop-color="#ffac0b"/></linearGradient>
<linearGradient id="sky" x2=".4" y2="1"><stop stop-color="#218cee"/><stop offset="1" stop-color="#75eeff"/></linearGradient>
<linearGradient id="reef" x2=".85" y2="1"><stop stop-color="#46f3da"/><stop offset=".9" stop-color="#139dc1"/></linearGradient>
<linearGradient id="rose" x2=".33" y2="1"><stop stop-color="#ff7161"/><stop offset="1" stop-color="#ee3438"/></linearGradient>
<radialGradient id="peach"><stop stop-color="#fa8068"/><stop offset="1" stop-color="#ffab4b" stop-opacity="0"/></radialGradient>
<pattern id="stitch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path stroke="#71330e" stroke-width="2" opacity=".18" d="M0 0V9M0 0H9"/></pattern>
<pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle fill="#bf6309" opacity=".23" cx="3" cy="3" r="1.4"/></pattern>
</defs>`;
function save(name,title,view,content) {
 const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="${title}">
${defs}<g stroke="${outline}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${content}</g>
</svg>\n`;
 writeFileSync(join(root,name+'.svg'),art);
}
const p=(d,fill='none',more='')=>`<path d="${d}" fill="${fill}" ${more}/>`;
const g=(t,art,attr='')=>`<g transform="${t}" ${attr}>${art}</g>`;
const dot=(x,y,r,c,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attr}/>`;
const ellipse=(x,y,rx,ry,c,attr='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${attr}/>`;
const plain='stroke="none"';
const faceOutline='M191 115 Q208 97 233 107 T288 106 Q310 96 336 105 T388 104 T441 104 Q469 115 495 104 T548 103 Q580 94 606 114 Q616 126 609 151 T611 204 T614 251 Q606 274 613 295 T616 350 Q605 373 614 395 T615 440 Q613 458 591 455 T548 458 T492 452 T439 453 T390 456 T338 454 T290 457 T244 453 Q209 463 211 434 Q217 410 207 387 T204 332 Q212 311 200 289 T197 244 Q204 219 194 198 T190 155 Q180 129 191 115Z';
function hole(x,y,rx,ry,angle,side=false){
 return g(`translate(${x} ${y}) rotate(${angle})`,
 ellipse(0,2,rx,ry,'#fff783')+ellipse(0,0,rx,ry,side?'#c7790a':'#e2b911')+
 p(`M${-rx} 0 A${rx} ${ry} 0 0 1 ${rx} 0 Q${-rx*.38} ${-ry*1.22} ${-rx} 0`,'#aa790a'),plain);
}
const sponge=p('M580 104 Q621 99 641 120 Q681 142 672 164 T673 208 T677 251 T676 294 T677 337 T670 381 T667 422 Q670 440 633 451 L583 456Z','url(#honey)')+
 p('M605 115L653 136L667 159C649 137 633 143 614 137Z','#fff45b',plain)+
 [[643,171,10,16,16],[631,211,6,8,10],[653,242,12,20,-15],[644,316,8,14,24],[650,369,12,18,-7],[636,415,8,10,5]].map(a=>hole(...a,true)).join('')+
 p(faceOutline,'url(#lemon)')+p('M197 139Q198 108 232 118Q259 126 280 116T333 114M396 114Q415 103 439 114M523 117Q565 104 584 115','none','stroke="#fffba2" stroke-width="7"')+
 p('M215 398Q229 446 271 434Q298 426 324 439T381 440T434 437T495 442T548 440Q591 445 612 426L608 446Q588 451 564 451L225 451Z','url(#dots)',plain)+
 [[222,148,20,14,-36],[212,181,7,6,0],[267,126,6,5,0],[392,130,11,6,-15],[567,143,15,19,29],[591,177,7,6,-22],[582,266,10,7,31],[220,248,8,13,-17],[255,399,16,20,-25],[281,420,7,7,0],[231,368,9,6,25],[572,400,19,13,-40],[590,380,6,8,5],[528,430,10,7,-21],[474,414,11,9,-22]].map(a=>hole(...a)).join('');
function eye(x,y,shift,focus) {
 const pupil=g(`translate(${shift} ${focus})`,dot(0,0,42,'url(#sky)','stroke-width="4"')+
  Array.from({length:18},(_,i)=>g(`rotate(${i*20})`,p('M0 31V37','none',`stroke="${i%2?'#216ead':'#eafffc'}" stroke-width="3"`))).join('')+
  dot(0,0,29,'#07121f','stroke-width="3"')+dot(-10,-12,9,'#fff',plain)+dot(10,7,4,'#e0faff',plain));
 return g(`translate(${x} ${y})`,
 p('M-42 -71L-55 -95M-5 -84L-7 -111M36 -77L44 -103','none','stroke-width="12"')+
 ellipse(0,0,83,87,'#fffef8')+p('M-76 23Q-29 108 54 60A77 82 0 0 1 -76 23','#e1eff5',plain)+pupil);
}
const cheek=g('',ellipse(0,0,48,35,'url(#peach)')+
 p('M-33 16C-67 -31 -8 -55 32 -14Q43 -1 38 7Q14 -14 -11 0','url(#lemon)','stroke="#da7632" stroke-width="4"')+
 ellipse(-7,-12,37,27,'url(#peach)',plain)+dot(-18,-14,4.2,'#d34a25',plain)+dot(-5,-23,4.3,'#d34a25',plain)+dot(3,-9,4.3,'#d34a25',plain));
const grin=p('M249 320C309 364 475 371 547 315C519 345 487 418 408 425C333 428 307 380 249 320Z','#6b1c21')+
 p('M339 398Q344 374 384 389Q407 374 441 416Q386 438 339 398Z','#fe817a','stroke-width="4"')+
 p('M384 389L393 397','none','stroke-width="3"')+
 p('M248 321C324 375 482 363 547 315M237 324Q241 310 257 315M535 311Q550 309 556 321','none','stroke-width="6"')+
 p('M350 354L348 387L385 390L388 357M398 357L400 389L437 385L435 354',chalk,'stroke-width="4"')+
 p('M354 427Q383 445 430 431','none','stroke="#da7632" stroke-width="5"');
const smile=p('M243 320Q387 405 548 316M234 325Q241 308 256 316M535 310Q548 305 555 320','none','stroke-width="6"')+
 p('M350 360L347 393L383 397L386 362M398 362L400 396L437 393L435 360',chalk,'stroke-width="4"')+
 p('M356 409Q389 425 431 409','none','stroke="#da7632"');
const nose=p('M401 313C389 285 351 287 357 259C366 228 422 252 428 301','url(#lemon)')+
 p('M368 262Q373 251 387 257','none','stroke="#fff9ab" stroke-width="6"');
function face(focus=0,happy=true){
 return sponge+eye(301,237,18,focus)+eye(470,235,-16,focus)+g('translate(259 305)',cheek)+g('translate(536 302) scale(-1 1)',cheek)+(happy?grin:smile)+nose;
}
const collar=p('M215 431L661 417L658 476L609 504H214Z',chalk)+p('M604 442L660 422L657 474L607 500Z','#c8e0e9')+
 p('M320 446L352 482L391 452L436 483L468 450',chalk,'stroke-width="4"');
const pants=p('M219 494L609 494L661 469L656 535L606 557L219 556Z','#b76531')+
 p('M605 496L661 469L656 535L606 557Z','#8f4324')+p('M222 498H604V553H222Z','url(#stitch)',plain)+
 p('M232 509H284V523H232ZM310 509H359V523H310ZM438 509H493V523H438ZM520 509H581V523H520ZM618 505L649 491V504L618 518Z',outline,plain)+
 p('M270 556L265 580Q306 593 346 580L341 556ZM471 556L465 579Q511 593 551 579L545 557Z','#bd6c32');
const tie=p('M372 454L415 454L405 480L424 527L394 551L364 527L384 481Z','url(#rose)')+p('M384 481L405 480')+p('M382 520L392 494','none','stroke="#ff8e78"');
function body(focus,laugh){return collar+pants+face(focus,laugh)+p('M320 456L352 482L392 457L435 483L465 456',chalk,'stroke-width="4"')+tie}
function limb(d){return p(d,'none','stroke-width="25"')+p(d,'none','stroke="#ffea40" stroke-width="16"')}
const leftSleeve=p('M205 350Q151 338 146 384L177 411L211 389Z',chalk);
const rightSleeve=p('M662 347Q717 332 726 392L676 417L647 383Z',chalk);
const palm=p('M-10 16Q-29 18 -43 -3L-56 -22C-67 -40 -49 -49 -38 -36L-26 -23L-29 -63C-30 -82 -9 -84 -8 -64L-4 -35L9 -71C15 -86 34 -78 29 -63L19 -29L38 -45C51 -55 63 -39 52 -27L32 -2Q25 19 8 19','url(#lemon)')+p('M-23 -23Q-6 -23 -6 -9','none','stroke-width="3"');
const shoe=p('M-10 -6L23 -6Q34 -13 40 6L81 0L81 31L-21 31L-22 15Z','#162238')+
 p('M-18 -23Q7 -16 24 -24L26 -12C44 -32 56 -57 84 -49C118 -39 120 18 72 22H-13Q-31 8 -18 -23Z','#142235','stroke="#081629"')+
 p('M65 -31Q79 -44 92 -29','none','stroke="#e6eff3" stroke-width="8"')+
 p('M-15 19H19','none','stroke="#345375"');
const leg=p('M-10 -6H11L9 110H-9Z',lemon)+p('M-17 45H19L17 126H-16Z',chalk)+
 p('M-13 57H15','none','stroke="#ef433e"')+p('M-13 68H14','none','stroke="#21a1e6"')+g('translate(0 146)',shoe);
const legs=(a,b)=>g(`translate(308 571) rotate(${a}) scale(-1 1)`,leg)+g(`translate(514 571) rotate(${b})`,leg);
const cap=p('M-52 -43L41 -46Q58 -43 60 -23L64 39Q62 51 47 54L-51 54Q-68 50 -67 38L-63 -26Q-63 -41 -52 -43Z','#0796ae')+
 p('M-53 -53H42Q54 -53 54 -40V27Q54 39 41 39H-48Q-59 39 -59 26V-41Q-59 -53 -53 -53Z','#62f6e3')+
 p('M-34 22L-25 -35H-9L10 -7L15 -35H33L23 22H8L-11 -7L-16 22Z',outline,plain)+p('M-45 -41H-35M-47 -39V-30','none','stroke="white" stroke-width="4"');
const heldCap=limb('M173 378 Q123 455 92 335')+g('translate(85 280) rotate(-13)',cap)+p('M86 342Q48 342 38 314C31 293 50 294 63 309Q65 289 80 295L108 304Q123 303 122 322L106 338','url(#lemon)')+
 p('M63 310L67 320M91 308L94 322','none','stroke-width="3"')+leftSleeve;
const logo=dot(404,282,400,'#33c3cd',plain);
save('avatar','海绵宝宝', '168 58 456 456',logo+g('rotate(-6 400 290)',body(0,true)));
const hero=g('rotate(-8 410 400)',legs(27,-25)+body(0,true)+heldCap+
 limb('M692 379Q764 336 724 215')+rightSleeve+g('translate(721 204) rotate(16)',palm));
save('welcome','海绵宝宝与 N 键帽', '-24 20 845 810', hero);

// Three independent prints for the studio, toolkit and sign-off pages.
const glasses=g('',dot(299,235,94,'none','stroke-width="11"')+dot(474,233,94,'none','stroke-width="11"')+
 p('M570 225L661 196M210 221L190 212','none','stroke-width="11"')+
 p('M232 201Q239 177 271 165M423 186Q439 168 461 163','none','stroke="#95e6eb" stroke-width="8"'));
const earphones=p('M192 253C145 -12 713 -35 654 258','none','stroke="#0f2639" stroke-width="32"')+
 p('M192 247C147 -15 704 -32 654 253','none','stroke="#6087a4" stroke-width="6"')+
 g('rotate(9 185 235)',ellipse(183,251,28,58,'#184667')+ellipse(169,250,17,49,'#1ae3ce'))+
 g('rotate(-8 663 264)',ellipse(664,260,47,72,'#0a233d')+ellipse(680,262,40,63,'#166382')+ellipse(684,262,30,49,'#4decd8')+
 p('M673 283L674 243L684 242L695 263L694 239', 'none','stroke-width="8"'));
const laptop=g('translate(4 0)',p('M42 463L460 465L534 682L84 678Z','#206c8a')+
 p('M38 446Q32 429 51 429L422 427Q445 427 452 444L516 660L91 660Z','#57dbd9')+
 p('M51 455L102 645M65 442H420','none','stroke="#bef8e3" stroke-width="7"')+
 p('M84 654L514 656L646 641L669 656L537 685H104Q83 684 84 654Z','#0b486a')+
 p('M85 654H510L644 641L652 654L532 671H100Z','#71e1da')+
 g('translate(275 541) skewX(14)',dot(0,0,53,lemon)+p('M-34 29L-23 -29H-8L11 -3L15 -29H32L23 29H7L-10 2L-15 29Z',outline,plain))+
 g('translate(122 488) rotate(-8)',p('M0 -28L7 -9L29 -10L12 4L20 25L0 12L-17 26L-13 4L-28 -9L-8 -10Z','#ff896a','stroke-width="4"')));
const desk=p('M68 640Q380 589 748 627L767 668Q406 747 51 685Z','#95503b')+
 p('M55 627Q368 559 744 611L765 648Q450 721 42 670Z','#ffb455')+
 p('M63 634L124 627M97 668L169 671M640 664L717 651','none','stroke="#db733d" stroke-width="7"');
const studio=desk+g('translate(32 0) rotate(6 400 340)',body(15,false)+earphones+limb('M178 369Q113 431 173 499')+leftSleeve+rightSleeve+
 limb('M693 391Q761 498 572 543')+g('translate(574 544) rotate(-102) scale(.74)',palm))+laptop+
 g('translate(663 553) rotate(-4)',p('M42 15Q88 5 80 41Q76 65 43 60','none','stroke-width="15"')+p('M-41 -4H52L47 76Q5 93 -34 75Z','#ff6764')+ellipse(6,-4,47,10,chalk)+ellipse(6,-3,40,5,'#87432f',plain)+p('M-15 36L-3 48L19 27','none','stroke="white" stroke-width="6"'));
save('studio','戴着耳机写代码的海绵宝宝','15 -5 797 742', studio);
const openHands=limb('M186 382 Q130 523 41 400')+limb('M678 387Q727 507 832 388')+
 g('translate(41 404) rotate(-67)',palm)+g('translate(827 395) rotate(65) scale(-1 1)',palm)+leftSleeve+rightSleeve;
const toolkit=g('translate(-29 0) rotate(-2 412 343)',body(-4,true)+glasses+openHands);
save('tools','海绵宝宝的工具箱','-96 62 1000 542',toolkit);
const hat=g('translate(405 97) rotate(8)',
  p('M-110 11Q-165 -17 -117 -55Q-28 -111 125 -65Q192 -37 127 9Z',chalk)+
  p('M-110 -16Q-43 -38 128 -14V17H-110Z','#194a6d')+
  p('M-111 -4Q-206 23 -166 38Q-107 52 110 12L129 1Q-10 -20 -111 -4Z','#235679')+
  p('M-9 -61V-27M-30 -43Q-10 -22 13 -42M-20 -55H3','none','stroke="#1c486d" stroke-width="6"')+dot(-9,-68,6,'#fff'));
const sailor=g('rotate(-5 410 422)',legs(5,-6)+body(0,true)+hat+leftSleeve+rightSleeve+
 limb('M188 389 Q121 516 230 509')+g('translate(225 508) rotate(99) scale(.67)',palm)+
 limb('M692 394 Q751 435 779 305')+g('translate(780 299) rotate(24)',palm));
save('sailor','海绵宝宝的水手装','84 -8 795 821',sailor);
const flower=p('M-11 -10C-163 -176 36 -172 23 -24C167 -152 178 47 46 19C177 175 -31 161 3 40C-58 191 -218 71 -32 19C-194 74 -161 -97 -11 -10Z','none','stroke-width="10"')+dot(6,8,16,'none','stroke-width="8"');
const bubble=g('',dot(0,0,48,'#bafefa1a','stroke="#cbfcff" stroke-width="1.5" opacity=".8"')+
 p('M-36 -18Q-30 -31 -17 -35','none','stroke="#fff" stroke-width="7"')+dot(-6,-39,3,'white',plain)+
 p('M39 6Q39 24 21 33','none','stroke="#88ffe8" stroke-width="4"')+p('M14 38Q-5 45 -24 32','none','stroke="#eca0e1" stroke-width="3"'));
const diamonds=p('M-19 0 Q-2 -2 0 -28 Q2 -2 19 0 Q2 2 0 28Q-2 2 -19 0Z','#fffbd4',plain);
const ornaments=
 [[122,177,.39,16,'#8eeffb'],[742,270,.61,-12,'#57f5d6'],[1520,670,.7,28,'#7ecbf4'],[962,706,.32,32,'#d2ffda'],[527,781,.43,-27,'#44daca']].map(([x,y,s,r,c])=>g(`translate(${x} ${y}) scale(${s}) rotate(${r})`,flower,`stroke="${c}" opacity=".32"`)).join('')+
 [[67,621,.48],[94,566,.2],[175,738,.19],[229,232,.27],[757,375,.26],[744,418,.56],[1408,225,.65],[1461,162,.32],[1493,278,.15],[1392,665,.42],[1365,717,.25],[1218,756,.15],[872,601,.41],[851,638,.15],[1272,121,.2],[1265,696,.38],[821,162,.12],[500,705,.16],[337,825,.23]].map(([x,y,s])=>g(`translate(${x} ${y}) scale(${s})`,bubble)).join('')+
 [[792,493,.63],[775,510,.26],[1196,136,.45],[1424,536,.9],[1456,549,.36],[80,318,.4],[573,672,.41],[576,241,.3],[947,741,.28]].map(([x,y,s])=>g(`translate(${x} ${y}) scale(${s})`,diamonds)).join('');
save('bubbles','海水里的光斑与气泡','0 0 1600 900',ornaments);
save('star','珊瑚海星','-51 -51 102 102',g('rotate(12)',p('M-11 -14Q-6 -46 2 -47T14 -14Q48 -18 46 -10T22 10Q37 43 28 43T-1 26Q-30 50 -33 40T-23 7Q-55 -10 -45 -15T-11 -14Z','#ff775d','stroke-width="4"')+
  p('M-6 -20L0 -36M27 -8H35M-13 25L-21 32','none','stroke="#ffcb8b" stroke-width="5"')+dot(6,10,3,'#e44441',plain)+dot(-7,15,2,'#e44441',plain)+dot(18,20,2.7,'#e44441',plain)));
