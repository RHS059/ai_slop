// Shot keys identify each 3D pose, independent of its place in the edit.
// The paired angles are an editorial aid in Studio. No labels appear in the short.
const plan=[
 [1,0,"The siren","Clock plaza","In this world, whenever we hear the sirens, we play hide and seek!","Open tight on Kit and the flashing siren. Pull back as she looks up, revealing the clock and the square."],
 [2,5,"The worst player","Clock plaza","My dad is terrible at it.","Kit laughs. Dad checks the square over her shoulder."],
 [3,8,"Under the stairs","Riviera Hotel","Dad taught me the rules. Hide down low, under the stairs","Dad demonstrates the first rule under the hotel stairs. Find the same blue panels when the bell rings again."],
 [4,11.5,"Behind the flowers","City Hall","or behind the flowers.","Kit stays below the stone rim. Repeat this angle with the boy at night."],
 [5,13.5,"Inside the cart","East platform","Cover your mouth. Even if somebody calls you.","Dad signals for quiet and lowers the lid. The boy follows this rule when his father steps out."],
 [7,17,"The whistle","Downtown arch","Then Dad goes way down the street and blows his whistle.","Follow the road from the cart, through the Downtown arch to Dad in the near lane. Cut to the brass whistle."],
 [8,21,"A question","Sun fountain","I asked him why.","Kit imitates Dad. He crouches down to listen."],
 [9,22.5,"The rule","Sun fountain","He said grown-ups count to thirty, then make noise as far away as they can.","Dad lets Kit in on the grown-ups’ part of the game. He shows her how to keep quiet."],
 [31,28,"My teacher","Riviera Hotel","My teacher rings her bell across the lobby.","The teacher stands across the lobby beyond the pool doors. Match her bell and pink sleeve to the second ring."],
 [32,30.5,"The mayor","City Hall","The mayor yells ‘Over here!’ across the fountain.","Keep the horn high. Later the patrol turns away from the planter to face the red rim."],
 [33,33.5,"Even the dog","Quay shops","Ben hides by the tire. Even his dog plays. He barks across the street. I didn’t know dogs could count.","Show the blue car and the tire, then the dog up the bend on Quay Road. Return to Ben at the wheel."],
 [10,40,"My turn","Bay Line luggage cart","So the next time we played, I counted for Dad. One. Two. Three…","Follow the siren up to the Egg Carrier. Kit covers her eyes as the first sentries drop onto the waterfront. One pair of boots comes closer between three and seven."],
 [11,53,"Too soon","Quay Road","Seven. Eight.","At eight Dad blows the whistle beyond the arch. He turns and runs even farther away."],
 [12,56,"Twenty-two left","Bay Line luggage cart","He still had twenty-two seconds left! So I peeked out to tell him.","Kit lifts her head, smiling. The bell, the megaphone and the bark overlap outside."],
 [13,61,"The other players","Clock plaza","That’s when I realized something. None of the grown-ups were counting to thirty.","The adults scatter. Hold the view through the gap as the sentry walks right up to Kit. The last caption ends on “thirty.”"],
 [13.5,66,"The footsteps","Bay Line luggage cart","","Two metal feet stop outside. “Master Plan” starts on the cut. Let the footsteps come through."],
 [14,67,"At the lid","Bay Line luggage cart","","A gripper catches the lip of Kit’s trunk."],
 [15,68,"Dad’s whistle","Bay Line luggage cart","","Dad whistles again from down Quay Road. The sentry releases the lid, turns its back on the cart and heads for the Downtown arch."],
 [34,71.5,"The school bell","Riviera Hotel","","Two children cover their mouths behind the blue stair panels. The bell draws the sentry through the pool doors after the teacher. The town melody returns over the brass when the teacher and sentry share the frame."],
 [35,76.5,"Over here","City Hall","","The boy stays below the flowers, hands over his mouth. The mayor calls from across the fountain. The sentry rounds the fountain and charges after her across the road."],
 [36,81.5,"The bark","Quay shops","","Return to the tire. Ben is behind the car and the loading bay wall. Two barks. The dog pivots and bounds uphill with the sentry giving chase."],
 [16,86.5,"Against the crowd","Quay shops","","The beagle runs uphill past the downhill column. The guards already have Ben’s father by his shirt cuffs."],
 [17,89,"Taken","Quay shops","","Follow the glove to the red shirt sleeve. Ben’s father stumbles and looks back as two other townspeople are marched past."],
 [18,92,"Behind the car","Quay shops","","Back at the tire, Ben covers his mouth. The engines swell under the same brass rhythm."],
 [19,93,"The order","Station Square","","Handheld angle from a child’s height. Eggman points from the Eggmobile. The Egg Carrier hangs overhead."],
 [19.5,95,"On his signal","Above the plaza","","Stay with the pointing hand. The sound of marching starts before the cut."],
 [20,96.5,"In step","Upper avenue","","All 36 Egg Robos land on the same foot. The march locks to their steps at 120 BPM. Shake the camera on impact."],
 [21,99.5,"One more whistle","Upper avenue","","One whistle cuts through the march. The whole formation turns toward it. Cut straight to black at 1:41."]
]
const pairs=[[7,15],[31,34],[32,35],[33,36]]
export const shots=plan.map(([key,start,name,place,line,note],i)=>{
 const pair=pairs.find(a=>a.includes(key))?.find(n=>n!==key)
 return {id:i+1,key,start,end:plan[i+1]?.[1]??101,name,place,line,note,light:start<40?'day':start<66?'dusk':'night',match:pair?plan.findIndex(p=>p[0]===pair)+1:null}
})
