// Shot keys identify each 3D pose, independent of its place in the edit.
// The paired angles are an editorial aid in Studio. No labels appear in the short.
const plan=[
 [1,0,'The siren','Clock plaza','In this town, whenever the sirens go off, everyone has to play hide-and-seek.','Open tight on Kit and the flashing siren. Pull back as she looks up, revealing the clock and the square.'],
 [2,5,'The worst player','Clock plaza','My dad is terrible at it.','Kit laughs. Dad checks the square over her shoulder.'],
 [3,8,'Under the stairs','Riviera Hotel','He knows all the best spots. Under the hotel stairs,','Look under the banister. Give Kit room to peek out.'],
 [4,11.5,'Behind the counter','First Cup','behind the coffee shop counter…','Kit’s glasses rise above the counter. The barista puts a finger to his lips.'],
 [5,13.5,'Inside the cart','East platform','He even found a luggage cart I could fit in.','Dad checks the platform before he lowers the lid.'],
 [7,17,'The whistle','Clock plaza','But as soon as anyone gets close, he blows his whistle.','Cut tight on the whistle. We can hear footsteps, but we can’t see who’s looking.'],
 [8,21,'A question','Sun fountain','I asked him why.','Kit imitates Dad. He crouches down to listen.'],
 [9,22.5,'The rule','Sun fountain','He said grown-ups have to make a noise every thirty seconds, or it’s too easy.','Dad smiles and puts a finger to his lips.'],
 [31,28,'My teacher','Riviera Hotel','My teacher rings her school bell.','Frame the bell and her pink sleeve against the hotel lobby. Keep the stairs out of view.'],
 [32,30.5,'The mayor','City Hall','The mayor yells ‘Over here!’ through a megaphone.','Hold on the red rim of the horn. Leave the doorway offscreen.'],
 [33,33.5,'Even the dog','Quay shops','Even the dog next door runs out into the street and barks. I didn’t know dogs could count.','Shoot at nose height. Let the second line land after a beat. Keep the boy behind the blue car out of view.'],
 [10,40,'My turn','Bay Line luggage cart','So the next time we played, I counted for Dad. One. Two. Three…','Kit covers her eyes. The sound outside the cart fades.'],
 [11,47,'Too soon','East platform','Seven. Eight.','The whistle cuts her off at eight. Dad turns to run.'],
 [12,50,'Twenty-two left','Bay Line luggage cart','He still had twenty-two seconds left! So I peeked out to tell him.','Kit lifts her head, smiling. The bell, the megaphone and the bark overlap outside.'],
 [13,55,'The other players','Clock plaza','That’s when I realized something. None of the grown-ups were counting to thirty.','Three adults break cover at once. End the voiceover and music on “thirty.”'],
 [13.5,60,'The footsteps','Bay Line luggage cart','','Two metal feet stop outside. From here on, use only sounds from the street.'],
 [14,61,'At the lid','Bay Line luggage cart','','A gripper catches the lip of Kit’s trunk.'],
 [15,62,'Dad’s whistle','Bay Line luggage cart','','Repeat the whistle from shot 06. The sentry turns away before it lifts the lid.'],
 [34,63.5,'The school bell','Riviera Hotel','','Same bell. Widen to catch the children tucked under the stairs. The sentry turns its back on them to follow their teacher.'],
 [35,65.5,'Over here','City Hall','','A squeal from the same megaphone. The patrol heads toward the mayor while a child slips past it to the doors.'],
 [36,67.5,'The bark','Quay shops','','The dog plants himself between the gripper and the boy by the blue car. One sharp bark.'],
 [16,69.5,'In plain sight','Quay shops','','The boy’s father steps out, both hands up. Hold the dog and boy in the same frame.'],
 [17,71,'Taken','Quay shops','','Two Egg Robos take the father by his arms. His eyes stay on the car.'],
 [18,73,'Behind the car','Quay shops','','The boy covers his mouth. The barking stops.'],
 [19,74,'The order','Station Square','','Handheld angle from a child’s height. Eggman points from the Eggmobile. The Egg Carrier hangs overhead.'],
 [19.5,76,'On his signal','Above the plaza','','Stay with the pointing hand. The sound of marching starts before the cut.'],
 [20,77.5,'In step','Upper avenue','','All 36 Egg Robos land on the same foot. Shake the camera on impact.'],
 [21,80.5,'One more whistle','Upper avenue','','A single whistle down the street. The whole formation turns toward it. Cut straight to black at 1:22.']
]
const pairs=[[7,15],[31,34],[32,35],[33,36]]
export const shots=plan.map(([key,start,name,place,line,note],i)=>{
 const pair=pairs.find(a=>a.includes(key))?.find(n=>n!==key)
 return {id:i+1,key,start,end:plan[i+1]?.[1]??82,name,place,line,note,light:start<40?'day':start<60?'dusk':'night',match:pair?plan.findIndex(p=>p[0]===pair)+1:null}
})
