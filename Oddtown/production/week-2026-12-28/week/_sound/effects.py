def effects(uid,cue,music):
 if uid=='T01':
  cue(.06,'Foley',.86,1.68,-17,1.26)
  cue(21.58,'Foley',15.13,16.84,-16,.87)
  cue(24.68,'Foley',14,14.63,-18,.84)
  cue(41.72,'Foley',6.32,8.24,-19,1.12)
 def steps(t,n,r=.32,level=-22):
  for i in range(n):
   j=i%4;cue(t+i*r,'fx2',[.35,.72,1.095,1.47][j],[.60,.96,1.34,1.72][j],level,.94+.074*j,(-1)**j*.13)
 def beat(t,level=-19,rate=1):cue(t,'FX',4.2,4.36,level,rate)
 def paper(t,level=-21,rate=1):cue(t,'Foley',.86,1.62,level,rate)
 def bell(t,rate=1,level=-19):cue(t,'fx',6.59,7.3,level,rate)
 def coin(t,rate=1):cue(t,'fx',.364,.95,-18,rate)
 def latch(t,rate=1):cue(t,'fx',8.54,9.125,-21,rate)
 def slide(t,rate=1):cue(t,'Foley',15.1,16.7,-20,rate)
 def creak(t,rate=1):cue(t,'fx',9.15,10.32,-20,rate)
 def scuff(t,rate=1):cue(t,'Foley',6.31,7.55,-22,rate)
 if uid=='T02':
  steps(.1,4,.33,-17);coin(1.5,.95);bell(1.99,1.15)
  coin(12.34,1.1);steps(15.79,2,.82,-16);paper(22.75);slide(25.25);slide(29.45,.82);steps(33.36,6,.21,-19);coin(36.55);bell(37.55,.86);paper(41.95,-17,1.9)
 if uid=='T03':
  slide(.3);beat(6.15,-14,.76);slide(15.84);creak(17.58);scuff(22.27,1.54);coin(25.64,.61);slide(35.5,.92);bell(39.79,.83,-24)
 if uid=='T04':
  paper(3.4);beat(6.07);scuff(8.3);slide(11.4);paper(15.25);steps(16.2,6);bell(24.1,1.41);paper(30.1);slide(34.6);beat(42.64,-22)
 if uid=='T05':
  for dt in [4.6,46.57]:music[int(dt*48000):int((dt+2.6)*48000)]*=.22
  paper(.15);paper(14.62);creak(16.4);paper(21.97);paper(24.3);paper(26.4);latch(31.7);beat(35.1);creak(39.7);creak(42.21,1.21)
 if uid=='T06':
  beat(.44);beat(.64);scuff(6.8);steps(13.1,5);slide(20.26);beat(23.67);beat(26.9);coin(29.5,.57);slide(33.4);bell(36.6);creak(39.15)
 if uid=='T07':
  latch(1);bell(4.2);steps(7,4,.44);steps(17,3);steps(22.6,4,.51)
  for k,t in enumerate([30.64,33.85,36.7,39.97,43.41]): bell(t,1.2-k*.096,-22)
 if uid=='T08':
  steps(.25,4,.38);steps(9.1,4,.33);beat(17.43);slide(20.4);paper(24.4);latch(31.7);paper(32.53);steps(39.24,6,.24);slide(44.4)
 if uid=='T09':
  beat(5.21);steps(6.3,3);creak(13.4);slide(18);creak(23.1);beat(28.85,-15);beat(29.22,-15,.94);slide(36.2);slide(39.2,.76)
 if uid=='T10':
  for i in range(12):bell(i*.36+.05,1.4-i/31,-21)
  beat(6.9,-14);scuff(8.1);coin(15.3);coin(15.9);beat(20.4,-17);beat(23.36,-14);beat(24.17,-16,.78);steps(26.3,4);latch(32.01);creak(34.4);bell(42.71,1.12,-14);scuff(45.05)
 if uid=='T11':
  steps(.2,4,.21);beat(12.78);coin(15.5,.7);creak(19.5);slide(21);paper(32.14);paper(39.03,-17,1.7);beat(42.77)
 if uid=='T12':
  latch(.2);bell(4.76);slide(11.1);bell(15.36,1.2);bell(16.27,1.09);bell(17.21);slide(24.4);scuff(30.6);scuff(31.8);bell(39.6,1.1);bell(40.04)
 if uid=='T13':
  steps(2,4,.51);steps(9.46,4,.35);paper(14);bell(19);bell(21.2);bell(23.54);steps(33.6,3,.94);paper(41.63);paper(44.6)
 if uid=='T14':
  steps(.2,4,.71);slide(9.71);beat(16.2);beat(17.1);slide(17.58);steps(32.26,6,.92,-17);creak(40.4);slide(41.5)
 if uid=='T15':
  coin(3.1,.8);latch(7);latch(7.8);paper(11.7);creak(19);creak(25.1,.83);steps(30,4);slide(36.3);paper(41.4);bell(43.1,1.2,-21)
 if uid=='T16':
  paper(3.3);paper(5);creak(12);paper(17);beat(20);paper(22.3);paper(24.2);paper(27.44);paper(31.6);bell(37.52,1.26,-16);paper(40.52)
 if uid=='T17':
  bell(.3);coin(5);coin(9);coin(10.1);coin(11.3);bell(18,.93);bell(18.5,1.15);bell(19.09,1.04);latch(22.39);scuff(30.27);bell(38.03);coin(44.24,.71)
 if uid=='T18':
  slide(1.04);slide(6.49);latch(10.25);creak(17.4);creak(21.3);paper(22.1);paper(24.9);latch(31.83);scuff(33.28);scuff(34.21);paper(41.9,-25,.74)
 if uid=='T19':
  slide(1.04);creak(3.1);steps(8.02,3);bell(17.03,1.12);bell(17.45,.8);creak(21);slide(32.81,.78);bell(35.65,.98,-23);creak(36)
 if uid=='T20':
  coin(3);steps(8.2,5,.3);creak(18);slide(25.22);slide(26.31);slide(27.5);beat(30.9,-16,.57);coin(35.9);steps(41.46,6,.21)
 if uid=='T21':
  for k in range(5):latch(k*.54+.15,1.05)
  coin(14,.77);steps(17,4,.39);paper(21.43);paper(23.97);latch(38);latch(39.75);steps(41.39,7,.48)
 if uid=='E01':
  bell(2.93);latch(9.07);paper(13.5);scuff(14.4);coin(21.24);latch(22.95);slide(26.17);creak(28);paper(35.17)
  for j in range(5):bell(38.47+.21*j,.95+j*.084,-21)
  beat(43.6,-15)
 if uid=='E02':
  slide(1.7);latch(6.77);latch(8.42);coin(12.1);bell(13.8);paper(17.06);steps(23,11,.21);scuff(28.4);scuff(30.5);paper(34.67);steps(34.97,3,.16);scuff(43.58)
 if uid=='E03':
  latch(2);paper(5.5);creak(11);bell(18.73);bell(22.75);paper(29.8);beat(32.4);beat(35.1,-16,.55);paper(40.54)
 if uid=='E04':
  latch(.15);bell(5.97);steps(11.53,3);coin(18.12);coin(20.17);latch(29.5);creak(32.4);latch(34.41);latch(40.32);bell(41.7)
  music[48000*35:48000*40]*=.25
 if uid=='E05':
  paper(.43);paper(1.42);beat(3);steps(6.37,5);coin(10.81);coin(12.2);paper(16.19,-20,1.6);paper(17.23,-20,1.6);paper(18.4,-20,1.6);beat(25.25,-17,.6);latch(30.2);creak(32.03);coin(38.21);coin(43.7)
 if uid=='E06':
  coin(.4);coin(1.41);creak(5);beat(10);latch(16.41);latch(18.24);latch(20.45);coin(27.54);coin(32.14);creak(38.53);slide(40.83);coin(44.1)
 if uid=='E07':
  latch(.6);latch(4.63);latch(7.78);creak(11.6);paper(24.42);paper(28.91);latch(31.22);latch(37.58);bell(42.85)
  music[48000*27:48000*39]*=.31
