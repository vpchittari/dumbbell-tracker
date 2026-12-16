// The 12-week plan. "days" has one digit per workout (week 1 day 1 ... week 12 day 3): 1 = do it that day.
const EXERCISES = [
 {
  "id": "squats",
  "name": "Squats",
  "area": "Legs",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Glutes and thighs",
  "steps": [
   "Stand with feet shoulder-width apart, a dumbbell in each hand.",
   "Sit your hips back and down, weight in your heels.",
   "Push through your heels to stand back up."
  ],
  "tips": [
   "Keep your knees behind your toes.",
   "Stop before your lower back starts to round."
  ],
  "days": "101101010010010010110110110110100100"
 },
 {
  "id": "sumo-squats",
  "name": "Sumo squats",
  "area": "Legs",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Glutes and inner thighs",
  "steps": [
   "Stand wide with toes turned out about 45 degrees, holding a dumbbell at your chest.",
   "Lower straight down, knees following your toes.",
   "Push through your heels to stand."
  ],
  "tips": [
   "Keep your chest up and back flat."
  ],
  "days": "111111111111101101001001001001010010"
 },
 {
  "id": "lunges",
  "name": "Lunges",
  "area": "Legs",
  "side": true,
  "amrap": false,
  "start": 5,
  "works": "Thighs, hamstrings and glutes",
  "steps": [
   "Stand in a split stance with one foot well in front.",
   "Lower until your back knee almost touches the floor.",
   "Push back up. Finish your reps, then switch legs."
  ],
  "tips": [
   "Keep your body tall over your hips.",
   "Keep your front knee over your ankle."
  ],
  "days": "010010101101110110100100100100001001"
 },
 {
  "id": "side-lunges",
  "name": "Side lunges",
  "area": "Legs",
  "side": true,
  "amrap": false,
  "start": 5,
  "works": "Inner thighs and glutes",
  "steps": [
   "Step one leg out wide to the side.",
   "Sit your hips back over the bending leg, other leg straight.",
   "Push back to standing. Finish your reps, then switch."
  ],
  "tips": [
   "Only go as low as your lower back allows."
  ],
  "days": "000000010010010010101101101101010010"
 },
 {
  "id": "calf-raisers",
  "name": "Calf raises",
  "area": "Legs",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Calves",
  "steps": [
   "Stand tall with dumbbells at your sides.",
   "Push through the balls of your feet to lift your heels.",
   "Pause at the top, then lower slowly."
  ],
  "tips": [
   "Don't let your heels rest on the floor between reps."
  ],
  "days": "101101101101001001010010011011101101"
 },
 {
  "id": "pigeon-calf",
  "name": "Pigeon-toe calf raises",
  "area": "Legs",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Calves",
  "steps": [
   "Stand with your toes pointing in towards each other.",
   "Lift your heels, pause, then lower slowly."
  ],
  "tips": [
   "Use a smaller turn if your knees or ankles feel strained."
  ],
  "days": "010010101101001001010010010010100100"
 },
 {
  "id": "duck-calf",
  "name": "Duck-feet calf raises",
  "area": "Legs",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Calves",
  "steps": [
   "Stand with your toes pointing out.",
   "Lift your heels, pause, then lower slowly."
  ],
  "tips": [
   "Keep the weight on the balls of your feet."
  ],
  "days": "010010101101001001010010010010100100"
 },
 {
  "id": "hip-kicks",
  "name": "Hip flexor kicks",
  "area": "Legs",
  "side": true,
  "amrap": false,
  "start": 2,
  "works": "Hip flexors",
  "steps": [
   "Lift one knee until your thigh is level, and rest the dumbbell on it.",
   "Slowly kick the lower leg out with pointed toes.",
   "Bend it back without dropping your knee. Then switch legs."
  ],
  "tips": [
   "Stand tall with a tight core.",
   "Hold a wall if balance is the hard part."
  ],
  "days": "101101000000100100000000100100011011"
 },
 {
  "id": "bridge-lifts",
  "name": "Bridge lifts",
  "area": "Legs",
  "side": true,
  "amrap": false,
  "start": 5,
  "works": "Glutes and hamstrings",
  "steps": [
   "Lie on your back, knees bent, dumbbell on your hips.",
   "Raise one leg towards the ceiling.",
   "Lift and lower your hips using the leg on the floor. Then switch."
  ],
  "tips": [
   "Squeeze your glutes at the top."
  ],
  "days": "010010010010001001001001001001100100"
 },
 {
  "id": "jump-squats",
  "name": "Jump squats",
  "area": "Legs",
  "side": false,
  "amrap": false,
  "start": 0,
  "works": "Legs and glutes, explosive",
  "steps": [
   "Hold any weights at shoulder height and squat.",
   "Jump up, land softly, and go into the next squat."
  ],
  "tips": [
   "Don't arch your back.",
   "Try it without weight first."
  ],
  "days": "000000100100101101111111111111111111"
 },
 {
  "id": "jump-lunges",
  "name": "Jump lunges",
  "area": "Legs",
  "side": false,
  "amrap": false,
  "start": 0,
  "works": "Legs and balance",
  "steps": [
   "Start in a lunge with both knees at about 90 degrees.",
   "Jump and swap legs in the air, landing in a lunge.",
   "Keep alternating."
  ],
  "tips": [
   "Step instead of jumping if you need to.",
   "Don't let your knees cave in."
  ],
  "days": "000000001001101101111111111111111111"
 },
 {
  "id": "one-leg-deadlifts",
  "name": "One-leg deadlifts",
  "area": "Legs",
  "side": true,
  "amrap": false,
  "start": 5,
  "works": "Hamstrings and glutes",
  "steps": [
   "Stand on one leg with a dumbbell in each hand.",
   "Tip forward from the hips as your other leg lifts behind you.",
   "Return to standing. Finish your reps, then switch."
  ],
  "tips": [
   "Keep your back flat.",
   "Move slowly to stay balanced."
  ],
  "days": "000000000000010010010010010010101101"
 },
 {
  "id": "split-squats",
  "name": "Split squats",
  "area": "Legs",
  "side": true,
  "amrap": false,
  "start": 0,
  "works": "Thighs, with a hip stretch",
  "steps": [
   "Put your back foot on a chair behind you.",
   "Lower on your front leg, then push back up.",
   "Finish your reps, then switch legs."
  ],
  "tips": [
   "Start with no weight. The site suggests adding weight once 20 good reps are possible.",
   "Make sure the chair can't slide."
  ],
  "days": "000000000000000000101101101101110110"
 },
 {
  "id": "pistol-squats",
  "name": "Pistol squats",
  "area": "Legs",
  "side": true,
  "amrap": false,
  "start": 0,
  "works": "Thighs and balance",
  "steps": [
   "Stand on one leg with the other held out in front.",
   "Lower as far as you can control, heel down.",
   "Push back up. Then switch legs."
  ],
  "tips": [
   "Hold onto something or squat to a chair while you learn it."
  ],
  "days": "000000000000000000000000010010011011"
 },
 {
  "id": "lat-pulls",
  "name": "Lat pulls",
  "area": "Back",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Lats and chest",
  "steps": [
   "Lie on your back holding the weight above your chest.",
   "Lower it behind your head until it's just above the floor.",
   "Pull it back up over your chest."
  ],
  "tips": [
   "Keep a slight bend in your elbows."
  ],
  "days": "110110101101101101011011111111111111"
 },
 {
  "id": "bent-over-rows",
  "name": "Bent-over rows",
  "area": "Back",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Upper back and lats",
  "steps": [
   "Bend forward from the hips with a flat back.",
   "Pull the dumbbells up towards your ribs.",
   "Squeeze your shoulder blades, then lower."
  ],
  "tips": [
   "Pause for a second at the top to make it harder."
  ],
  "days": "101101110110111111111111111111111111"
 },
 {
  "id": "reverse-flys",
  "name": "Reverse flys",
  "area": "Back",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Rear shoulders and upper back",
  "steps": [
   "Bend forward from the hips, arms hanging down.",
   "Lift your arms out to the sides, elbows nearly straight.",
   "Lower with control."
  ],
  "tips": [
   "Don't lift above shoulder height.",
   "Go light."
  ],
  "days": "101101011011010010101101111111111111"
 },
 {
  "id": "bent-over-wide-rows",
  "name": "Bent-over wide rows",
  "area": "Back",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Rear shoulders and upper back",
  "steps": [
   "Bend forward from the hips, palms facing back.",
   "Lift your elbows out wide into a goalpost shape.",
   "Squeeze your shoulder blades, then lower."
  ],
  "tips": [
   "Use lighter weights than for normal rows.",
   "Keep the weights in line with your elbows."
  ],
  "days": "001001010010110110110110111111111111"
 },
 {
  "id": "wide-curl",
  "name": "Wide curl",
  "area": "Biceps",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Biceps",
  "steps": [
   "Stand with your forearms turned out about 45 degrees.",
   "Curl the weights up, then lower slowly."
  ],
  "tips": [
   "Keep your elbows and body still."
  ],
  "days": "010010010010001001101101101101101101"
 },
 {
  "id": "standard-curl",
  "name": "Standard curl",
  "area": "Biceps",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Biceps",
  "steps": [
   "Stand with elbows tucked in, palms facing forward.",
   "Curl the weights to your shoulders, then lower slowly."
  ],
  "tips": [
   "Don't swing your body."
  ],
  "days": "111111101101000000111111101101010010"
 },
 {
  "id": "top-curl",
  "name": "Top curl",
  "area": "Biceps",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Biceps, top half",
  "steps": [
   "Start with your elbows bent at 90 degrees.",
   "Curl up to your shoulders.",
   "Lower only back to 90 degrees."
  ],
  "tips": [
   "Stay in the top half the whole time."
  ],
  "days": "000000010010101101010010010010101101"
 },
 {
  "id": "bottom-curl",
  "name": "Bottom curl",
  "area": "Biceps",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Biceps, bottom half",
  "steps": [
   "Start with your arms straight down.",
   "Curl up only until your elbows are at 90 degrees.",
   "Lower all the way."
  ],
  "tips": [
   "Stay in the bottom half the whole time."
  ],
  "days": "000000010010101101010010010010101101"
 },
 {
  "id": "hammer-curl",
  "name": "Hammer curl",
  "area": "Biceps",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Biceps and forearms",
  "steps": [
   "Hold the weights with thumbs pointing up.",
   "Curl up, then lower slowly."
  ],
  "tips": [
   "Keep your elbows still and stand tall."
  ],
  "days": "111111101101110110101101111111111111"
 },
 {
  "id": "preacher-curl",
  "name": "Preacher curl",
  "area": "Biceps",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Biceps",
  "steps": [
   "Step into a lunge and lean your chest towards your front thigh.",
   "Let your arms hang, then curl the weights up.",
   "Lower slowly."
  ],
  "tips": [
   "Your back knee can be up or on the floor."
  ],
  "days": "000000000000010010101101111111010010"
 },
 {
  "id": "chest-press",
  "name": "Chest press",
  "area": "Chest",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Chest",
  "steps": [
   "Lie on your back with elbows out wide.",
   "Press the dumbbells up over your chest.",
   "Lower until your elbows hover just above the floor."
  ],
  "tips": [
   "Don't rest your elbows between reps."
  ],
  "days": "111111101101010010111111111111011011"
 },
 {
  "id": "decline-chest-press",
  "name": "Decline chest press",
  "area": "Chest",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Lower chest",
  "steps": [
   "Lie on your back and lift your hips into a bridge.",
   "Press the dumbbells up, then lower with control."
  ],
  "tips": [
   "Keep your hips up for the whole set."
  ],
  "days": "101101011011101101111111101101110110"
 },
 {
  "id": "chest-flys",
  "name": "Chest flys",
  "area": "Chest",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Chest",
  "steps": [
   "Lie on your back with the weights above your chest.",
   "Open your arms out to the sides, elbows slightly bent.",
   "Bring them back up before they touch the floor."
  ],
  "tips": [
   "Use less weight than for presses."
  ],
  "days": "101101010010111111010010010010011011"
 },
 {
  "id": "rotating-chest-press",
  "name": "Rotating chest press",
  "area": "Chest",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Chest",
  "steps": [
   "Start like a chest press.",
   "As you press up, turn your palms to face each other.",
   "Turn them back as you lower."
  ],
  "tips": [
   "Move slowly through the turn."
  ],
  "days": "010010101101111111010010010010101101"
 },
 {
  "id": "wide-push-ups",
  "name": "Wide push-ups",
  "area": "Chest",
  "side": false,
  "amrap": true,
  "start": 0,
  "works": "Chest",
  "steps": [
   "Set the dumbbells wide on the floor and hold them as handles.",
   "Lower until your elbows are at about 90 degrees.",
   "Push back up. Do as many as you can."
  ],
  "tips": [
   "Keep your body in a straight line.",
   "Drop to your knees if you need to."
  ],
  "days": "000000100100010010101101101101110110"
 },
 {
  "id": "tricep-extension",
  "name": "Tricep extension",
  "area": "Triceps",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Triceps",
  "steps": [
   "Lie on your back with your arms straight up.",
   "Bend only your elbows to bring the weights down beside your head.",
   "Straighten your arms."
  ],
  "tips": [
   "Keep your elbows pointing up and in."
  ],
  "days": "101101101101010010000000010010110110"
 },
 {
  "id": "single-tricep-extension",
  "name": "Single tricep extension",
  "area": "Triceps",
  "side": true,
  "amrap": false,
  "start": 2,
  "works": "Triceps",
  "steps": [
   "Lie on your back with one arm straight up.",
   "Lower the weight towards your opposite shoulder.",
   "Straighten your arm. Finish your reps, then switch."
  ],
  "tips": [
   "Use your free hand to steady your elbow."
  ],
  "days": "000000010010101101111111101101001001"
 },
 {
  "id": "kickbacks",
  "name": "Tricep kickbacks",
  "area": "Triceps",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Triceps",
  "steps": [
   "Lean forward with a flat back, elbows tucked high.",
   "Straighten your arms behind you.",
   "Bend back to the start."
  ],
  "tips": [
   "Only your forearms should move."
  ],
  "days": "010010101101011011111111111111111111"
 },
 {
  "id": "tricep-press",
  "name": "Tricep press",
  "area": "Triceps",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Triceps",
  "steps": [
   "Lie on your back with the weights close to your chest, palms facing in.",
   "Press up until your arms are straight.",
   "Lower with your elbows close to your sides."
  ],
  "tips": [
   "You can usually go heavier on this one."
  ],
  "days": "111111010010101101111111111111111111"
 },
 {
  "id": "tricep-push-ups",
  "name": "Tricep push-ups",
  "area": "Triceps",
  "side": false,
  "amrap": true,
  "start": 0,
  "works": "Triceps",
  "steps": [
   "Set the dumbbells under your shoulders and hold them as handles.",
   "Lower with your elbows close to your body, to about 90 degrees.",
   "Push back up. Do as many as you can."
  ],
  "tips": [
   "Drop to your knees if you need to."
  ],
  "days": "000000000000110110100100010010111111"
 },
 {
  "id": "overhead-press",
  "name": "Overhead press",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Shoulders",
  "steps": [
   "Hold the weights at your shoulders, elbows at 90 degrees.",
   "Press up overhead, then lower back to 90 degrees."
  ],
  "tips": [
   "Don't lock your elbows at the top.",
   "Tighten your core so your back doesn't arch."
  ],
  "days": "101101010010000000011011011011001001"
 },
 {
  "id": "front-raise",
  "name": "Front raise",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Front shoulders",
  "steps": [
   "Stand with the weights at your thighs.",
   "Lift your arms in front of you to shoulder height.",
   "Lower slowly."
  ],
  "tips": [
   "Don't push your hips forward to help.",
   "Light weight is plenty."
  ],
  "days": "010010101101101101111111111111100100"
 },
 {
  "id": "wide-raise",
  "name": "Wide raise",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Shoulders",
  "steps": [
   "Lift your arms at an angle, halfway between front and side.",
   "Stop at shoulder height, then lower slowly."
  ],
  "tips": [
   "Only your arms should move."
  ],
  "days": "010010001001010010111111001001010010"
 },
 {
  "id": "side-raise",
  "name": "Side raise",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Side shoulders",
  "steps": [
   "Stand with the weights at your sides.",
   "Lift your arms out to shoulder height, leading with your elbows.",
   "Lower slowly."
  ],
  "tips": [
   "Don't go above your shoulders."
  ],
  "days": "101101010010111111111111111111001001"
 },
 {
  "id": "straight-arm-kickbacks",
  "name": "Straight-arm kickbacks",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Rear shoulders",
  "steps": [
   "Bend your knees and lean forward slightly.",
   "Keep your arms straight and lift them behind you.",
   "Lower slowly."
  ],
  "tips": [
   "Point your little fingers up.",
   "Keep your core tight."
  ],
  "days": "000000100100010010111111010010100100"
 },
 {
  "id": "upright-row",
  "name": "Upright row",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Shoulders and upper back",
  "steps": [
   "Hold the weights in front of your thighs.",
   "Lift your elbows out to shoulder height, weights close to your body.",
   "Pause, then lower."
  ],
  "tips": [
   "Keep your wrists below your elbows."
  ],
  "days": "000000000000101101000000101101101101"
 },
 {
  "id": "monkey-pumps",
  "name": "Monkey pumps",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "All of the shoulder",
  "steps": [
   "Start with your arms in a goalpost shape.",
   "Bring your forearms together in front, then open again.",
   "Press overhead and back to the goalpost, then straighten your arms out to the sides. That's one rep."
  ],
  "tips": [
   "This one is very hard. Use your lightest weight, or soup cans.",
   "Stop if you feel pain."
  ],
  "days": "000000000000000000100100100100111111"
 },
 {
  "id": "swimmers",
  "name": "Swimmers",
  "area": "Shoulders",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "All of the shoulder",
  "steps": [
   "Start with the weights in front of your thighs.",
   "Lift your arms in front to shoulder height.",
   "Sweep them out to the sides, then lower."
  ],
  "tips": [
   "Never go above shoulder height.",
   "Use your lightest weight, and stop if you feel pain."
  ],
  "days": "000000000000000000000000110110111111"
 },
 {
  "id": "rowing-twists",
  "name": "Core rowing twists",
  "area": "Core",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Sides and abs",
  "steps": [
   "Sit with knees bent and lean back slightly, holding one dumbbell.",
   "Turn your body and move the weight to one side, like rowing.",
   "Turn to the other side."
  ],
  "tips": [
   "Turn with control instead of swinging."
  ],
  "days": "101101001001100100011011011011001001"
 },
 {
  "id": "bicycles",
  "name": "Weighted bicycles",
  "area": "Core",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Abs and sides",
  "steps": [
   "Sit leaning back, holding a dumbbell under your chin.",
   "Bring one knee in as you turn the opposite elbow towards it.",
   "Switch sides."
  ],
  "tips": [
   "Go slowly and keep your chest lifted."
  ],
  "days": "011011001001010010001001100100110110"
 },
 {
  "id": "dumbbell-lifts",
  "name": "Dumbbell lifts",
  "area": "Core",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Upper abs",
  "steps": [
   "Lie on your back with your legs up, holding a dumbbell above you.",
   "Reach it towards your feet, lifting your shoulders.",
   "Lower slowly."
  ],
  "tips": [
   "Lift with your abs, not your neck."
  ],
  "days": "100100100100001001100100101101111111"
 },
 {
  "id": "plank-pass-throughs",
  "name": "Plank pass-throughs",
  "area": "Core",
  "side": false,
  "amrap": false,
  "start": 5,
  "works": "Core and shoulders",
  "steps": [
   "Hold a high plank with a dumbbell beside one hand.",
   "Reach under your body with the other hand and drag it across.",
   "Repeat from the other side."
  ],
  "tips": [
   "Keep your hips from rocking.",
   "Drop to your knees if you need to."
  ],
  "days": "000000100100001001100100101101111111"
 },
 {
  "id": "side-plank-hip-dips",
  "name": "Side plank hip dips",
  "area": "Core",
  "side": true,
  "amrap": false,
  "start": 2,
  "works": "Sides",
  "steps": [
   "Hold a side plank with a dumbbell on your top hip.",
   "Lower your hips towards the floor, then lift back up.",
   "Finish your reps, then switch sides."
  ],
  "tips": [
   "Rest your bottom knee on the floor to make it easier."
  ],
  "days": "000000010010110110010010010010111111"
 },
 {
  "id": "back-extensions",
  "name": "Back extensions",
  "area": "Core",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Lower back",
  "steps": [
   "Lie face down holding light dumbbells by your chest.",
   "Lift your chest off the floor, pause, then lower."
  ],
  "tips": [
   "Keep your neck in line with your back."
  ],
  "days": "000000000000001001001001101101011011"
 },
 {
  "id": "sit-up-reaches",
  "name": "Sit-up reaches",
  "area": "Core",
  "side": false,
  "amrap": false,
  "start": 2,
  "works": "Abs",
  "steps": [
   "Lie on your back, knees bent, holding a dumbbell above your chest.",
   "Sit up while reaching it to the ceiling.",
   "Lower slowly."
  ],
  "tips": [
   "Keep your arms straight."
  ],
  "days": "000000000000000000100100110110100100"
 }
];
