// Shot keys identify each 3D pose, independent of its place in the edit.
// The paired angles are an editorial aid in Studio. No labels appear in the short.
const plan=[
 [1,0,"The siren","Clock plaza","In this town, whenever the sirens go off, everyone has to play hide-and-seek.","Open tight on Kit and the flashing siren. Pull back as she looks up, revealing the clock and the square."],
 [2,5,"The worst player","Clock plaza","My dad is terrible at it.","Kit laughs. Dad checks the square over her shoulder."],
 [3,8,"Under the stairs","Riviera Hotel","Dad taught me the rules. Hide down low, under the stairs","Dad demonstrates the first rule under the hotel stairs. Find the same blue panels when the bell rings again."],
 [4,11.5,"Behind the flowers","City Hall","or behind the flowers.","Kit stays below the stone rim. Repeat this angle with the boy at night."],
 [5,13.5,"Inside the cart","East platform","Cover your mouth. Even if somebody calls you.","Dad signals for quiet and lowers the lid. The boy follows this rule when his father steps out."],
 [7,17,"The whistle","East platform","Then Dad goes way down the street and blows his whistle.","Look from the cart to Dad at the other end of the platform, then cut to his whistle."],
 [8,21,"A question","Sun fountain","I asked him why.","Kit imitates Dad. He crouches down to listen."],
 [9,22.5,"The rule","Sun fountain","He said grown-ups count to thirty, then make noise as far away as they can.","Dad lets Kit in on the grown-ups’ part of the game. He shows her how to keep quiet."],
 [31,28,"My teacher","Riviera Hotel","My teacher rings her bell across the lobby.","The teacher stands across the lobby from the stairs. Match her bell and pink sleeve to the second ring."],
 [32,30.5,"The mayor","City Hall","The mayor yells ‘Over here!’ across the fountain.","Keep the horn high. Later the patrol turns away from the planter to face the red rim."],
 [33,33.5,"Even the dog","Quay shops","Ben hides by the tire. Even his dog plays. He barks across the street. I didn’t know dogs could count.","Show the blue car and the tire, then the dog at the fountain. Return to Ben at the wheel."],
 [10,40,"My turn","Bay Line luggage cart","So the next time we played, I counted for Dad. One. Two. Three…","Kit covers her eyes. The sound outside the cart fades."],
 [11,47,"Too soon","East platform","Seven. Eight.","The whistle cuts her off at eight. Dad turns to run."],
 [12,50,"Twenty-two left","Bay Line luggage cart","He still had twenty-two seconds left! So I peeked out to tell him.","Kit lifts her head, smiling. The bell, the megaphone and the bark overlap outside."],
 [13,55,"The other players","Clock plaza","That’s when I realized something. None of the grown-ups were counting to thirty.","Three adults break cover at once. End the voiceover and music on “thirty.”"],
 [13.5,60,"The footsteps","Bay Line luggage cart","","Two metal feet stop outside. From here on, use only sounds from the street."],
 [14,61,"At the lid","Bay Line luggage cart","","A gripper catches the lip of Kit’s trunk."],
 [15,62,"Dad’s whistle","Bay Line luggage cart","","Dad blows the same whistle from across the street. The sentry lets go of the lid."],
 [34,63.5,"The school bell","Riviera Hotel","","Two children cover their mouths behind the blue stair panels. The teacher rings from across the lobby. The sentry swivels and follows her."],
 [35,65.5,"Over here","City Hall","","The boy stays below the flowers, hands over his mouth. Across the fountain the mayor calls. The sentry pivots away from the planter."],
 [36,67.5,"The bark","Quay shops","","Return to the tire. Ben is behind the car and the loading bay wall. The dog barks across the road and the sentry turns."],
 [16,69.5,"In plain sight","Quay shops","","Beside the dog, Ben’s father raises his hands and steps forward. Ben stays out of sight."],
 [17,71,"Taken","Quay shops","","Two Egg Robos take the father by his arms. His eyes stay on the car."],
 [18,73,"Behind the car","Quay shops","","Back at the tire, Ben covers his mouth instead of calling out to Dad."],
 [19,74,"The order","Station Square","","Handheld angle from a child’s height. Eggman points from the Eggmobile. The Egg Carrier hangs overhead."],
 [19.5,76,"On his signal","Above the plaza","","Stay with the pointing hand. The sound of marching starts before the cut."],
 [20,77.5,"In step","Upper avenue","","All 36 Egg Robos land on the same foot. Shake the camera on impact."],
 [21,80.5,"One more whistle","Upper avenue","","A single whistle down the street. The whole formation turns toward it. Cut straight to black at 1:22."]
]
const pairs=[[7,15],[31,34],[32,35],[33,36]]
export const shots=plan.map(([key,start,name,place,line,note],i)=>{
 const pair=pairs.find(a=>a.includes(key))?.find(n=>n!==key)
 return {id:i+1,key,start,end:plan[i+1]?.[1]??82,name,place,line,note,light:start<40?'day':start<60?'dusk':'night',match:pair?plan.findIndex(p=>p[0]===pair)+1:null}
})
