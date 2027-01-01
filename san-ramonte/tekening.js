// San Ramonte – tekeningen. Alles is code: geen plaatjes om te laden.
// bg = stilstaande achtergrond (wordt één plaatje, dat is licht voor de oude iPad), fg = wat beweegt of aan te tikken is.
(function(){
'use strict';
var BG={},FG={},ITEM={},x,y,i;
var seed=7;function R(a,b){seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647}
function P(d,f,x){return '<path d="'+d+'" fill="'+f+'" '+(x||'')+'/>'}
function E(x,y,a,b,f,q){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" '+(q||'')+'/>'}
function K(d,c,w,q){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+(q||'')+'/>'}
function G(t,s,q){return '<g transform="'+t+'" '+(q||'')+'>'+s+'</g>'}
function lin(id,a,b,c){return '<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/>'+(c?'<stop offset=".55" stop-color="'+c+'"/>':'')+'<stop offset="1" stop-color="'+b+'"/></linearGradient>'}
function rad(id,c,o){return '<radialGradient id="'+id+'"><stop stop-color="'+c+'" stop-opacity="'+o+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>'}
var INK='#21132e',h='';
var DEFS='<defs>'+lin('sky','#1c2a66','#ffb27a','#7d4f9c')+lin('wallA','#e9a45c','#8c4750')+lin('wallB','#c9727a','#5b3468')+lin('wallC','#8f9fc0','#4b4377')+lin('pl','#a77a86','#3c2853')+lin('mt','#8a6fb4','#4a4684')+lin('mtl','#ffc2a0','#9a6aa5')+lin('hill','#3f5a74','#2c3560')+lin('inA','#e8a860','#b0614a')+lin('inB','#3f8a88','#2b5670')+lin('inC','#6b4a44','#3a2438')+lin('dusk','#2a3a78','#ffb98a','#a8639a')+lin('win','#fff0a0','#ff9d3c')+rad('glow','#ffc35a',.75)+rad('moon','#fff3c8',.6)+'</defs>';
function hot(id,l,s,q){return '<g class="hot" id="'+id+'" tabindex="0" role="button" aria-label="'+l+'" '+(q||'')+'>'+s+'</g>'}
function vlak(id,l,d){return hot(id,l,'<path d="'+d+'" fill="transparent"/>')}
function bord(x,y,s,f,q){return '<text class="sign" x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+f+'" '+(q||'')+'>'}
function cloud(x,y,s,c,l){return G('translate('+x+' '+y+') scale('+s+')',P('M-190 40C-170 5-120 15-112 5C-110-50-40-62-18-25C5-75 92-62 92-8C125-25 160-2 152 22C178 20 200 30 205 42C90 56-90 56-190 40Z',c)
 +K('M-80 14C-92-22-44-36-38-8C-36 10-62 10-60-6M24 18C4-34 70-46 76-10C78 14 44 14 46-6C48-16 60-14 60-6M118 24C112 4 138 2 137 16',l,5))}
function pine(x,y,s){return G('translate('+x+' '+y+') scale('+s+')',P('M0-90C8-60 22-48 26-42C18-42 14-42 12-40C20-22 34-14 38-8C28-8 22-8 20-6C28 8 42 16 46 22H-46C-36 12-26 4-20-6C-28-6-32-7-38-8C-26-18-16-30-12-40C-18-40-22-41-26-42C-14-54-6-68 0-90Z','#27405a')+P('M0-90C8-60 22-48 26-42C18-42 14-42 12-40C20-22 34-14 38-8C28-8 22-8 20-6C28 8 42 16 46 22H10C8-20 4-60 0-90Z','#1c2c4c'))}
function house(x,y,w,t,c,r,k){return G('translate('+x+' '+y+') skewX('+k+')',P('M0 0V-'+t+'H'+w+'V0Z',c)+P('M'+w*.6+' 0V-'+t+'H'+w+'V0Z','rgba(30,15,60,.3)')+P('M-10-'+(t-6)+'L'+w*.45+'-'+(t+40)+'L'+(w+11)+'-'+(t-4)+'Z',r)+P('M14-'+(t-22)+'h15v22h-15zM'+(w-32)+'-'+(t-26)+'h14v20h-14z','#ffd46e'))}
function win(x,y,w,t,sh){var a='M'+x+' '+(y+t)+'V'+(y+w*.35)+'C'+x+' '+(y-w*.12)+' '+(x+w)+' '+(y-w*.12)+' '+(x+w)+' '+(y+w*.35)+'V'+(y+t)+'Z';
 return P(a,'url(#win)','stroke="'+INK+'" stroke-width="7"')+K('M'+(x+w/2)+' '+(y+4)+'V'+(y+t)+'M'+x+' '+(y+t*.55)+'H'+(x+w),'#70384a',5)
 +P('M'+(x-6)+' '+(y+t+2)+'L'+(x-38)+' '+(y+t+9)+'L'+(x-34)+' '+(y+12)+'L'+(x-6)+' '+(y+16)+'Z',sh,'stroke="'+INK+'" stroke-width="5"')+P('M'+(x+w+6)+' '+(y+t+2)+'L'+(x+w+35)+' '+(y+t+5)+'L'+(x+w+38)+' '+(y+8)+'L'+(x+w+6)+' '+(y+16)+'Z',sh,'stroke="'+INK+'" stroke-width="5"')
 +K('M'+(x-31)+' '+(y+34)+'h21m-22 17h21m-22 17h21M'+(x+w+12)+' '+(y+34)+'h20m-20 17h20m-20 17h20','rgba(20,10,40,.4)',4)}
function flowers(x,y,w){var s=P('M'+x+' '+y+'h'+w+'l-7 22h-'+(w-14)+'z','#7a3a35','stroke="'+INK+'" stroke-width="5"');for(var i=0;i<w/8;i++){var fx=x+R(2,w-2),fy=y-R(0,17);s+=E(fx,fy+5,8,7,'#3f7355')+E(fx,fy,6,6,i%3?'#f0506a':'#ffc3cf')}return s}
function patch(x0,x1,y0,y1,n,a,b){var s='';for(var i=0;i<n;i++){var x=R(x0,x1),y=R(y0,y1);s+=P('M'+x+' '+y+'q12-7 '+R(22,38)+' 0q5 10-2 15q-16 5-'+R(20,32)+' 0q-6-8 0-15z',i%2?a:b,'opacity=".5"')}return s}
function tiles(pts,n,c){var s='';for(var i=0;i<n;i++){var t=i/(n-1),x=pts[0]+(pts[2]-pts[0])*t,y=pts[1]+(pts[3]-pts[1])*t;s+=K('M'+x+' '+y+'q'+pts[4]+' '+pts[5]+' '+pts[6]+' '+pts[7],c,6,'opacity=".55"')}return s}
function bottle(x,y,c){return P('M'+(x-11)+' '+y+'v-44c0-12 7-14 7-26v-14h8v14c0 12 7 14 7 26v44z',c,'stroke="'+INK+'" stroke-width="4"')+P('M'+(x-11)+' '+(y-32)+'h22v17h-22z','#f3dfb2')}
function hang(x,y,s){return K('M'+x+' 226V'+y,INK,4)+s}
function deur(x){return P('M'+(x-85)+' 745V470C'+(x-85)+' 385 '+(x+85)+' 385 '+(x+85)+' 470V745Z','#6b3740','stroke="'+INK+'" stroke-width="10"')+P('M'+(x-58)+' 590V480C'+(x-58)+' 425 '+(x+58)+' 425 '+(x+58)+' 480V590Z','#35458a','stroke="'+INK+'" stroke-width="7"')+E(x+22,486,17,17,'#fff0c4')+P('M'+(x-54)+' 590L'+(x-20)+' 530L'+(x+4)+' 560L'+(x+30)+' 520L'+(x+54)+' 590Z','#8a6fb4')+K('M'+x+' 438V590','#6b3740',7)+E(x+60,640,9,9,'#ffd36b','stroke="'+INK+'" stroke-width="4"')}
// ---------- het plein
h='<rect width="1600" height="1000" fill="url(#sky)"/>';
for(var i=0;i<46;i++)h+=E(R(350,1300),R(10,260),R(1,2.8),R(1,2.8),'#fff6d8','opacity="'+R(.4,1)+'"');
h+=G('translate(0 78)',E(560,150,190,190,'url(#moon)')+E(560,150,62,62,'#fff0c4')+E(542,138,13,10,'#ecd29c')+E(580,168,17,12,'#ecd29c')+E(578,126,7,6,'#ecd29c'));
h+=cloud(760,235,.95,'#b777a8','#f0b0b4')+cloud(1010,110,1.05,'#6d55a0','#b58cc8')+cloud(520,330,.75,'#dd8d9a','#ffd0b4')+cloud(1130,290,.6,'#cf86a5','#ffcdb9');
var berg=h.length;
h+=P('M330 640L430 420L480 455L560 340L620 420L690 360L800 560L900 430L980 350L1040 420L1110 330L1260 640Z','#9c78b5');
h+=P('M470 690C560 610 600 520 660 470L690 395L722 380L765 262L798 240L838 178L868 232L905 250L930 330L985 372L1010 450C1080 540 1130 610 1220 690Z','url(#mt)');
h+=P('M470 690C560 610 600 520 660 470L690 395L722 380L765 262L798 240L838 178L846 262L815 330L838 395L782 470L800 545L730 620L735 690Z','url(#mtl)');
h+=P('M765 262L798 240L838 178L868 232L905 250L918 292L890 276L880 312L855 272L842 330L818 285L800 322L785 282L758 300Z','#fff1e2')+P('M838 178L868 232L905 250L918 292L890 276L880 312L855 272L846 318Z','#c3b2de');
h+=K('M690 395L712 470L690 530M905 340L890 420L925 480M960 400L950 470L990 540M860 380L880 450','#6a5a9c',5,'opacity=".6"');
h+=P('M400 720C520 600 640 640 760 610C900 570 1040 610 1260 700V760H400Z','url(#hill)');
h+=K('M812 720C900 690 940 668 880 645C800 622 770 606 840 580C905 556 925 542 880 520C835 498 850 480 905 462','#f7d59a',9,'stroke-dasharray="1 17"');
[[700,620,.6],[735,635,.8],[960,600,.55],[1000,625,.8],[1040,640,.65],[985,560,.4],[752,580,.4],[1070,655,.9],[670,650,.9]].forEach(function(p){h+=pine(p[0],p[1],p[2])});
h+=E(925,440,70,60,'url(#glow)')+G('translate(925 462)',P('M-34 0L-31-32H31L34 0Z','#6a3d3c')+P('M-46-26L-4-62L45-28L36-22L-3-50L-37-20Z','#f6e6df')+P('M-9 0V-22H7V0Z','#ffdf7c')+P('M14-10V-23H25V-10ZM-27-10V-23H-16V-10Z','#ffdf7c')+P('M18-46V-66H28V-38Z','#573339'));
var BERGEN=h.slice(berg);
h+=house(1085,745,85,125,'#9d6a94','#74395a',4)+house(1010,750,84,80,'#c98577','#843f4d',-3);
// de dichtgetimmerde school
h+=P('M446 758L452 566H632L638 758Z','#8b7fa8','stroke="'+INK+'" stroke-width="6"')+P('M560 566H632L638 758H562Z','rgba(30,15,60,.25)')+P('M436 572L542 500L648 572Z','#4f3f78','stroke="'+INK+'" stroke-width="6"')
 +P('M520 512V462H564V512Z','#8b7fa8','stroke="'+INK+'" stroke-width="5"')+P('M510 466L542 436L574 466Z','#4f3f78','stroke="'+INK+'" stroke-width="5"')+P('M530 508V484C530 470 554 470 554 484V508Z',INK)
 +P('M518 756V664H568V756Z','#2c2048','stroke="'+INK+'" stroke-width="5"')+P('M466 690V622H504V690ZM584 690V622H622V690Z','#221838','stroke="'+INK+'" stroke-width="5"')
 +K('M460 640L510 630M460 672L510 664M578 634L628 642M580 676L626 662M510 690L576 676M512 726L574 738','#9a6a48',11)+K('M460 636L510 626M578 630L628 638M510 686L576 672','#c08a5e',3);
var tower=P('M640 760L650 350H742L756 760Z','#d79a84')+P('M702 760L700 350H742L756 760Z','#9a5f82')+P('M634 352C660 338 730 338 758 352L750 372H642Z','#f0c09a')+P('M640 345C655 300 682 272 694 222C706 272 738 300 752 345Z','#7c3b52')+P('M694 222C706 272 738 300 752 345H706C706 300 698 260 694 222Z','#552a4b')+K('M694 222V180M680 196H708','#f7d59a',5)+P('M668 460V412C668 380 724 380 724 412V460Z',INK)+P('M679 446C684 438 682 412 696 410C710 412 708 438 714 446Z','#e9b04c')+E(696,449,5,5,'#a8682c')+E(697,528,31,31,'#fff0c4')+E(697,528,31,31,'none','stroke="#6b3a55" stroke-width="6"')+K('M697 528V504',INK,5);
for(i=0;i<20;i++){var bx=R(655,725),by=R(570,740);tower+=K('M'+bx+' '+by+'h'+R(10,22),i%2?'#b87676':'#edb596',5,'opacity=".7"')}
h+='<g transform="rotate(-2.5 696 760)">'+tower+'</g>';
h+=P('M0 745C400 715 1200 715 1600 745V1000H0Z','url(#pl)');
for(var ro=0;ro<11;ro++){var y=748+ro*ro*1.9+ro*6,ht=7+ro*2.6,w=34+ro*10;for(var x=-30+(ro%2)*w/2;x<1600;x+=w){var q=R(0,1);h+='<rect x="'+(x+R(-3,3)).toFixed(0)+'" y="'+(y+R(-2,2)).toFixed(0)+'" width="'+(w-R(4,9)).toFixed(0)+'" height="'+ht.toFixed(0)+'" rx="'+(ht*.45).toFixed(0)+'" fill="'+(q<.35?'#e0a58e':q<.7?'#8a6288':'#4b3468')+'" opacity=".34"/>'}}
h+=E(330,850,430,120,'url(#glow)','opacity=".8"')+E(1330,830,330,90,'url(#glow)','opacity=".65"');
var tr=P('M-20 800L-20 250L395 292C388 470 402 640 420 788Z','url(#wallA)','stroke="'+INK+'" stroke-width="8"')+patch(10,360,330,760,24,'#f6c27c','#b2604f')
 +P('M-20 290V90C130 92 270 130 335 160C370 205 405 250 452 300C300 270 120 262-20 290Z','#a5433f','stroke="'+INK+'" stroke-width="8"')+tiles([10,104,320,166,24,70,72,112],13,'#e37a57')
 +P('M150 135L156 40L214 46L212 150Z','#a85d55','stroke="'+INK+'" stroke-width="7"')+P('M143 42L225 50L224 30L146 24Z','#d98a62','stroke="'+INK+'" stroke-width="6"')
 +win(70,345,76,105,'#3f7a77')+flowers(56,462,104)+win(262,360,68,98,'#3f7a77')+flowers(250,468,92)
 +P('M252 794V628C252 582 352 582 352 628V788Z','#70342f','stroke="'+INK+'" stroke-width="9"')+K('M277 606V788M302 600V788M327 606V788','#4d2026',4)+E(338,724,6,6,'#ffd36b')
 +win(62,620,112,110,'#3f7a77');
tr+=P('M30 560C160 545 300 552 400 568L432 622C300 606 150 602 8 620Z','#f7e4c4','stroke="'+INK+'" stroke-width="7"');
for(i=0;i<5;i++)tr+=P('M'+(50+i*72)+' 557L'+(84+i*72)+' 555L'+(82+i*80)+' 612L'+(38+i*80)+' 614Z','#c23f46');
tr+=G('translate(206 530) rotate(1.5)',P('M-170-26C-100-40 100-40 170-26L164 22C90 12-90 12-164 22Z','#5a2c33','stroke="#e7b45c" stroke-width="5"'));
h+=tr;
var ho=P('M1215 790C1232 560 1222 360 1200 190L1625 130V810Z','url(#wallB)','stroke="'+INK+'" stroke-width="8"')+patch(1250,1560,240,760,26,'#e79a92','#7a4272')+P('M1470 150L1625 130V810L1480 800C1462 600 1485 360 1470 150Z','rgba(40,18,70,.28)')
 +P('M1150 205C1210 160 1232 90 1262 28L1625-40V150C1470 150 1300 172 1150 205Z','#5e4788','stroke="'+INK+'" stroke-width="8"')+tiles([1285,36,1600,-20,-28,70,-62,128],12,'#9a83c4')
 +win(1290,235,72,105,'#c98a3e')+win(1450,218,76,112,'#c98a3e')+flowers(1438,344,100)+win(1448,425,78,110,'#c98a3e')+flowers(1434,547,104)
 +P('M1352 796V640C1352 588 1462 586 1462 640V800Z','#5c2f45','stroke="'+INK+'" stroke-width="9"')+K('M1407 604V794','#2f1830',6)+P('M1368 690V646C1370 624 1394 620 1394 634V690ZM1420 690V634C1420 620 1444 624 1446 646V690Z','#ffc65c')+E(1420,722,6,6,'#ffd36b')
 +P('M1330 800L1322 822H1494L1486 800Z','#a98aa6','stroke="'+INK+'" stroke-width="6"')+win(1262,655,52,86,'#c98a3e');
ho+=G('translate(1190 520)',K('M50-100H-36V-78','#2c1a3b',9)+G('rotate(-4)',P('M-74-78C-30-90 10-90 44-78V26C10 38-30 38-74 26Z','#2f5f73','stroke="#e7b45c" stroke-width="5"')));
h+=ho;
h+=P('M1288 455C1288 412 1362 412 1362 455V548H1288Z','url(#win)','stroke="'+INK+'" stroke-width="7"')+K('M1325 418V548M1288 486H1362','#70384a',5)+P('M1278 546H1372L1368 562H1282Z','#e2a886','stroke="'+INK+'" stroke-width="5"');
h+=K('M400 330C620 480 980 470 1222 300',INK,4);
for(i=1;i<14;i++){var t=i/14,u=1-t,lx=u*u*u*400+3*u*u*t*620+3*u*t*t*980+t*t*t*1222,ly=u*u*u*330+3*u*u*t*480+3*u*t*t*470+t*t*t*300;h+=E(lx,ly+13,24,24,'url(#glow)')+E(lx,ly+12,7,10,['#ffe08a','#ff9a6a','#fff3c4'][i%3],'stroke="'+INK+'" stroke-width="2.5"')}
h+=E(850,838,150,26,'rgba(25,12,45,.45)')+P('M712 780C716 830 984 830 988 780V806C978 850 722 850 712 806Z','#8f86ab','stroke="'+INK+'" stroke-width="6"')+E(850,780,138,25,'#b9b0cc','stroke="'+INK+'" stroke-width="6"')+E(850,782,118,17,'#4a8fa8')+K('M770 782q20-6 40 0M890 786q18-5 34-1','#a8dbe0',4)
 +P('M822 782L828 700H872L880 782C866 790 836 790 822 782Z','#a79fbe','stroke="'+INK+'" stroke-width="5"')
 +G('rotate(6 850 700)',P('M820 702C812 650 820 612 836 600H866C884 614 890 660 880 702C860 710 840 710 820 702Z','#beb6cf','stroke="'+INK+'" stroke-width="5"')+P('M858 602C884 614 890 660 880 702L862 705C868 670 864 630 858 602Z','#8a80a8')+E(850,576,22,25,'#cdc6da','stroke="'+INK+'" stroke-width="5"')+P('M832 582C836 612 864 612 868 582C860 592 840 592 832 582Z','#918aaa')+K('M842 573h1M858 573h1M845 588q6 4 11-1',INK,5)+E(850,540,29,7,'none','stroke="#ffd36b" stroke-width="5"')+K('M830 622C806 618 800 598 796 582',INK,17)+K('M830 622C806 618 800 598 796 582','#beb6cf',10)+P('M786 584V552C786 544 791 542 791 534V520H801V534C801 542 806 544 806 552V584Z','#57855f','stroke="'+INK+'" stroke-width="4"'))
 +K('M836 742C812 742 806 760 806 776M868 742C888 744 892 760 892 778','#bfeaee',5);
h+=E(1120,855,130,20,'rgba(25,12,45,.45)')+P('M1014 772L1240 768V786L1014 790ZM1012 742L1240 736V754L1012 760Z','#8a5738','stroke="'+INK+'" stroke-width="5"');
BG.piazza=h;
var gino=P('M-34-92C-40-140-22-152 0-152C26-152 40-138 36-88L30-58H-30Z','#4d6b8f','stroke="'+INK+'" stroke-width="5"')+P('M-12-150L0-104L14-150Z','#f3e3c4')+P('M-32-66C-36-38-54-34-56-22L-54 0H-34L-32-22L0-44L10 0H32L34-62Z','#5a4150','stroke="'+INK+'" stroke-width="5"')+P('M-62 8C-62-8-36-8-32 8ZM6 8C8-8 34-8 42 8Z','#2a1830')
 +'<g style="transform-origin:28px -130px" class="arm">'+K('M28-130C50-108 48-86 44-74',INK,24)+K('M28-130C50-108 48-86 44-74','#5b7ba1',15)+E(44,-70,10,10,'#e2a07d','stroke="'+INK+'" stroke-width="3"')+'</g>'+K('M48-80L62 6','#8a5630',8)
 +P('M-26-184C-28-216 28-218 28-184C30-160 16-146 0-146C-16-146-26-160-26-184Z','#e8aa86','stroke="'+INK+'" stroke-width="5"')+P('M-4-188C-24-184-26-166-10-166C0-166 4-174 2-186Z','#d98770','stroke="'+INK+'" stroke-width="3"')
 +P('M-32-164C-22-172-8-168-2-163C8-170 20-168 26-160C14-152 4-154-2-158C-10-152-24-152-32-164Z','#f2eadb','stroke="'+INK+'" stroke-width="3"')+G('translate(0 -152)','<g class="mo">'+E(0,2,7,4,'#6d2333')+'</g>')+G('translate(0 -190)','<g class="eye">'+E(-12,0,3.5,4.5,INK)+E(11,0,3.5,4.5,INK)+'</g>')+K('M-20-201l12 3M6-199l13-3','#f2eadb',6)
 +P('M-36-204C-34-234 24-240 34-208C10-216-14-214-42-200Z','#6b5440','stroke="'+INK+'" stroke-width="5"');
var cat='<g class="tail" style="transform-origin:26px -6px">'+K('M24-8C60-8 50-46 68-50',INK,17)+K('M24-8C60-8 50-46 68-50','#e88b3e',10)+'</g>'+P('M-22 2C-30-36-10-52 4-52C24-52 36-24 30 2Z','#e88b3e','stroke="'+INK+'" stroke-width="5"')+P('M-32-52L-34-86L-16-74H4L20-86L20-54C18-34-28-32-32-52Z','#e88b3e','stroke="'+INK+'" stroke-width="5"')+K('M-8-74v10M0-74v8M16-30h12M16-18h12','#a84d2a',5)+G('translate(-7 -58)','<g class="eye">'+E(-11,0,5,6,'#ffe98a')+E(10,0,5,6,'#ffe98a')+E(-11,0,2,5,INK)+E(10,0,2,5,INK)+'</g>')+G('translate(-7 -47)','<g class="mo">'+E(0,0,5,3,'#7c2f3a')+'</g>')+'';
var pina=E(0,4,74,15,'rgba(25,12,45,.45)')+P('M-26 0L-22-36H-4L-6 0ZM8 0L6-36H24L28 0Z','#3b2233')+P('M-34 4C-32-10-6-10-4 4ZM6 4C8-10 34-10 38 4Z','#7c2f3a','stroke="'+INK+'" stroke-width="4"')
 +P('M-44-142C-74-100-76-50-66-24C-30-10 32-10 66-24C76-52 72-102 44-142Z','#6a3f86','stroke="'+INK+'" stroke-width="6"')+P('M-32-132C-50-90-50-54-44-32C-16-24 18-24 42-32C50-60 46-96 30-132Z','#f7ead2','stroke="'+INK+'" stroke-width="4"')+P('M14-130C30-96 30-60 22-28L42-32C50-60 46-96 30-132Z','#cdb3b6')+E(-16,-62,10,7,'#c94b3c','opacity=".8"')+E(-4,-72,5,4,'#c94b3c','opacity=".8"')
 +K('M-42-128C-72-112-74-90-54-80',INK,27)+K('M-42-128C-72-112-74-90-54-80','#7d4f9c',18)+E(-50,-80,11,11,'#eeb08c','stroke="'+INK+'" stroke-width="4"')
 +'<g class="arm" style="transform-origin:42px -128px">'+K('M42-128C76-128 84-146 88-166',INK,27)+K('M42-128C76-128 84-146 88-166','#7d4f9c',18)+K('M84-160L106-226','#9c6236',9)+E(108,-234,12,17,'#b87843','stroke="'+INK+'" stroke-width="4"')+E(88,-170,12,12,'#eeb08c','stroke="'+INK+'" stroke-width="4"')+'</g>'
 +E(0,-226,25,22,'#d9d2dd','stroke="'+INK+'" stroke-width="5"')+P('M-40-178C-46-226 46-228 42-176C40-146 20-134 0-134C-20-134-36-146-40-178Z','#f0b590','stroke="'+INK+'" stroke-width="5"')+P('M-42-172C-50-226-16-226-4-206C14-226 52-218 43-170C38-190 24-198-2-202C-24-198-38-190-42-172Z','#e4dde6','stroke="'+INK+'" stroke-width="4"')
 +E(-25,-160,9,7,'#e58070','opacity=".6"')+E(26,-160,9,7,'#e58070','opacity=".6"')+G('translate(0 -178)','<g class="eye">'+E(-14,0,4,6,INK)+E(15,0,4,6,INK)+'</g>')+E(-14,-177,12,12,'none','stroke="#8a5630" stroke-width="3"')+E(15,-177,12,12,'none','stroke="#8a5630" stroke-width="3"')+K('M0-174C-10-162-4-158 4-160','#a85c50',4)+G('translate(1 -149)','<g class="mo">'+P('M-13-4C-7 10 7 10 13-4Z','#8d2438')+'</g>')+K('M-28-194l16-3M12-197l17 4','#a79daf',5);
var ros=P('M1290 548C1292 512 1310 502 1326 502C1344 502 1360 512 1361 548Z','#3f8a5f','stroke="'+INK+'" stroke-width="4"')+P('M1300 505C1284 470 1296 428 1326 428C1358 428 1366 472 1350 505Z','#a8472f')+P('M1306 466C1306 444 1346 444 1346 466C1346 494 1336 506 1326 506C1316 506 1306 494 1306 466Z','#eeb08c','stroke="'+INK+'" stroke-width="3"')+E(1318,470,3.4,4.6,INK)+E(1334,470,3.4,4.6,INK)+K('M1326 472l4 9h-5','#a85c50',3)+G('translate(1326 490)','<g class="mo">'+P('M-8-1C-4 9 4 9 8-1Z','#a32c40')+'</g>')+K('M1310 459q6-6 11-3M1331 456q6-3 11 3',INK,3);
h+=E(190,936,155,24,'rgba(25,12,45,.45)')+K('M190 850V930M140 938L190 912L242 938',INK,13)+P('M66 826C66 796 316 796 316 826L330 884C300 872 282 896 254 882C228 898 206 874 178 890C146 900 128 874 104 888C88 890 72 880 54 882Z','#c9404a','stroke="'+INK+'" stroke-width="6"')+K('M110 830L100 880M160 838L154 888M222 838L228 884M272 830L284 882','#f7e4c4',11,'opacity=".8"')+E(191,824,125,23,'#f7e4c4','stroke="'+INK+'" stroke-width="5"')+E(252,790,40,42,'url(#glow)')+P('M240 820L244 790H260L264 820Z','#57855f','stroke="'+INK+'" stroke-width="4"')+P('M248 790V772H256V790Z','#fff1d2')+P('M252 772C242 760 252 752 252 744C258 754 262 764 252 772Z','#ffb33c');
var TAFEL=h.slice(BG.piazza.length);BG.piazza=h;
// bewoners
var geit=E(0,4,96,14,'rgba(25,12,45,.45)')+K('M-48-50V0M-26-50V-2M34-50V0M54-54V-2',INK,19)+K('M-48-50V-4M-26-50V-6M34-50V-4M54-54V-6','#e9dfe6',10)
 +'<g class="tail" style="transform-origin:66px -92px">'+P('M62-96C78-112 88-104 80-84Z','#fff6ec','stroke="'+INK+'" stroke-width="4"')+'</g>'
 +P('M-66-74C-70-112-20-114 14-108C52-116 76-96 70-66C64-40 20-40-10-42C-44-36-64-46-66-74Z','#fff6ec','stroke="'+INK+'" stroke-width="5"')+P('M-10-44C30-44 62-50 68-72C76-44 50-38 20-38Z','#cfc0d4')
 +P('M-60-66C-78-90-84-106-82-118L-50-112Z','#fff6ec','stroke="'+INK+'" stroke-width="5"')+K('M-74-152C-60-184-36-186-26-172M-86-154C-80-186-60-196-46-188','#a98a72',9)+P('M-62-138C-44-150-30-146-26-138C-38-126-52-126-62-130Z','#f3c7bd','stroke="'+INK+'" stroke-width="4"')
 +P('M-60-154C-80-164-98-152-104-130C-112-112-120-104-112-96C-100-90-84-98-74-108C-58-116-50-140-60-154Z','#fff6ec','stroke="'+INK+'" stroke-width="5"')+P('M-104-94C-102-78-98-72-92-66C-90-78-88-88-90-98Z','#e3d4df','stroke="'+INK+'" stroke-width="4"')+E(-86,-136,5,6,INK)+E(-84,-138,1.6,2,'#fff')+G('translate(-106 -101)','<g class="mo">'+E(0,1,7,3,'#8d4a58')+'</g>');
var herder=E(0,4,76,15,'rgba(25,12,45,.45)')+K('M-20-60V0M18-60V0',INK,27)+K('M-20-60V-4M18-60V-4','#4b3a52',17)+P('M-42 6C-40-12-8-12-6 6ZM2 6C4-12 34-12 38 6Z','#3a2230','stroke="'+INK+'" stroke-width="4"')
 +P('M-54-46C-58-130-44-196 0-200C44-196 60-130 56-46C30-34-30-34-54-46Z','#7a5a3e','stroke="'+INK+'" stroke-width="6"')+P('M4-196C44-192 60-130 56-46L24-40C34-100 26-160 4-196Z','#553a34')+P('M-18-192L0-140L16-192Z','#b5483e')
 +K('M-44-166C-70-150-82-138-84-124',INK,26)+K('M-44-166C-70-150-82-138-84-124','#8a684a',17)+K('M-86 2L-90-220C-90-252-58-252-60-228',INK,15)+K('M-86 2L-90-220C-90-252-58-252-60-228','#b98a52',8)+E(-86,-120,12,12,'#e2a07d','stroke="'+INK+'" stroke-width="4"')
 +'<g class="arm" style="transform-origin:44px -166px">'+K('M44-166C74-166 88-190 98-212',INK,26)+K('M44-166C74-166 88-190 98-212','#8a684a',17)+E(100,-218,12,12,'#e2a07d','stroke="'+INK+'" stroke-width="4"')+'</g>'
 +P('M-32-236C-34-272 34-272 32-236C34-208 18-192 0-192C-18-192-32-208-32-236Z','#dc9c78','stroke="'+INK+'" stroke-width="5"')+P('M-32-224C-30-178-10-166 2-164C18-170 32-186 32-226C22-214 12-212 0-212C-12-212-22-214-32-224Z','#8a7568','stroke="'+INK+'" stroke-width="4"')+G('translate(1 -204)','<g class="mo">'+E(0,0,10,7,'#6d2333')+'</g>')
 +G('translate(0 -236)','<g class="eye">'+E(-12,0,4,6,INK)+E(12,0,4,6,INK)+'</g>')+K('M-2-232C-10-222-6-218 2-219','#a85c50',4)+K('M-22-250l16 4M22-250l-16 4','#5e4a42',6)+P('M-62-254C-40-272 40-272 62-254C40-242-40-242-62-254Z','#4d5a44','stroke="'+INK+'" stroke-width="5"')+P('M-32-260C-34-304 30-306 32-260Z','#5f6f52','stroke="'+INK+'" stroke-width="5"')+K('M-31-264H31','#d9a441',6);
var lucia=E(0,4,46,11,'rgba(25,12,45,.45)')+K('M-10-40V0M12-40V0',INK,13)+P('M-36-34C-36-120-34-180 0-184C34-180 38-120 38-34C14-26-14-26-36-34Z','#2f4a86','stroke="'+INK+'" stroke-width="5"')+P('M6-182C36-176 38-120 38-34L16-29C24-90 20-140 6-182Z','#22346a')
 +K('M30-166C44-140 44-118 36-98',INK,20)+K('M30-166C44-140 44-118 36-98','#2f4a86',12)+E(35,-94,8,8,'#eebd9c','stroke="'+INK+'" stroke-width="3"')+P('M-26-182C-10-168 14-168 26-182L24-164C8-154-10-154-26-164Z','#c9404a','stroke="'+INK+'" stroke-width="4"')+P('M-16-160L-26-108L-10-112L-6-156Z','#c9404a','stroke="'+INK+'" stroke-width="4"')
 +P('M-26-212C-28-244 26-246 26-212C26-190 14-180 0-180C-14-180-26-190-26-212Z','#eebd9c','stroke="'+INK+'" stroke-width="5"')+P('M-28-204C-38-250-8-256 2-252C34-252 38-222 30-184C20-196 26-222 8-232C-8-228-22-222-28-204Z','#d6d0e0','stroke="'+INK+'" stroke-width="4"')+G('translate(-4 -210)','<g class="eye">'+E(-11,0,3,4.5,INK)+E(9,0,3,4.5,INK)+'</g>')+K('M-10-192q6-4 12 0','#a85c50',3)+K('M-21-218l10-5M0-223l12 4','#8c8499',3);
var hoofdPina='<clipPath id="luik"><path d="M268 640H336V706H268Z"/></clipPath>';

// wij tweeen, op de rug gezien
function hiker(x,c,d,bag,bd,hat,hc,s){return G('translate('+x+' 0) scale('+s+')',E(0,4,48,12,'rgba(25,12,45,.5)')
 +'<g class="leg1" style="transform-origin:-12px -74px">'+P('M-26-84L-24-8H-6L-2-84Z','#45406f','stroke="'+INK+'" stroke-width="4"')+P('M-32 4C-30-14-4-14-4 4Z','#8a4c30','stroke="'+INK+'" stroke-width="4"')+'</g><g class="leg2" style="transform-origin:12px -74px">'+P('M2-84L6-8H24L26-84Z','#36315c','stroke="'+INK+'" stroke-width="4"')+P('M4 4C4-14 30-14 32 4Z','#6f3b2a','stroke="'+INK+'" stroke-width="4"')+'</g>'
 +K('M-32-152C-50-126-48-104-44-90M32-152C50-126 48-104 44-90',INK,22)+K('M-32-152C-50-126-48-104-44-90',c,14)+K('M32-152C50-126 48-104 44-90',d,14)+E(-44,-86,8,9,'#eeb08c')+E(44,-86,8,9,'#dc9a7c')
 +P('M-34-78C-36-130-38-170 0-172C38-170 36-130 34-78Z',c,'stroke="'+INK+'" stroke-width="5"')+P('M-27-92C-34-150-22-168 0-168C22-168 34-150 27-92C10-84-10-84-27-92Z',bag,'stroke="'+INK+'" stroke-width="5"')+P('M8-168C26-164 34-148 27-92L10-88Z',bd)+P('M-19-98V-124H19V-98Z',bd,'stroke="'+INK+'" stroke-width="4"')+P('M-32-170C-32-188 32-188 32-170C32-158-32-158-32-170Z','#d9a441','stroke="'+INK+'" stroke-width="4"')+hat)}
var hatS=P('M-24-210C-28-180-20-172-30-150C-10-160 10-160 30-150C20-172 28-180 24-210Z','#b56a35','stroke="'+INK+'" stroke-width="4"')+P('M-25-204C-28-244 28-244 25-204Z','#e3594f','stroke="'+INK+'" stroke-width="5"')+K('M-25-208H25','#fff1e2',9)+E(0,-238,9,9,'#fff1e2','stroke="'+INK+'" stroke-width="3"'),
 hatR=P('M-22-212C-24-182-14-176 0-176C14-176 24-182 22-212Z','#e2a07d','stroke="'+INK+'" stroke-width="4"')+P('M-22-214V-194C-10-188 10-188 22-194V-214Z','#4b2c25')+P('M-24-212C-24-252 24-252 24-212Z','#7c8a4c','stroke="'+INK+'" stroke-width="5"')+P('M-48-208C-30-222 30-222 48-208C30-196-30-196-48-208Z','#98a55c','stroke="'+INK+'" stroke-width="5"');
var WIJ='<g id="wij" pointer-events="none">'+hiker(-52,'#e9785e','#b84f55','#3d8b8b','#286070',hatS,'',.96)+hiker(52,'#4f7fb0','#375a8c','#b4553c','#7c3538',hatR,'',1.06)+'</g>';
h='';
h+=P('M1420 1000C1428 930 1450 905 1490 900C1540 896 1600 900 1600 900V1000Z','#1e1230')+P('M1500 905C1490 860 1440 850 1430 818C1470 820 1490 838 1505 862C1504 820 1486 790 1500 760C1526 786 1530 830 1526 862C1540 832 1564 812 1596 812C1592 846 1552 860 1544 905Z','#1e1230');
var STRUIK=h;
function glass(x){return G('translate('+x+' 826)',P('M-15-52C-18-22 18-22 15-52Z','rgba(255,255,255,.35)')+P('M-15-44C-14-22 14-22 15-44Z','#a3173a')+K('M-15-52C-18-22 18-22 15-52ZM0-29V-5M-12-3H12','#fff1e2',4))}
var WIJNTJES=function(x,y){return G('translate('+x+' '+y+') translate(-165 -826)',glass(128)+glass(172)+P('M200 826V782C200 770 208 768 208 756V738H222V756C222 768 230 770 230 782V826Z','#35603f','stroke="'+INK+'" stroke-width="4"')+P('M202 792H228V812H202Z','#f3dfb2'))};
var KAAS=P('M-30 6L-26-14L24-22L32 6Z','#ffd25e','stroke="'+INK+'" stroke-width="5"')+P('M-26-14L24-22L30-6L-28-2Z','#ffe9a0')+E(-8,0,4,3,'#d99a34')+E(14,-1,5,3,'#d99a34');
var SLEUTEL=E(-16,0,11,11,'none','stroke="'+INK+'" stroke-width="11"')+K('M-5 0H30M20 0V12M29 0V12',INK,11)+E(-16,0,11,11,'none','stroke="#ffd36b" stroke-width="6"')+K('M-5 0H30M20 0V12M29 0V12','#ffd36b',6);
var TOUW=K('M-26 4C-26-18 26-18 26 4C26 22-26 22-26 4C-26-8 16-8 16 4C16 12-14 12-14 4M26 6L38 20',INK,13)+K('M-26 4C-26-18 26-18 26 4C26 22-26 22-26 4C-26-8 16-8 16 4C16 12-14 12-14 4M26 6L38 20','#d9b47a',7);
var FOTO=G('rotate(-8)',P('M-28-22H20L14-10L22-2L14 8L20 22H-28Z','#f3e7cf','stroke="'+INK+'" stroke-width="4"')+P('M-22-16H12L8-8L14-1L8 7L12 12H-22Z','#a88c74')+E(-14,-4,4,5,'#f3dcc0')+E(-3,-5,4,5,'#f3dcc0')+P('M-20 12C-20 0-8 0-8 12ZM-8 12C-8-1 3-1 3 12Z','#5f4c50'));
var BEL=P('M-20 16C-14 8-16-16 0-18C16-16 14 8 20 16Z','#e9b04c','stroke="'+INK+'" stroke-width="5"')+E(0,19,6,6,'#a8682c','stroke="'+INK+'" stroke-width="3"')+K('M-7-20C-7-32 7-32 7-20',INK,5)+K('M-8-4C-8 2-9 6-11 10','#fff0b0',4);
var KAART=P('M-30-18L-10-24L10-16L30-24V16L10 24L-10 16L-30 22Z','#f3e7cf','stroke="'+INK+'" stroke-width="4"')+K('M-10-22V15M10-15V22','#b9a07e',3)+K('M-22 8C-12-12 2 14 20-10','#c9404a',4,'stroke-dasharray="5 7"');
var HENGEL=K('M-28 24L14-26',INK,11)+K('M-28 24L14-26','#9c6236',6)+K('M14-26V0',INK,3)+G('translate(16 12) scale(.55)',KAAS);
[['mappa',KAART],['campanella',BEL],['spago',TOUW],['foto',FOTO],['formaggio',KAAS],['hengel',HENGEL],['chiave',SLEUTEL]].forEach(function(a){ITEM[a[0]]='<svg viewBox="-42 -40 84 80" aria-hidden="true">'+a[1]+'</svg>'});
// bovenkant van het plein: alles wat beweegt of aan te tikken is
FG.piazza=[0,2.3,4.6].map(function(d){return '<g class="smoke" style="animation-delay:'+d+'s">'+K('M182 20c-26-22 22-34 4-58c-8-12-26-4-20 8','#ead0dc',12)+'</g>'}).join('')
 +G('translate(206 530) rotate(1.5)',bord(0,7,37,'#ffe2a0')+'Trattoria da Pina</text>')+G('translate(1190 520) rotate(-4)',bord(-15,-36,29,'#ffe2a0')+'Albergo<tspan x="-15" dy="36">San</tspan><tspan x="-15" dy="26" font-size="24">Ramonte</tspan></text>')
 +G('rotate(-3 542 596)',P('M496 582H590V610H496Z','#5a4a76','stroke="'+INK+'" stroke-width="4"')+bord(543,604,24,'#cbbfe0')+'Scuola</text>')
 +vlak('h-berg','De berg','M765 262L838 178L905 250L985 372L1010 500L770 500Z')+vlak('h-toren','De klokkentoren','M630 220H760V750H640Z')+vlak('h-school','Het donkere gebouw','M440 440H645V758H440Z')
 +vlak('h-trat','De trattoria','M0 260L400 300L420 560V780H0Z')+vlak('h-hotel','Het hotel','M1130 420H1250L1215 190L1600 150V810H1215Z')
 +'<g id="aureool" style="display:none"><g class="tap">'+E(859,540,130,120,'url(#glow)')+E(859,540,31,9,'none','stroke="#fff3b0" stroke-width="9"')+'</g></g>'+vlak('h-beeld','Het standbeeld','M780 515H900V780L990 785V840H712V785L810 775Z')
 +hot('h-deur','De deur van de trattoria','<path d="M246 582H358V796H246Z" fill="transparent"/>'+P('M266 638H338V708H266Z','#2a1424','stroke="'+INK+'" stroke-width="6"')+'<g id="luik-open" style="display:none">'+P('M266 638H338V708H266Z','#ffb64e')+hoofdPina+'<g clip-path="url(#luik)">'+'<g id="c-pinaluik">'+G('translate(302 838) scale(.92)',pina)+'</g></g>'+P('M266 638H338V708H266Z','none','stroke="'+INK+'" stroke-width="6"')+'</g><g id="luik-dicht">'+P('M270 642H334V704H270Z','#8a463c')+K('M302 644V702','#4d2026',4)+'</g>')
 +hot('h-bord','Het menubord',G('translate(408 800) rotate(4)',K('M-26 40L-20-62M26 40L20-62',INK,9)+P('M-36-76H36V16H-36Z','#2d3c40','stroke="#a86c42" stroke-width="8"')+bord(0,-48,20,'#fbeccb')+'Per due<tspan x="0" dy="24">persone</tspan><tspan x="0" dy="24">€ 12</tspan></text>'))
 +'<g id="c-lucia" style="display:none" transform="translate(540 786)">'+lucia+'</g>'
 +hot('c-gino','Gino op het bankje',G('translate(1085 846)','<g id="ginolijf">'+gino+'</g>'));

h='';
h+=P('M1006 794L1246 788V806L1006 812Z','#a86c42','stroke="'+INK+'" stroke-width="5"')+K('M1026 812V858M1224 808V856',INK,13);
h+=G('translate(1085 846)',P('M-34-50C-50-40-56-30-56-18L-54 0H-34L-31-20L0-42L10 0H32L34-50Z','#5a4150','stroke="'+INK+'" stroke-width="5"')+P('M-62 8C-62-8-36-8-32 8ZM6 8C8-8 34-8 42 8Z','#2a1830')+K('M52-46L62 6','#8a5630',8),'pointer-events="none"');
FG.piazza+='<g pointer-events="none">'+h+'</g>'
 +hot('h-kaas','De kaas',G('translate(1146 778)',P('M-38 8H38L32 16H-32Z','#e9dbe6','stroke="'+INK+'" stroke-width="4"')+KAAS)+'<path d="M1106 740H1182V800H1106Z" fill="transparent"/>')
 +'<g id="kat-bank">'+hot('c-kat','De burgemeester, een kat',G('translate(1208 791)',K('M8 0h36m-9 0v9','#ffd36b',7)+cat+K('M-26-34L16-4','#3f8f5a',7)+K('M-23-39L20-9','#f7f0e0',6)+K('M-20-44L23-14','#d2404a',6)+'<path d="M-36-90H70V8H-36Z" fill="transparent"/>'))+'</g>'
 +'<g id="kat-los" style="display:none">'+hot('c-kat2','De burgemeester, een kat',G('translate(1000 920)',G('translate(-52 0)',KAAS)+cat+K('M-26-34L16-4','#3f8f5a',7)+K('M-23-39L20-9','#f7f0e0',6)+K('M-20-44L23-14','#d2404a',6)+'<path d="M-36-90H70V8H-36Z" fill="transparent"/>'))+'</g>'
 +'<g id="geit-plein" style="display:none">'+hot('c-geit3','Nuvola de geit',G('translate(1400 900) scale(.8)',geit))+'</g>';
// ---------- het bergpad
h='<rect width="1600" height="1000" fill="url(#dusk)"/>'+E(1290,560,260,200,'url(#moon)')+G('translate(-120 60) scale(1.15)',BERGEN)+cloud(360,300,1,'#8a5f9c','#d9a0b8')+cloud(1180,250,1.1,'#c97f9c','#ffcdb0')+cloud(900,170,.6,'#7d5aa0','#c298c8');
for(i=0;i<16;i++)h+=pine(R(900,1620),R(740,800),R(.9,1.7));
h+=P('M1180 742C1260 700 1400 690 1620 700V800H1180Z','#2c3560')+E(1420,705,60,50,'url(#glow)')+house(1390,720,26,24,'#3a2c55','#2a1c40',0)+house(1428,722,24,30,'#3a2c55','#2a1c40',0);
h+=P('M150 1000L190 800L480 800L520 1000Z','#3d3a78')+P('M230 1000C260 930 400 920 440 1000Z','#8f8fc8','opacity=".5"');
h+=P('M-20 1000V772C60 760 120 764 190 778L172 840L196 900L170 1000Z','#6d5584','stroke="'+INK+'" stroke-width="7"')+P('M-20 790V764C60 752 130 756 196 772L188 796C120 782 60 780-20 790Z','#5f8f6a','stroke="'+INK+'" stroke-width="6"');
h+=P('M470 778C700 752 1200 742 1620 752V1000H492L510 900L478 850Z','#75597f','stroke="'+INK+'" stroke-width="7"')+P('M462 774C700 744 1200 734 1620 744V800C1200 776 760 786 476 806Z','#5f8f6a','stroke="'+INK+'" stroke-width="6"')+P('M480 800C760 786 1000 800 1620 790V1000H540C720 940 640 860 480 800Z','#b98a78')+P('M480 800C700 812 820 880 740 1000H540C640 930 620 860 480 800Z','#9c6f70');
for(i=0;i<34;i++)h+=E(R(600,1580),R(850,990),R(8,26),R(4,9),i%2?'#8d6570':'#d8ab90','opacity=".7"');
function pol(x,y){return K('M'+x+' '+y+'q-6-26-16-34M'+x+' '+y+'q0-26 4-40M'+x+' '+y+'q8-20 18-28','#3f6f56',7)}
h+=pol(700,800)+pol(960,792)+pol(1240,806)+pol(1480,800)+pol(60,778)+K('M1030 880V700',INK,20)+K('M1030 880V700','#8a5630',12)+P('M940 700H1120L1146 726L1120 752H940Z','#a86c42','stroke="'+INK+'" stroke-width="6"');
BG.pad=h;
function plank(a){var s='';for(var i=0;i<9;i++)s+=P('M'+(192+i*32)+' '+(776+Math.sin((i+.5)/9*3.14)*18)+'h27v13h-27z','#a86c42','stroke="'+INK+'" stroke-width="4"');return s}
FG.pad='<g id="brug-heel">'+K('M186 780Q330 818 482 786',INK,9)+plank()+K('M186 700V782M482 704V788',INK,15)+K('M186 700V782M482 704V788','#8a5630',8)+K('M186 708Q330 756 482 712','#d9b47a',6)+'</g>'
 +'<g id="brug-stuk" style="display:none">'+K('M186 700V782M482 704V788',INK,15)+K('M186 700V782M482 704V788','#8a5630',8)+K('M186 708C192 780 210 850 206 930M482 712C474 790 462 830 470 900','#d9b47a',6)+P('M192 800l24 8-4 13-24-8zM196 850l24 4-2 13-24-4zM452 830l24-6 4 12-24 6zM456 880l24-2 1 13-24 2z','#a86c42','stroke="'+INK+'" stroke-width="4"')+'</g>'
 +vlak('h-ravijn','Het ravijn','M180 780H490V1000H180Z')+hot('h-wijzer','De wegwijzer','<path d="M935 695H1150V880H935Z" fill="transparent"/>'+bord(1032,736,29,'#ffe9c0')+'San Ramonte</text>')
 +'<g id="herderg">'+hot('c-herder','De herder',G('translate(1290 902)',herder))+'</g>'+'<g id="geit-pad">'+hot('c-geit','De geit',G('translate(1480 890)',geit))+'</g>';
// ---------- de stal
h='<rect width="1600" height="1000" fill="url(#inC)"/>';for(i=0;i<21;i++)h+=P('M'+(i*80)+' 160h74v590h-74z',i%2?'#7d5548':'#6c473f','opacity=".8"')+K('M'+(i*80+R(15,60))+' '+R(260,420)+'v'+R(60,200),'#54343a',4);
h+=P('M0 740H1600V1000H0Z','#8a6448');for(i=0;i<70;i++){x=R(0,1600);y=R(765,990);h+=K('M'+x+' '+y+'l'+R(-40,40)+' '+R(-10,10),i%3?'#d9b060':'#a97f45',5)}
h+=P('M0 176H1600V226H0Z','#4a2b30','stroke="'+INK+'" stroke-width="7"')+P('M330 220H374V752H330ZM1060 220H1104V752H1060Z','#5a363a','stroke="'+INK+'" stroke-width="7"');
h+=P('M760 300H960V450H760Z','#2b3a78','stroke="'+INK+'" stroke-width="10"')+E(900,346,24,24,'#fff0c4')+P('M766 444L820 372L856 410L892 368L954 444Z','#6a5a9c')+K('M860 302V450','#4a2b30',9)+E(540,330,190,170,'url(#glow)')+K('M540 226V292',INK,5)+P('M514 300L526 288H554L566 300V352H514Z','#ffdc80','stroke="'+INK+'" stroke-width="6"')+K('M540 300V350','#e08a2c',9);
h+=P('M1090 880C1100 760 1180 740 1220 680C1290 610 1420 620 1470 690C1540 740 1580 800 1600 890Z','#e0b355','stroke="'+INK+'" stroke-width="7"');for(i=0;i<80;i++){x=R(1160,1560);y=R(720,870);h+=K('M'+x+' '+y+'l'+R(-26,26)+' '+R(-22,6),i%2?'#fbdc8c':'#b98838',5)}
h+=deur(195)+E(560,900,420,70,'url(#glow)','opacity=".5"')+P('M600 840L612 912H692L704 840Z','#8a93ad','stroke="'+INK+'" stroke-width="6"')+E(652,840,52,13,'#5d6685','stroke="'+INK+'" stroke-width="5"')+K('M602 838C610 780 694 780 702 838',INK,5)+P('M396 420H480V560H396Z','#f0d9a8','stroke="'+INK+'" stroke-width="5"')+P('M396 420H480V452H396Z','#c9404a');
BG.stal=h;
FG.stal=hot('h-uitstal','Naar buiten','<path d="M105 390H285V750H105Z" fill="transparent"/>'+bord(195,700,28,'#ffe2a0')+'Al paese</text>')+hot('h-poster','Het affiche','<path d="M390 415H486V566H390Z" fill="transparent"/>'+bord(438,444,20,'#fff3dc')+'Festa<tspan x="438" dy="40" fill="#5a2c33">della</tspan><tspan x="438" dy="26" fill="#5a2c33">scuola</tspan><tspan x="438" dy="34" fill="#c9404a" font-size="25">1987</tspan></text>')
 +hot('h-emmer','De emmer','<path d="M596 780H708V916H596Z" fill="transparent"/>')+vlak('h-hooi','Het hooi','M1100 870C1110 760 1290 610 1420 630C1540 700 1600 800 1600 890Z')
 +hot('h-foto','De foto',G('translate(1450 832) scale(1.35)',FOTO)+'<path d="M1396 780H1506V880H1396Z" fill="transparent"/>')
 +'<g id="geit-hooi">'+hot('c-geit1','Nuvola de geit',G('translate(1330 930) scale(1.5)',geit))+'</g><g id="geit-los" style="display:none">'+hot('c-geit2','Nuvola de geit',G('translate(880 920) scale(1.3)',geit))+'</g>';

// ---------- de trattoria van binnen
h='<rect width="1600" height="1000" fill="url(#inA)"/>'+patch(30,1560,290,600,46,'#f8cf8c','#a8553f');
h+=P('M0 610H1600V745H0Z','#7a4136')+K('M0 610H1600','#b56f48',13);for(i=0;i<27;i++)h+=K('M'+(i*61+20)+' 622V738','#4d2630',5);
h+=P('M0 740H1600V1000H0Z','#a5623f');for(i=0;i<6;i++){h+=K('M0 '+(756+i*i*9)+'H1600','#6a3a36',4);for(x=0;x<7;x++){y=756+i*i*9;h+=K('M'+(x*250+(i%2)*120+30)+' '+y+'v'+(9+i*18),'#6a3a36',4)}}
h+=E(280,850,420,120,'url(#glow)')+E(1090,800,330,100,'url(#glow)','opacity=".7"');
h+=P('M0 176C500 200 1100 160 1600 182V238C1100 216 500 252 0 232Z','#5a2c2e','stroke="'+INK+'" stroke-width="7"')+K('M60 206C400 226 700 208 900 204','#7e4338',5);
h+=P('M86 540L110 238H322L350 540Z','#c98a72','stroke="'+INK+'" stroke-width="8"')+patch(120,300,270,500,12,'#eab597','#8c5060')+P('M40 760V540H396V760Z','#a8796f','stroke="'+INK+'" stroke-width="8"')+patch(50,90,570,720,8,'#cfa08c','#7d5060')+patch(340,360,570,720,8,'#cfa08c','#7d5060')+P('M108 740V640C108 560 322 560 322 640V740Z','#2a1424','stroke="'+INK+'" stroke-width="7"')+E(214,680,150,110,'url(#glow)')+K('M140 722L290 704M146 704L286 724','#6a3a2c',17)+P('M22 522H414V552H22Z','#7e4338','stroke="'+INK+'" stroke-width="7"')+bottle(80,521,'#7e5a9c')+E(330,505,30,16,'#dd8b3c','stroke="'+INK+'" stroke-width="5"');
var fl='<g class="tap">'+P('M150 715C120 640 180 620 172 560C214 596 210 630 226 640C232 610 250 600 250 575C292 620 290 680 268 715Z','#ff8a35')+P('M172 715C160 670 196 660 196 620C226 650 246 680 236 715Z','#ffe07a')+'</g>';
var wv=P('M470 400H800V418H470Z','#6a3a2c','stroke="'+INK+'" stroke-width="6"');['#35603f','#7c2f3a','#35603f','#2f5f73','#35603f','#7c2f3a','#35603f','#57855f'].forEach(function(c,i){wv+=bottle(495+i*40,398,c)});h+=wv;
h+=G('rotate(2 960 420)',P('M868 300H1060V520H868Z','#2d3c40','stroke="#a86c42" stroke-width="15"'));
h+=hang(1130,270,P('M1118 270C1104 300 1106 350 1130 362C1154 350 1156 300 1142 270Z','#9c3a3c','stroke="'+INK+'" stroke-width="5"')+K('M1114 300l30 12M1113 326l32 10','#f0c0a0',4));
h+=hang(1200,270,E(1200,286,16,17,'#f3e7d2','stroke="'+INK+'" stroke-width="4"')+E(1188,312,16,17,'#f3e7d2','stroke="'+INK+'" stroke-width="4"')+E(1212,316,16,17,'#e3d0c0','stroke="'+INK+'" stroke-width="4"')+E(1200,342,16,17,'#f3e7d2','stroke="'+INK+'" stroke-width="4"'));
h+=hang(440,262,P('M408 262H472C472 312 408 312 408 262Z','#d98a4a','stroke="'+INK+'" stroke-width="5"'))+hang(840,258,E(840,262,48,42,'url(#glow)')+P('M812 276L828 250H852L868 276Z','#57855f','stroke="'+INK+'" stroke-width="5"')+E(840,280,12,9,'#fff0a0'));
h+=deur(1405);
h+=E(1130,940,190,26,'rgba(25,12,45,.45)')+K('M1130 850V934M1070 942L1130 914L1192 942',INK,14)+P('M970 822C970 788 1290 788 1290 822L1306 886C1270 872 1250 900 1214 884C1180 902 1150 876 1120 892C1086 904 1060 876 1032 890C1004 896 980 880 954 886Z','#f7e4c4','stroke="'+INK+'" stroke-width="6"')+K('M1010 832L998 884M1066 840L1060 882M1130 842V886M1194 840L1202 884M1250 832L1262 884','#c23f46',12)+E(1130,820,158,26,'#fff3dc','stroke="'+INK+'" stroke-width="5"');
BG.trat=h;
h='';
h+=E(1050,812,44,11,'#e9dbe6','stroke="'+INK+'" stroke-width="4"')+E(1050,804,30,13,'#f2b04c','stroke="'+INK+'" stroke-width="4"')+E(1054,796,12,6,'#c23f46')+E(1212,812,44,11,'#e9dbe6','stroke="'+INK+'" stroke-width="4"')+E(1212,804,30,13,'#f2b04c','stroke="'+INK+'" stroke-width="4"')+E(1208,796,12,6,'#c23f46');
var BORDEN=h;
FG.trat=hot('h-fuoco','Het haardvuur','<path d="M40 540H396V760H40Z" fill="transparent"/>'+fl)+vlak('h-vino','De wijn','M470 290H800V420H470Z')
 +hot('h-menu','De menukaart',G('rotate(2 960 420)','<path d="M860 292H1068V528H860Z" fill="transparent"/><g class="sign" fill="#fbeccb"><text x="964" y="346" font-size="36">Menù</text><text x="964" y="388" font-size="27">gnocchi</text><text x="964" y="420" font-size="27">polenta</text><text x="964" y="452" font-size="27">strudel</text><text x="964" y="492" font-size="27">gnocchi (bis)</text></g>'))
 +hot('h-uittrat','Naar buiten','<path d="M1315 395H1495V750H1315Z" fill="transparent"/>'+bord(1405,700,30,'#ffe2a0')+'Uscita</text>')
 +hot('c-pina','Nonna Pina',G('translate(610 850)',pina))+'<g id="borden" style="display:none">'+BORDEN+'</g><g id="wijn" style="display:none">'+WIJNTJES(1130,826)+'</g>';
// ---------- het plein bij dag: dezelfde tekening, ander licht ----------
var DEFSDAG=DEFS.replace(/<linearGradient id="(sky|wallA|wallB|pl|mt|mtl|hill|win)".*?<\/linearGradient>/g,'').replace('</defs>',lin('sky','#4f9fd8','#ffe9c4','#a9d6ea')+lin('wallA','#ffcf86','#e59a63')+lin('wallB','#eda394','#b86e7c')+lin('pl','#e8c9a4','#c79a82')+lin('mt','#9fb0d6','#7c8fbd')+lin('mtl','#ffe6cf','#c9b3c9')+lin('hill','#7fae7c','#5b8d6e')+lin('win','#bfe4f0','#7fb2cf')+'</defs>').replace(/(<radialGradient id="glow">.*?stop-opacity=")0?\.75/,'$10');
function dagkleur(s){return s.replace(/<ellipse [^>]*fill="#fff6d8"[^>]*\/>/g,'').replace(/#ecd29c/g,'#fff0c4').replace(/#b777a8|#6d55a0|#dd8d9a|#cf86a5/g,'#ffffff').replace(/#f0b0b4|#b58cc8|#ffd0b4|#ffcdb9/g,'#cfe3ee').replace(/#9c78b5/g,'#a9bddb').replace(/#4b3468/g,'#b98f86').replace(/#8a6288/g,'#d6ad94').replace(/#8b7fa8/g,'#b9b3c9').replace(/#4f3f78/g,'#77709f').replace(/#27405a/g,'#4f8a62').replace(/#1c2c4c/g,'#3c6f55').replace(/rgba\(25,12,45,.45\)/g,'rgba(70,40,60,.25)').replace(/#5e4788/g,'#8c76b5')}
BG.dag=dagkleur(BG.piazza);
// de stal in de ochtend
BG.ochtend=BG.stal.replace(/#2b3a78/g,'#a9dcf0').replace(/#35458a/g,'#a9dcf0').replace(/#6a5a9c/g,'#8fb0c9').replace(/#8a6fb4/g,'#8fb0c9').replace(/#fff0c4/g,'#fff7d0').replace(/#7d5548/g,'#a87a5c').replace(/#6c473f/g,'#966a50').replace(/#8a6448/g,'#b58a5f').replace(/#ffdc80/g,'#d8cba8')+P('M766 306H954L1010 1000H430Z','#fff3c4','opacity=".2"');

// ---------- het hotel van binnen ----------
h='<rect width="1600" height="1000" fill="#3f7d78"/>';for(i=0;i<28;i++)h+=K('M'+(i*60)+' 180V640',i%2?'#4b8d85':'#37706d',18,'opacity=".6"');
for(i=0;i<40;i++)h+=E(R(20,1580),R(240,600),5,5,'#e7c98a','opacity=".45"');
h+=P('M0 620H1600V750H0Z','#6b3d38')+K('M0 620H1600','#c08a5e',12);for(i=0;i<16;i++)h+=P('M'+(i*104+14)+' 644h76v84h-76z','#7d4a40','stroke="#4d2630" stroke-width="5"');
h+=P('M0 745H1600V1000H0Z','#b0784f');for(i=0;i<6;i++){h+=K('M0 '+(760+i*i*9)+'H1600','#7c4a3a',4)}
h+=P('M330 1000L420 860H1130L1260 1000Z','#8d2f3f','stroke="'+INK+'" stroke-width="6"')+P('M392 980L452 880H1106L1190 980Z','none','stroke="#e7b45c" stroke-width="7"');
h+=P('M0 176H1600V226H0Z','#4f2c33','stroke="'+INK+'" stroke-width="7"')+deur(195);
// kast
h+=P('M392 760V330H612V760Z','#8a5738','stroke="'+INK+'" stroke-width="8"')+P('M376 334L502 276L628 334Z','#a86c42','stroke="'+INK+'" stroke-width="8"')+P('M412 360H494V730H412ZM510 360H592V730H510Z','#a5683f','stroke="'+INK+'" stroke-width="5"')+E(484,560,7,7,'#ffd36b')+E(520,560,7,7,'#ffd36b')+P('M540 730l34 0 0 22-34 0z','#e0526a','stroke="'+INK+'" stroke-width="4"')+K('M556 730V752','#ffe2a0',6);
// sleutelbord
h+=P('M850 276H1090V470H850Z','#5a363a','stroke="#e7b45c" stroke-width="8"');for(i=0;i<8;i++){x=884+(i%4)*58;y=308+Math.floor(i/4)*84;h+=E(x,y,5,5,'#ffe2a0');if(i!==5)h+=K('M'+x+' '+(y+6)+'v38m0-10h10m-10 10h12','#ffd36b',6)+E(x,y+12,8,8,'none','stroke="#ffd36b" stroke-width="5"')}
// trap
for(i=0;i<7;i++)h+=P('M'+(1230+i*56)+' '+(760-i*62)+'H1620V'+(822-i*62)+'H'+(1230+i*56)+'Z',i%2?'#8a5738':'#9a6543','stroke="'+INK+'" stroke-width="5"');
h+=K('M1216 640L1600 210','#5a2c2e',18)+K('M1230 640V752M1342 516V630M1454 392V506','#5a2c2e',12);
h+=E(690,235,60,44,'url(#glow)')+E(1000,820,560,120,'url(#glow)','opacity=".45"');
BG.albergo=h;
BG.albergodag=h.replace(/#35458a/g,'#a9dcf0').replace(/#8a6fb4/g,'#8fb0c9').replace(/#3f7d78/g,'#5a9c93').replace(/#4b8d85/g,'#68aa9f').replace(/#37706d/g,'#4f9087');
// Rosa, lang en statig
var rosa=P('M-46-150C-60-90-66-40-70 0H70C66-40 60-90 46-150Z','#3f8a5f','stroke="'+INK+'" stroke-width="6"')+P('M12-150C30-90 36-40 34 0H70C66-40 60-90 46-150Z','#2c6a4c')+P('M-26-160L0-118L26-160Z','#f7ead2','stroke="'+INK+'" stroke-width="4"')+E(0,-122,7,7,'#c9404a')
 +K('M-44-140C-74-116-70-88-40-78',INK,26)+K('M-44-140C-74-116-70-88-40-78','#4c9c6d',17)+E(-36,-77,11,11,'#e9ad8a','stroke="'+INK+'" stroke-width="4"')
 +'<g class="arm" style="transform-origin:44px -138px">'+K('M44-140C78-130 88-158 84-180',INK,26)+K('M44-140C78-130 88-158 84-180','#4c9c6d',17)+E(84,-186,11,12,'#e9ad8a','stroke="'+INK+'" stroke-width="4"')+'</g>'
 +P('M-12-176H12V-154H-12Z','#d99b7c','stroke="'+INK+'" stroke-width="4"')+E(2,-272,27,24,'#8d3b2b','stroke="'+INK+'" stroke-width="5"')+P('M-34-212C-38-262 38-262 34-212C34-184 18-166 0-166C-18-166-34-184-34-212Z','#eeb595','stroke="'+INK+'" stroke-width="5"')+P('M-37-206C-46-266-6-268 0-258C12-268 50-262 37-206C34-226 22-238 0-242C-22-238-32-226-37-206Z','#a8472f','stroke="'+INK+'" stroke-width="4"')
 +G('translate(0 -208)','<g class="eye">'+E(-12,0,4,6,INK)+E(13,0,4,6,INK)+'</g>')+K('M-20-222q8-6 15-1M6-223q8-5 15 1','#7c2f22',4)+K('M1-206l5 14h-7','#a85c50',4)+G('translate(1 -181)','<g class="mo">'+P('M-11-3C-6 8 6 8 11-3Z','#a3223a')+'</g>')+E(-35,-192,5,7,'#ffd36b')+E(35,-192,5,7,'#ffd36b');
// Don Piero, rond en vriendelijk
var piero=E(0,4,64,13,'rgba(25,12,45,.35)')+P('M-28 6C-28-10-4-10-4 6ZM6 6C6-10 30-10 30 6Z','#1b1020')+P('M-46-140C-72-90-68-30-58-6H58C68-30 72-90 46-140Z','#2f2a40','stroke="'+INK+'" stroke-width="6"')+P('M14-140C34-90 34-40 26-6H58C68-30 72-90 46-140Z','#201c30')+K('M0-128V-16','#8b84a8',4,'stroke-dasharray="1 15"')+P('M-62-70C-30-58 30-58 62-70L62-54C30-42-30-42-62-54Z','#8d2f5f','stroke="'+INK+'" stroke-width="4"')
 +K('M-42-126C-68-106-66-80-46-74',INK,25)+K('M-42-126C-68-106-66-80-46-74','#3a3450',16)+E(-42,-73,11,11,'#eeb595','stroke="'+INK+'" stroke-width="4"')
 +'<g class="arm" style="transform-origin:42px -126px">'+K('M42-126C72-130 76-152 76-172',INK,25)+K('M42-126C72-130 76-152 76-172','#3a3450',16)+E(76,-178,11,12,'#eeb595','stroke="'+INK+'" stroke-width="4"')+'</g>'
 +P('M-12-150H12V-136H-12Z','#fff','stroke="'+INK+'" stroke-width="3"')+P('M-38-184C-40-226 40-226 38-184C38-156 20-144 0-144C-20-144-38-156-38-184Z','#f0b898','stroke="'+INK+'" stroke-width="5"')+P('M-40-180C-46-204-38-212-32-212L-30-184ZM40-180C46-204 38-212 32-212L30-184Z','#d9d2dd','stroke="'+INK+'" stroke-width="3"')
 +E(-22,-166,9,7,'#e58070','opacity=".6"')+E(23,-166,9,7,'#e58070','opacity=".6"')+G('translate(0 -184)','<g class="eye">'+E(-12,0,4,5,INK)+E(13,0,4,5,INK)+'</g>')+K('M-20-197l14 2M8-195l14-2','#a79daf',5)+G('translate(1 -160)','<g class="mo">'+E(0,0,9,5,'#8d2438')+'</g>')+P('M-52-212C-34-226 34-226 52-212C34-202-34-202-52-212Z','#2f2a40','stroke="'+INK+'" stroke-width="5"')+P('M-30-214C-30-244 30-244 30-214Z','#3a3450','stroke="'+INK+'" stroke-width="5"');
// Matteo, negen jaar
var matteo=E(0,4,34,8,'rgba(25,12,45,.35)')+K('M-10-42L-22 0M10-42L24-4',INK,15)+K('M-10-42L-22 0M10-42L24-4','#eeb595',8)+P('M-24-50H24L20-34H-20Z','#3b5d9a','stroke="'+INK+'" stroke-width="4"')+P('M-24-98C-28-70-26-54-24-46H24C26-54 28-70 24-98Z','#e3594f','stroke="'+INK+'" stroke-width="5"')+bord(0,-62,26,'#fff')+'9</text>'+K('M-22-92L-46-72M22-92L46-104',INK,15)+K('M-22-92L-46-72M22-92L46-104','#e3594f',8)+P('M-26-126C-28-158 28-158 26-126C26-106 14-98 0-98C-14-98-26-106-26-126Z','#eeb595','stroke="'+INK+'" stroke-width="5"')+P('M-29-126C-36-166 34-172 30-126C20-142 4-146-10-140C-20-138-26-134-29-126Z','#3c2418','stroke="'+INK+'" stroke-width="4"')+E(-8,-122,3.5,5,INK)+E(11,-122,3.5,5,INK)+G('translate(2 -108)','<g class="mo">'+P('M-8-2C-4 7 4 7 8-2Z','#8d2438')+'</g>');
var BROOD=P('M-34 10C-40-6-20-18 4-18C28-18 40-4 34 10C24 20-24 20-34 10Z','#e6a04c','stroke="'+INK+'" stroke-width="5"')+K('M-18-8l8 14M-2-11l8 16M15-10l6 13','#fbd99a',5);
var BROODLANG=P('M-8 6C-10-30-8-78 0-86C9-78 11-30 9 6Z','#c97f35','stroke="'+INK+'" stroke-width="5"')+K('M-4-20l9-7M-4-40l9-7M-4-60l8-6','#f2c98a',4)+K('M-9-2l18 5M-9 5l18-6','#d9b47a',5);
FG.albergo=hot('h-uithotel','Naar buiten','<path d="M105 390H285V750H105Z" fill="transparent"/>'+bord(195,700,28,'#ffe2a0')+'Uscita</text>')+hot('h-mat','De deurmat',P('M90 790H300L322 830H68Z','#a98a5a','stroke="'+INK+'" stroke-width="5"'))
 +vlak('h-kast','De kast','M380 280H625V760H380Z')
 +hot('h-portret','Het schilderij',P('M650 330H800V500H650Z','#f0d9a8','stroke="#c98a3e" stroke-width="14"')+P('M672 484C672 430 712 430 712 484ZM738 484C738 430 780 430 780 484Z','#6a3f86')+P('M738 484C738 430 780 430 780 484Z','#3f8a5f')+E(692,420,17,19,'#eeb595','stroke="'+INK+'" stroke-width="3"')+E(759,420,17,19,'#eeb595','stroke="'+INK+'" stroke-width="3"')+P('M675 414C672 390 712 390 709 414ZM742 414C740 388 780 390 776 414Z','#5a2c22')+E(725,374,20,20,'#eeb595','stroke="'+INK+'" stroke-width="3"')+P('M704 368C704 342 746 342 746 368Z','#d9d2dd'))
 +vlak('h-sleutels','De sleutels','M846 272H1094V474H846Z')+vlak('h-trap','De trap','M1230 760L1600 330V1000H1230Z')
 +hot('c-rosa','Rosa van het hotel',G('translate(960 742) scale(1.12)',rosa))
 +'<g pointer-events="none">'+P('M730 690H1210V716H730Z','#c08a5e','stroke="'+INK+'" stroke-width="6"')+P('M748 716H1192V890H748Z','#7d4636','stroke="'+INK+'" stroke-width="7"')+P('M772 740H964V866H772ZM986 740H1168V866H986Z','#8f5540','stroke="#4d2630" stroke-width="5"')+'</g>'
 +hot('h-brood','Het brood','<g id="broodmand">'+G('translate(1150 664)',BROOD)+G('translate(1128 674) scale(.9)',BROOD)+'</g>'+P('M1086 672H1202L1188 692H1100Z','#b98a52','stroke="'+INK+'" stroke-width="5"'))
 +hot('h-belletje','Het belletje op de balie',P('M772 686C772 660 812 660 812 686Z','#ffd36b','stroke="'+INK+'" stroke-width="5"')+E(792,660,5,5,'#ffd36b','stroke="'+INK+'" stroke-width="3"')+'<path d="M760 645H824V692H760Z" fill="transparent"/>')
 +hot('h-gasten','Het gastenboek',P('M838 688L846 668C866 660 880 664 888 672C896 664 914 660 932 668L942 688Z','#fff3dc','stroke="'+INK+'" stroke-width="5"')+K('M888 672V688','#b9a07e',3))
 +hot('h-plant','De plant',K('M1180 980v-20',INK,2)+P('M1150 900H1222L1210 970H1162Z','#c0603f','stroke="'+INK+'" stroke-width="5"')+P('M1186 900C1140 880 1130 830 1140 800C1170 820 1182 850 1186 880C1180 830 1190 790 1206 770C1222 810 1212 850 1196 884C1210 850 1236 836 1254 832C1250 870 1226 896 1186 900Z','#3f7355','stroke="'+INK+'" stroke-width="4"'))
 +'<g id="c-matteo" style="display:none" transform="translate(560 900) scale(1.25)">'+matteo+'</g>';

// ---------- in de klokkentoren ----------
h='<rect width="1600" height="1000" fill="#54406a"/>';
for(ro=0;ro<13;ro++)for(x=-40+(ro%2)*60;x<1600;x+=120)h+='<rect x="'+(x+R(0,5)).toFixed(0)+'" y="'+(ro*60+4)+'" width="'+(108-R(0,8)).toFixed(0)+'" height="50" rx="9" fill="'+['#604a78','#6b5382','#4b395f'][Math.floor(R(0,2.99))]+'"/>';
h+=E(800,430,520,460,'url(#glow)','opacity=".8"');
h+=P('M0 790H1600V1000H0Z','#7c5140');for(i=0;i<9;i++)h+=K('M'+(i*200-40)+' 1000L'+(i*178+60)+' 790','#4d2d30',5);h+=K('M0 790H1600',INK,8);
function rad_(x,y,r,n,c){var s='',a;for(var i=0;i<n;i++){a=i/n*360;s+='<rect x="'+(-r*.11)+'" y="'+(-r*1.16)+'" width="'+(r*.22)+'" height="'+(r*.3)+'" fill="'+c+'" stroke="'+INK+'" stroke-width="5" transform="rotate('+a+')"/>'}return G('translate('+x+' '+y+')',s+E(0,0,r,r,c,'stroke="'+INK+'" stroke-width="7"')+E(0,0,r*.62,r*.62,'#54406a','stroke="'+INK+'" stroke-width="5"')+K('M0 '+(-r*.62)+'V'+(r*.62)+'M'+(-r*.62)+' 0H'+(r*.62),c,r*.16)+E(0,0,r*.2,r*.2,'#ffd36b','stroke="'+INK+'" stroke-width="5"'))}
h+=rad_(360,420,110,14,'#c98a3e')+rad_(484,566,70,10,'#a86c42')+rad_(300,612,80,11,'#d9a441');
h+=E(800,430,262,262,'#7c3b52','stroke="'+INK+'" stroke-width="9"')+E(800,430,232,232,'#fff0c4','stroke="'+INK+'" stroke-width="7"')+E(800,430,232,232,'#ffdf9a','opacity=".4"');
for(i=1;i<=12;i++){var hk=i*Math.PI/6;h+='<text x="'+(800+Math.sin(hk)*192).toFixed(0)+'" y="'+(444-Math.cos(hk)*192).toFixed(0)+'" font-size="42" text-anchor="middle" fill="#5a2c33" font-family="Georgia,serif" font-weight="700">'+['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i-1]+'</text>'}
h+=K('M800 430V276',INK,15)+K('M800 430V282','#5a2c33',7);
h+=P('M0 150H1600V196H0Z','#4a2b30','stroke="'+INK+'" stroke-width="7"')+K('M1290 190V250',INK,9)+P('M1170 440C1196 400 1190 256 1290 250C1390 256 1384 400 1410 440Z','#d9a03e','stroke="'+INK+'" stroke-width="9"')+P('M1310 252C1390 262 1384 400 1410 440H1350C1346 380 1340 300 1310 252Z','#b0702c')+E(1290,452,19,19,'#8a5630','stroke="'+INK+'" stroke-width="6"')+K('M1184 412H1396','#ffe2a0',6);
h+=P('M1440 560H1580V760H1440Z','#8fc4dc','stroke="'+INK+'" stroke-width="10"')+P('M1446 754L1490 640L1520 690L1550 650L1574 754Z','#8a7fb4')+K('M1510 560V760M1440 660H1580','#4a2b30',8);
h+=P('M70 700H270V1000H70Z','#2a1830')+K('M104 1000V640M236 1000V640M104 700H236M104 770H236M104 840H236M104 910H236',INK,19)+K('M104 1000V640M236 1000V640M104 700H236M104 770H236M104 840H236M104 910H236','#b98a52',10);
BG.toren=h;BG.torennacht=h.replace(/#8fc4dc/g,'#2b3a78').replace(/#8a7fb4/g,'#4a4684');
var bloem=[[-30,-34,'#c98a8f'],[-8,-46,'#b9748a'],[16,-40,'#d9a59a'],[34,-26,'#b9748a']].map(function(b){return K('M0 10L'+b[0]+' '+b[1],'#7c7350',5)+E(b[0],b[1],11,11,b[2],'stroke="'+INK+'" stroke-width="3"')+E(b[0],b[1],4,4,'#8a5a3c')}).join('')+P('M-14 6L14 6L8 34H-8Z','#e9dbc0','stroke="'+INK+'" stroke-width="4"')+K('M-12 10H12','#c9404a',5);
FG.toren=hot('h-uittoren','Naar beneden','<path d="M70 630H270V1000H70Z" fill="transparent"/>')+vlak('h-raderen','De raderen','M230 300H470L560 560L400 700H220Z')
 +hot('h-klokas','De klok','<path d="M570 430A230 230 0 1 1 1030 430A230 230 0 1 1 570 430Z" fill="transparent"/>'+'<g id="wijzer-toren" style="display:none"><g id="wijzer-draai">'+G('scale(1.7)',BROODLANG)+'</g></g>'+E(800,430,19,19,'#ffd36b','stroke="'+INK+'" stroke-width="6"'))
 +vlak('h-bel','De grote klok','M1165 240H1415V475H1165Z')+vlak('h-uitkijk','Het raampje','M1435 555H1585V765H1435Z')
 +hot('h-uil','De uil',G('translate(620 150) scale(1.1)',P('M-26 0C-36-50-22-76 0-76C22-76 36-50 26 0Z','#9a7b62','stroke="'+INK+'" stroke-width="5"')+P('M-12-2C-18-34 18-34 12-2Z','#e3cfae')+P('M-24-66L-30-88L-8-74ZM24-66L30-88L8-74Z','#9a7b62','stroke="'+INK+'" stroke-width="4"')+E(-10,-54,11,11,'#ffe98a','stroke="'+INK+'" stroke-width="3"')+E(10,-54,11,11,'#ffe98a','stroke="'+INK+'" stroke-width="3"')+G('translate(0 -54)','<g class="eye">'+E(-10,0,4,5,INK)+E(10,0,4,5,INK)+'</g>')+P('M-4-46H4L0-36Z','#e08a2c')))
 +hot('h-fiori','De droogbloemen',G('translate(1130 880) rotate(68) scale(1.25)',bloem)+'<path d="M1070 830H1200V930H1070Z" fill="transparent"/>')
 +hot('h-kist','De gereedschapskist',G('translate(480 890)',P('M-66-10H66V46H-66Z','#7c2f3a','stroke="'+INK+'" stroke-width="6"')+P('M-72-30H72V-8H-72Z','#9c3a3c','stroke="'+INK+'" stroke-width="6"')+K('M-26-32C-26-58 26-58 26-32',INK,9)+P('M-9-16H9V2H-9Z','#ffd36b','stroke="'+INK+'" stroke-width="4"')));

// ---------- aanvullingen op de andere plekken ----------
var SOK=P('M-14-28H10V2C10 8 30 6 32 16C34 28 10 28-4 26C-16 24-14 10-14-28Z','#c9404a','stroke="'+INK+'" stroke-width="5"')+K('M-12-20H8M-12-8H8','#fff1e2',6);
var duif=function(x,y,s,d){return G('translate('+x+' '+y+') scale('+(s*d)+' '+s+')',P('M-22 0C-30-18-10-26 6-22C10-34 26-34 27-22L34-19L26-16C24-2 8 4-8 3L-34 8Z','#a9b3c9','stroke="'+INK+'" stroke-width="4"')+P('M-20-4C-10-16 6-14 8-6C0 2-12 0-20-4Z','#7f8aa8')+E(19,-24,2.5,2.5,INK)+K('M-2 4v8M6 4v8','#e08a5c',3))};
FG.pad+=vlak('h-hut','Het lichtje op de berg','M880 520H1010V640H880Z')+vlak('h-gras','Het gras','M600 800H780V880H600Z')+vlak('h-brug','De brug','M176 690H496V800H176Z');
FG.stal+=vlak('h-raam','Het raam','M755 295H965V455H755Z')+vlak('h-lamp','De lantaarn','M505 225H575V360H505Z')+vlak('h-balk','De balk','M1055 226H1110V600H1055Z')+bord(1082,420,24,'#c9a07c')+'G.</text>'
 +'<g id="stal-sok">'+hot('h-sok','De sok',G('translate(1180 872) rotate(-20)',SOK)+'<path d="M1140 836H1226V912H1140Z" fill="transparent"/>')+'</g>'
 +'<g id="touw-gespannen" style="display:none" pointer-events="none">'+K('M276 640C420 690 640 760 770 800',INK,12)+K('M276 640C420 690 640 760 770 800','#d9b47a',6)+'</g><g id="touw-los" style="display:none" pointer-events="none">'+K('M276 640C300 720 330 800 300 880C290 910 350 920 400 900',INK,12)+K('M276 640C300 720 330 800 300 880C290 910 350 920 400 900','#d9b47a',6)+'</g>';
var toren_=function(s){return '<g transform="rotate(-2.5 696 760)">'+s+'</g>'};
FG.piazza=FG.piazza.replace('<g class="hot" id="h-deur"',
  '<g id="wijzer-brood" style="display:none" pointer-events="none">'+toren_('<g id="brood-klok" transform="translate(697 528) rotate(210) scale(.27)">'+BROODLANG+'</g>')+'</g>'
 +toren_(vlak('h-klok','De torenklok','M655 486H739V570H655Z')+hot('h-torendeur','De deur van de toren',P('M668 762V690C668 656 722 656 722 690V762Z','#5a3340','stroke="'+INK+'" stroke-width="6"')+K('M686 672V758M704 672V758','#3a1f2c',4)+E(713,720,4,4,'#ffd36b')+'<path d="M655 650H735V765H655Z" fill="transparent"/>'))
 +vlak('h-fontein','De fontein','M710 775H990V850H710Z')+vlak('h-tafeltje','Het tafeltje','M50 790H330V900H50Z')
 +'<g id="tazza-tafel">'+hot('h-tazza','Het kopje',G('translate(150 806) scale(.8)','<g>'+P('M-20-20H16C16 2 8 10-2 10C-12 10-20 2-20-20Z','#fff3dc','stroke="'+INK+'" stroke-width="5"')+K('M16-14c16-4 14 16-2 14',INK,5)+E(-2,14,26,6,'#e9dbe6','stroke="'+INK+'" stroke-width="4"')+'</g>')+'<path d="M118 776H184V828H118Z" fill="transparent"/>')+'</g>'
 +'<g class="hot" id="h-deur"')
 +'<g id="duiven">'+hot('h-duiven','De duiven',duif(820,910,1,1)+duif(880,930,1.1,-1)+duif(945,905,.9,-1)+'<path d="M780 870H985V950H780Z" fill="transparent"/>')+'</g>'
 +'<g pointer-events="none">'+G('rotate(-7 600 650)',P('M566 636H640V664H566Z','#f7e4c4','stroke="'+INK+'" stroke-width="4"')+bord(603,657,21,'#8d2f3f')+'Vendesi</text>')+'</g>'
 +'<g id="rosa-raam" style="display:none" pointer-events="none">'+P('M1292 455C1292 416 1358 416 1358 455V548H1292Z','#ffdf9a')+ros+'</g>'
 +hot('c-piero','Don Piero',G('translate(560 925)',piero));
FG.piazza=FG.piazza.replace('Per due<tspan x="0" dy="24">persone</tspan><tspan x="0" dy="24">€ 12</tspan></text>','<tspan id="bord1">Apro</tspan><tspan x="0" dy="24" id="bord2">alle</tspan><tspan x="0" dy="24" id="bord3">sette</tspan></text>').replace('<g class="hot" id="h-deur"','<g class="hot" id="h-deur"');
FG.trat+=hot('h-foto2','De foto aan de muur',G('translate(1268 470) rotate(-2)',P('M-46-56H46V56H-46Z','#f0e2c4','stroke="#8a5738" stroke-width="10"')+P('M-36 46C-36 8-4 8-4 46Z','#4d6b8f')+P('M4 46C4 8 36 8 36 46Z','#2f4a86')+E(-20,2,11,13,'#e9c9a8','stroke="'+INK+'" stroke-width="3"')+E(20,2,11,13,'#e9c9a8','stroke="'+INK+'" stroke-width="3"')+P('M-32-2C-32-20-8-20-8-2Z','#5a4632')+P('M8 2C4-20 36-20 32 4C28-8 16-8 8 2Z','#3c2418')+G('translate(-2 26) scale(.35)',bloem)))
 +vlak('h-ham','De salami','M1095 226H1165V370H1095Z')+vlak('h-knoflook','De knoflook','M1170 226H1232V370H1170Z')+vlak('h-pan','De pan','M396 226H484V312H396Z')+vlak('h-broodje','Het brood op de schouw','M296 480H366V526H296Z')+vlak('h-tafel2','De tafel','M960 790H1310V900H960Z');

// ---------- voorwerpen ----------
var KOP=P('M-22-20H16C16 6 8 14-3 14C-14 14-22 6-22-20Z','#fff3dc','stroke="'+INK+'" stroke-width="5"')+K('M16-14c18-4 16 18-2 16',INK,5)+E(-3,20,30,7,'#e9dbe6','stroke="'+INK+'" stroke-width="4"');
var MOKA=P('M-18-4L-24 26H22L16-4Z','#aab2c4','stroke="'+INK+'" stroke-width="5"')+P('M-20-4L-26-28L-34-30L-24-34H18L14-4Z','#cfd5e2','stroke="'+INK+'" stroke-width="5"')+K('M18-26H32V8',INK,9)+E(-3,-37,5,4,INK)+K('M-20-4H16',INK,6);
function sleutel(c){return SLEUTEL.replace(/#ffd36b/g,c)}
[['moka',MOKA],['mokapiena',MOKA+P('M-2 2C6 12 8 20-2 20C-12 20-10 12-2 2Z','#4aa3c9','stroke="'+INK+'" stroke-width="3"')],['mokacalda',MOKA+K('M-14-20v1M0-20v1','#fff',4)+K('M-30-32q-8-6 0-12','#f3e6ff',4)],['tazzina',KOP],['tazza',KOP],['caffe',KOP+E(-3,-20,18,5,'#4a2618','stroke="'+INK+'" stroke-width="3"')+K('M-10-26q-5-5 0-9M4-26q-5-5 0-9','#f3e6ff',4)],
 ['pane',P('M-36 16C-38-14-16-24 0-18C18-26 38-12 37 18C30 24 24 20 22 8C10 2-10 2-20 8C-22 22-32 24-36 16Z','#f2c37a','stroke="'+INK+'" stroke-width="5"')+K('M-16-10l6 9M0-12l6 9M16-10l5 10','#fff0cf',5)],
 ['paneduro',G('rotate(58) translate(0 37) scale(.86)',BROODLANG.replace(/<path d="M-9-2l18 5[^>]*>/,''))],['lancetta',G('rotate(58) translate(0 37) scale(.86)',BROODLANG)+K('M22 14C40 6 36 26 24 22','#d9b47a',5)],
 ['chiavetorre',G('scale(1.15)',sleutel('#a9b3c9'))],['chiavecamera',SLEUTEL+G('translate(-22 20)',P('M-12-8H14V12H-12Z','#c9404a','stroke="'+INK+'" stroke-width="3"')+'<text x="1" y="8" font-size="16" text-anchor="middle" fill="#fff" font-weight="700">2</text>')],
 ['calzino',SOK],['spagokaas',TOUW+G('translate(14 12) scale(.42)',KAAS)],
 ['strudel',P('M-34 12C-38-10-20-18 0-18C22-18 38-10 34 12Z','#e2a458','stroke="'+INK+'" stroke-width="5"')+K('M-20-8l8 12M-4-11l8 14M12-10l8 12','#7c4630',4)+E(-14,-14,3,3,'#fff')+E(6,-15,3,3,'#fff')+E(18,-10,3,3,'#fff')],
 ['pacchetto',P('M-30-14H30V22H-30Z','#f7e4c4','stroke="'+INK+'" stroke-width="5"')+K('M0-14V22M-30 4H30','#d9b47a',6)+K('M0-14C-22-36-26-12 0-14C22-36 26-12 0-14','#d9b47a',6)]
].forEach(function(a){ITEM[a[0]]='<svg viewBox="-46 -46 92 92" aria-hidden="true">'+a[1]+'</svg>'});
var RUGZAK='<svg viewBox="0 0 80 84" aria-hidden="true">'+P('M12 78C6 40 12 14 40 12C68 14 74 40 68 78Z','#a8603a','stroke="'+INK+'" stroke-width="5"')+P('M46 13C70 18 74 44 68 78H54C60 50 58 26 46 13Z','#7c4029')+K('M28 13C28-2 52-2 52 13',INK,6)+P('M12 40C14 18 26 12 40 12C54 12 66 18 68 40C56 50 24 50 12 40Z','#c27a48','stroke="'+INK+'" stroke-width="5"')+K('M17 38C28 45 52 45 63 38','#f2d3a0',3,'stroke-dasharray="5 5"')+P('M24 56H56V74H24Z','#c27a48','stroke="'+INK+'" stroke-width="4"')+P('M33 40H47V56H33Z','#e7b45c','stroke="'+INK+'" stroke-width="4"')+'</svg>';
function svg(s,d){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMax slice">'+(d||DEFS)+s+'</svg>'}
Object.keys(BG).forEach(function(k){BG[k]=svg(BG[k],k==='dag'?DEFSDAG:null)});
window.TEKENING={bg:BG,fg:FG,defs:DEFS,wij:WIJ,item:ITEM,voor:{piazza:STRUIK},rugzak:RUGZAK};
})();
