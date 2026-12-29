// Cues are shared by the player and the blocking export. Times in seconds.
// The third field points to a returning set cue or a new piece of staging.
export const duration=119
export const cuts=[
 [0,'Warning horns',-6],[2.5,'Bay Line',-3.5],[5,'Quiet',-1],
 [8,'Kitchen door',0],[9,'Dad at the door',3],[12,'Two knocks',7],
 [14,'Popsicle',12],[18,'Stick',15],[20,'One tap',9],[22,'Hello',10.5],
 [25,'Window',19],[28,'Ollie',22],[30,'Flowers',24],[33,'Puddle',27],
 [35,'Ben',29],[38,'Paw',32],[40,'Chin',34],
 [42,'Tally',36],[44,'Clock',38],[46,'Square',40],[48,'Trunks',42],
 [51,'Stairs',45],[53,'Hotel doorway','teacherDark'],[55,'Bare feet','still'],
 [56,'Behind the wheel',56],[58,'Across the street','redDark'],[60,'Hold the paw',81],
 [62,'Knock',62],[64,'Smile',65],[66,'Dad at the cart','dadDark'],[68,'Almost',70.5],[70,'Hush',68],
 [71,'Leaves',51],[72.5,'The silhouette','mayorDark'],[75,'Hope','hope'],[77,'Into the light','expose'],[80,'Chain',78],
 [81,'Earlier','human'],[82.5,'The guards','push'],[85,'Inside','inside'],[86.5,'Seal','lock'],
 [88,'Boots','low'],[89.5,'Chest','mid'],[91,'Submerged','full'],[92.5,'Conversion','change'],[94,'Drain','drain'],
 [96,'The same chain',78],[97,'Hotel doorway','teacherStep'],[99,'Glasses',73.5],
 [101,'On the quay','redStep'],[102.5,'Red cuff',82.5],[104,'Behind the trunk','dadStep'],[105.5,'Cap',87.5],
 [107,'The four feeds',86.5],[108.5,'Laugh',85],
 [111,'Patrol','advance'],[113.5,'Catch','latch'],[115,'Above Kit','loom'],
 [116.5,'Fingers','gap'],[117.5,'An inch','inch'],[118.75,'Black',100.5]
]
export const chapters=[
 [0,'The hiding rule'],[12,'Our password'],[25,'The hotel window'],[30,'The mayor'],[35,'Even Ben’s dog'],[42,'Four hours later'],
 [51,'Ollie'],[56,'Ben'],[62,'Button'],[71,'Sweet pea'],[77,'One more step'],[81,'Earlier that night'],
 [88,'Behind the glass'],[96,'The teacher'],[101,'The fathers'],[107,'The four feeds'],[111,'Bay Line'],[115,'The last inch']
]
// N = Kit, D = a voice in the scene, S = a sound cue. This preview is silent.
export const lines=[
 [0,2.65,'N','In this world, when|the sirens go off,'],[.22,1.92,'S','[sirens wail]'],
 [2.65,4.85,'N','we play hide-and-seek.'],
 [5,7.83,'N','We can’t come out|without the password.'],
 [8,9.64,'N','Dad knocks twice.'],[9.64,12.59,'N','Then he tells me|what’s for breakfast.'],
 [12.06,13.55,'S','[knock, knock]'],[13.88,15.92,'D','“Popsicles, Button!”'],
 [16,17.96,'N','Once I made him wait'],[18,20.09,'N','till I finished|the whole thing.'],
 [20.24,21.45,'S','[tap]'],[20.23,22.52,'N','Then I did|the third knock.'],[22.86,24.67,'D','“All done, Button?”'],
 [25,27.66,'N','My teacher brings|her little boy…'],[25.58,26.9,'S','[tap, tap, tap]'],
 [27.73,29.83,'D','“Three jelly donuts!”'],[28.3,29.55,'S','[three taps back]'],
 [30,32.87,'N','The mayor makes|his daughter…'],[31.53,32.72,'S','[heel, toe]'],
 [33,34.83,'D','“Blueberry pancakes!”'],[33.44,34.78,'S','[splash!]'],
 [35,37.79,'N','Even Ben’s dog|has a password.'],[36,37.54,'S','[scratch, scratch]'],
 [38,39.97,'D','“Two dirty socks!”'],[38.24,39.72,'S','[two scratches back]'],
 [40,41.86,'N','He ate one once.'],
 [42,44.12,'N','Tonight, I counted|to thirty.'],[44.12,46.1,'N','Then I counted|how many times'],
 [46.1,48.31,'N','the big hand|went around.'],[48.31,50.4,'N','I got to four.'],
 [49.75,50.91,'S','[a lid slams shut]'],
 [51,52.38,'S','[tap, tap, tap]'],[51.55,53.93,'D','“Ollie? I brought|your breakfast.”'],
 [54.21,55.59,'D','“Eggs.”'],
 [56.23,57.73,'S','[scratch, scratch]'],[56.95,58.78,'D','“Breakfast, Benny!”'],
 [59.22,60.5,'D','“Eggs.”'],[60.61,61.87,'S','[a whimper]'],
 [62.21,63.59,'S','[knock, knock]'],[63.93,65.82,'D','“Morning, Button.”'],
 [66.21,68.06,'D','“Guess what I made?”'],[68.73,69.93,'D','“Eggs.”'],
 [71,72.24,'S','[heel, toe]'],[71.58,73.06,'D','“Sweet pea?”'],
 [73.57,75.5,'D','“I made your favorite.”'],[77,78.13,'D','“Eggs.”'],
 [78.78,80.25,'S','[heavy metal footstep]'],
 [81.02,83.27,'S','[four hours earlier]'],[83.68,84.98,'S','[boots scrape]'],
 [86.56,87.79,'S','[glass door seals]'],[88.04,90.46,'S','[liquid rushing in]'],
 [91.12,92.46,'S','[muffled pounding]'],[92.59,93.89,'S','[electric crackle]'],
 [94.16,95.66,'S','[valve hisses]'],[96,96.95,'S','[heel, toe]'],
 [97.39,98.77,'S','[tap, tap, tap]'],[101.24,102.69,'S','[scratch, scratch]'],
 [104.14,105.42,'S','[knock, knock]'],[108.62,110.91,'S','[Eggman laughs]'],
 [111.24,113.12,'S','[metal footsteps]'],[113.61,114.66,'S','[latch clicks]'],
 [115.13,116.34,'S','[lid slams back]']
]
