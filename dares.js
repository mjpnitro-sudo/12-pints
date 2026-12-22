// Pubs: name, metres to next, longitude, latitude, house colour, sign, dare
const BASE=[
["Coleham Tap",280,-2.749607,52.703829,"#f58a1f","tap","Give a best man's speech for the pint in your hand. How you met, one story it begged you not to tell, then make the whole pub toast it."],
["Hop & Friar",170,-2.749301,52.705515,"#7a4a1e","hop","Neck your pint in one while everyone hums a funeral march. Then kneel and confess your worst sin to whichever mate looks most like a friar."],
["The Nags Head",200,-2.750379,52.706371,"#2fa36b","horse","You are a horse. Drink with no hands while your trainer holds the glass, strokes your neck and says \"good lad\". Gallop to the bar."],
["Cromwells",120,-2.751264,52.707472,"#3f4aa8","hat","You're on trial for treason. The prosecution has 60 seconds, you get 30. Guilty means the group picks your next drink."],
["Loggerheads",110,-2.751923,52.708111,"#e2467c","heads","Pick a mate. Have a blazing public row about whether a horse knows it's Christmas. Neither of you may smile. One of you storms out."],
["The Bull Inn",100,-2.75266,52.708281,"#a6301c","bull","Outside. You're the bull, someone's coat is the cape. Three passes, full snorting. The crowd shouts olé until strangers join in."],
["The Three Fishes",110,-2.752751,52.707553,"#1590b0","fish","You are a fish. Whenever anyone says your name, stare at them and mouth silently for five seconds. Lasts until the next pub. Includes ordering."],
["The Old Post Office",290,-2.752592,52.70665,"#d9402b","post","The group writes one text and you send it to your mum. It must contain the words \"gravy\" and \"legally\". No explaining until Boxing Day."],
["Coach & Horses",40,-2.756076,52.706718,"#8b5bd1","wheel","You're the coach. Give the group a half-time bollocking, name individuals, throw a beer mat, then break down and tell them you love them."],
["The Admiral Benbow",310,-2.755532,52.706901,"#1d6f8f","anchor","Belt out an absolutely filthy four-line sea shanty about the person opposite, one eye shut. The crew sings it back until the bar staff react."],
["Claremont Social Tap",140,-2.756247,52.708016,"#f0b400","glasses","Networking event. Stand up and give a TED talk called \"What 11 pints taught me about B2B sales, and why I soiled myself\". Take questions from strangers. Hand out beer mats as business cards."],
["Albert's Shed",0,-2.75754,52.708287,"#4a9c3c","shed","Give a eulogy for whoever went home first. They were taken too soon, by weakness. Include their three most disgusting moments. Somebody has to actually cry."]];
const DECKS={
treason:{t:"Act of treason",c:"#ff5c9f",lead:"",foot:"",out:[["Committed it",20],["Bottled it",-10]],d:[
"Defect to Wales. Announce it to the pub, shake every mate's hand and walk out. Come back in and say they weren't taking on.",
"Stand up and declare that Telford is better than Shrewsbury. Give three reasons. Mean all of them.",
"Renounce your best mate in public. Read out the charges, then appoint his replacement from the next table.",
"Swear allegiance to a beer mat. Hand on heart, full ceremony. That's your king now.",
"Sell out a mate. Go up to a stranger, say \"it was him\", point, and sit back down.",
"Sing the national anthem, but every word is \"baa\".",
"Cancel Christmas by royal decree. Stand on ceremony, tear something up, take no questions.",
"Overthrow whoever's winning. Take their seat, their coat and their name until the next pub.",
"Tell the whole pub that gravy is overrated. Hold your ground for one full minute.",
"Surrender your table to the table next to you. Get the treaty signed on a beer mat.",
"Declare your chair an independent country. Passport checks on anyone who comes near it.",
"Tell a stranger you've got documents proving Yorkshire puddings are French.",
"Abdicate. Full speech, wobbling lip, all for the love of a pork pie.",
"Swap sides. Sit with some strangers, point at your mates and say \"I've never met those men.\"",
"Assassinate a mate with an imaginary blowpipe from across the pub. He dies properly. You cry at the funeral.",
"Plan a coup. Whisper a different secret plot to every mate, then deny all of it.",
"Film a hostage video. You want pork scratchings and safe passage to Oswestry. Group chat only.",
"Knight a stranger with a straw. Give them Herefordshire.",
"Ring a mate who isn't here, say \"the King's in the fishpond\", and hang up.",
"Try to sell the English Bridge to a stranger. Private sale, one careful owner. Don't take any actual money.",
"Give the nation's Christmas message with your trousers rolled up to your thighs.",
"Leak a state secret. Tell a stranger the worst thing you've ever done in a caravan.",
"Plant a sock on somebody else's table and claim it for your people. Ask nicely for it back.",
"Pledge your firstborn to Telford. Seal it by kissing a mate's shoe.",
"Turn informant. Give a mate a full debrief on everyone's bowel movements today, in a trench-coat voice.",
"Lead a mutiny against the next pub. Rousing speech, one demand, total collapse."
]},
girl:{t:"Go up to a girl",s:"Doomed chat-up lines",c:"#ff5c9f",lead:"Go up to a girl and",foot:"One go, then leave her in peace. Hanging about means you buy the round.",out:[["She laughed",15],["Blanked",20],["Got her number",30],["Bottled it",-10]],d:[
"mumble complete nonsense for ten seconds, laugh at your own joke, wipe away a tear and leave.",
"tell her you're on work experience. You're not sure what as. It's going really well.",
"say \"Sorry, I thought you were someone else\", go away, come back and say \"No, it is you.\" Leave again.",
"show her a photo of a jacket potato on your phone and say \"this is us in ten years.\"",
"ask her to rate your walk, then do a completely unusable one all the way back to your mates.",
"say \"I'm legally required to tell you I own three ladders.\" Take no questions.",
"say \"I've rehearsed this\", unfold a blank bit of paper, panic, and leave.",
"ask \"Do you come here often?\" Whatever she says, reply \"Right, I'll let the others know\" and walk off.",
"say \"I'm not going to lie to you.\" Long pause. \"Actually, I am. I'm a helicopter pilot.\"",
"say \"You've got beautiful eyes. Both of them. I counted.\" Then recount.",
"ask \"Is this seat taken?\" If it's free, say thanks and carry it back to your mates.",
"tell her your mate fancies her, then point very sincerely at an empty chair.",
"say \"I've got a boiler.\" Nod slowly. Say nothing else until it's unbearable.",
"introduce yourself, forget your own name halfway through, and go and ask your mates what it is.",
"ask if she says Shrewsbury or Shrowsbury. Whichever it is, whisper \"oh no\" and back away.",
"say \"I work in private equity.\" Lean in. \"Please help me.\"",
"get down on one knee, tie your shoelace, look up and say \"Not tonight, Susan.\"",
"offer to buy her a drink. If she says yes, ask to borrow six quid.",
"ask what she's doing on the 14th of March 2031. Write it down. Say \"perfect\" and leave.",
"attempt a wink. Do both eyes. Three times. Say \"sorry, still loading\".",
"ask if she knows how much a polar bear weighs. Say \"me neither\" and go.",
"say \"Are you a parking ticket? Because I've been appealing against you for 28 days.\"",
"tell her you've been described as having the personality of a Vauxhall Zafira. Wait to be corrected.",
"check your watch, gasp \"Mum said nine o'clock\", and run.",
"deliver your opening line, then say \"let me get my manager\". A mate comes over and does it worse.",
"pitch her like Dragons' Den. You want £50,000 for 10% of you. Have no answer on turnover.",
"ask her to settle an argument: is Telford further than it looks, or closer than you'd like?",
"say \"I'm something of a catch\", throw a beer mat in the air for yourself, and drop it.",
"ask her to guess your star sign. Whatever she says, go pale and ask who told her.",
"say \"I'd like to apologise for what's about to happen.\" Nothing happens. Hold it for five seconds. Leave.",
"tell her she looks exactly like your next ex-wife's solicitor.",
"ask what her favourite type of gravel is. Be devastated by the answer.",
"say \"Don't look now, but I'm over there\" and point at where you were standing.",
"thank her for coming in, say the role's gone to an internal candidate, and wish her luck.",
"say hello, then read out the terms and conditions as fast as you can.",
"do a full magician's build-up, reach behind her ear, and produce a crisp. Look as surprised as she does."]},
bloke:{t:"Hit on a bloke",s:"Full charm, no shame",c:"#3fd0b6",lead:"Go up to a bloke and",foot:"One go, keep it friendly. The joke is you, never him.",out:[["He loved it",15],["He was baffled",20],["Got his number",30],["Bottled it",-10]],d:[
"tell him he's got the forearms of a man who owns a proper ladder. Ask if you can see the ladder.",
"buy him a packet of crisps and slide it along the bar like it's a martini. Wink.",
"ask what a guy like him is doing in a place like this. Whatever he says, be fascinated.",
"tell him he smells like someone who could reverse a trailer first time. Bite your lip.",
"ask him to open a jar for you. You don't have a jar. Look devastated.",
"say \"I bet you've got a shed.\" Gaze off. \"I bet it's organised.\"",
"tell him he looks like he knows the best way to the M54, and ask him to say it slowly.",
"ask if he's here with anyone. If he is, shake that person's hand and say \"may the best man win\".",
"compliment his jacket. Then his shoes. Then his general aura. Then run out of things and panic.",
"tell him your mates said you'd never have the guts to talk to him. Say nothing else. You've done it now.",
"ask if his dad was a builder, because he's built like a really dependable extension.",
"challenge him to an arm wrestle. Hold his hand slightly too long afterwards."]},
stranger:{t:"Go up to a stranger",s:"Total nonsense, straight face",c:"#53c7ef",lead:"Go up to a stranger and",foot:"Straight face the whole way. Laughing counts as bottling it.",out:[["Nailed it",15],["Bottled it",-10]],d:[
"hand them an imaginary baby. Trust them. Come back for it later.",
"mumble something with real urgency, point at the ceiling, nod, and leave them with it.",
"ask to borrow their chair for one minute. Sit in it, sigh, give it back. \"Lovely, that.\"",
"ask them to witness a signature. Sign a beer mat. Shake hands. Congratulate each other.",
"ask if they've seen your horse. Describe him. Get emotional.",
"thank them for coming, as if it's your wedding. Ask if they found the parking all right.",
"ask them to be your emergency contact. Have the form ready.",
"tell them it's your 41st birthday and accept every compliment about your skin.",
"sell them a beer mat. Full pitch, finance options, today only.",
"ask them to settle which of you and your mate is the father.",
"tell them you're the entertainment. Sing one line, bow deeply, leave.",
"greet them like you were in a war together. Refuse to say which war.",
"ask the oldest bloke in the pub what he'd do about you. Do whatever he says.",
"introduce your mate as \"off the telly\". Let your mate work out from what.",
"ask if you can practise being arrested.",
"congratulate them on the news. Won't say what news. You've said too much already.",
"ask them to hold your pint while you say something difficult. Take it back. Say \"thanks, I feel better\".",
"do a full viewing of the pub toilets as an estate agent. Chain-free. Bags of potential.",
"ask, very seriously, whether they're the Dave. Whisper \"he doesn't know\" as you go.",
"explain that you're three children in a trench coat and you need this to stay between you.",
"ask for directions to the pub you're in. Thank them, walk out, walk back in, thank them again.",
"tell them they've been selected. Shake their hand. That's it."]},
feral:{t:"Feral",s:"Pints, pants and shame",c:"#ffbe1a",lead:"",foot:"",out:[["Did it",20],["Bottled it",-10]],d:[
"Bark whenever a door opens. Until the next pub.",
"Drink your next pint using only your wrists. Hands are banned.",
"Get tucked into bed by the group on a pub bench. Coats for blankets. Somebody reads you the menu.",
"Eat a whole lemon slice with no reaction whatsoever while describing your childhood.",
"Crawl under the table and stay there until someone notices, then act like it's your office.",
"Wear a coat as trousers to the next pub. Arms are legs now.",
"Two minutes of sincere mourning at the fruit machine. It took everything from you.",
"Whole group swaps coats and names. Whoever gets caught answering to their own name necks what they're holding.",
"Neck your pint. A mate does snooker commentary throughout.",
"Pants over your trousers until the end of the next pub. Address it with nobody.",
"Drink your next half out of your own shoe.",
"Swap a shoe with the person on your left for a whole pub. You both walk there like that.",
"Ring your dad and ask how to boil an egg. Keep him on the phone for two minutes.",
"The group picks you a new name. You answer to nothing else until closing, including at the bar.",
"The group draws a tattoo on you in pen. It has a backstory and you have to tell it.",
"Announce to the whole pub that you've got big news. Get silence. Hold up a single chip. Sit back down.",
"Drink the rest of your pint lying across two mates' laps like a baby lamb.",
"Send a two-minute voice note to the group chat apologising to a duck.",
"The table builds you a crisp sandwich with one mystery item from behind the bar. Eat it. Review it.",
"T-shirt on back to front, inside out, tucked in. Until the end. You think it looks good.",
"Arm-wrestle everyone in the group, one after another. Scream before each one starts.",
"Go to the bar on your hands and knees, as an old dog having its last Christmas.",
"Do your best impression of the person on your right until they notice or cry.",
"Say goodbye to everyone, individually, with real feeling. Leave. Come back in as someone new.",
"Lose rock paper scissors to anyone in the group and you neck what you're holding. Best of one.",
"Perform a slow, sensual dance with a coat stand. Buy it a drink."]},
pub:{t:"This pub's dare",s:"One per stop",c:"#ff7a3d",lead:"",foot:"",out:[["Did it",15],["Bottled it",-10]],d:[]},
curse:{t:"Curse someone",s:"Lasts until the next pub",c:"#b58cff",lead:"Until the next pub:",foot:"",out:[["Survived it",10],["Broke it",-5]],d:[
"Narrate everything you do in the third person.","T-rex arms. Elbows glued to your ribs, pint included.","Whisper \"forgive me\" to your pint before every sip.","You're the subject of a nature documentary. The person on your left is the narrator.","Adopt a beer mat. Name it, introduce it to people, defend its honour.","You're a medieval peasant. Card machines, lights and crisps are all witchcraft.","You're in a hostage video. You're being treated very well and you want everyone to know that.","Refer to yourself only as \"the asset\".","Your left hand has died. Carry it with dignity.","Speak only in questions. Can you manage that? Can you?","You're a ghost and you've just found out.","You're a disgraced magician. End every conversation with a failed trick.","You and the person on your right are getting divorced. Divide the crisps.","You're Father Christmas, off duty, and you've got opinions about the elves.","Give everyone you speak to a star rating out of five, with feedback.","You're a Victorian child who has never tasted flavour.","You have a butler. It's the person on your right. He's been with the family 40 years.","Moan quietly every time you sit down. Not in pain. Nobody's allowed to ask."]},
group:{t:"Everyone",s:"Loser drops 5",c:"#6fd07f",lead:"Everyone, right now:",foot:"",out:[],d:[
"Last person to put a finger on their nose loses.","Point at whoever would die first in a horror film. Most votes loses.","Silence. First to make a sound loses. Eye contact is mandatory.","Moo, quietest to loudest, round the table. Whoever bottles it loses.","Draw the person on your right in ten seconds. Worst portrait loses.","Name a cheese, no repeats, three seconds each. First to crack loses.","Swap seats in slow motion. Last one sitting loses.","Vote on the worst person to share a lifeboat with. They lose, with no right of reply.","Eyes shut. Point at the biggest liability. Most fingers loses.","Impersonate the person opposite. Least convincing loses.","Human nativity. Thirty seconds to cast and freeze. Whoever ends up as the donkey loses.","Everyone sinks at least three big gulps. Last glass back on the table loses."]}};

// How to order your pint: everyone gets a different one at every pub
const ORDERS=[
"Mumble complete nonsense for ten seconds, then finish with a perfectly clear \"...of lager, please.\"",
"Mumble. When they lean in, mumble quieter. Keep going until your foreheads nearly touch.",
"Order in a language you've just invented. A mate translates.",
"Order entirely in mime. No sounds. Include the change.",
"Whisper it like it's illegal. Check both exits.",
"Order like you're leaving a voicemail. Give your number twice. Say \"beep\".",
"Order backwards. \"Please lager of pint a.\"",
"Order like a hostage negotiator. Nobody has to get hurt. Slide the pint over slowly.",
"Say every single word as if it's a separate question.",
"Order it for your late wife. You've never been married. It's what she would have wanted.",
"Order with your mouth completely full of crisps.",
"Order into a beer mat like it's a drive-through speaker. Wait for the crackle.",
"Receive the pint like fine wine. Swirl, sniff, stare into the distance. \"Yes. That's beer.\"",
"Salute while ordering and hold it until the pint lands.",
"Sing your order to the tune of Jingle Bells.",
"Order in an accent that changes every three words. You haven't noticed.",
"Ask what the soup of the day is. Whatever they say, reply \"a pint of that\".",
"Call your pint \"the patient\". Ask how long he's got.",
"Order like a Victorian lord who has never met a working person and is finding it thrilling.",
"Order as two people sharing one coat who disagree about what you want.",
"Order like a manager making a substitution. \"I'm bringing on a lager for the last ten.\"",
"Forget the word pint. Describe it. \"Cold. Tall. Sad water. For grown-ups.\"",
"Whisper your order to a mate, who announces it to the bar like a royal herald.",
"Order normally, then apologise to the pint the whole time it's being poured.",
"Farmyard noises only, then a crystal-clear \"please\".",
"Confess at the bar. \"It has been twenty minutes since my last pint.\"",
"Order through your hand, as a ventriloquist. Your lips move loads.",
"Order like you're breaking bad news to a family.",
"Order facing completely the wrong way. Never turn round.",
"When the pint arrives, gasp and say \"look how much you've grown.\"",
"Start with total confidence, slowly run out of words, and finish by humming."
];
const ROUTE=[[-2.749607,52.703829,1],[-2.749358,52.703788],[-2.748586,52.704128],[-2.748677,52.704556],[-2.749437,52.705236],[-2.749301,52.705515,1],[-2.749471,52.705406],[-2.749789,52.706051],[-2.750379,52.706371,1],[-2.751117,52.706548],[-2.751253,52.706765],[-2.751003,52.707241],[-2.751264,52.707472,1],[-2.751718,52.708009],[-2.751923,52.707934,1],[-2.752138,52.707866],[-2.752638,52.70809],[-2.75266,52.708281,1],[-2.752853,52.707907],[-2.752751,52.707553,1],[-2.752354,52.707071],[-2.752422,52.706765],[-2.752626,52.706629,1],[-2.752819,52.706582],[-2.753443,52.706752],[-2.754068,52.706677],[-2.755532,52.706847],[-2.756076,52.706731,1],[-2.755532,52.706847,1],[-2.756076,52.706731],[-2.757279,52.706887],[-2.756644,52.707377],[-2.756712,52.707819],[-2.756247,52.708016,1],[-2.756678,52.707866],[-2.757075,52.70826],[-2.75754,52.708287,1]];

// Later stages. Stage 1 is stops 1 to 3, stage 2 is 4 to 6, stage 3 is 7 to 9, stage 4 is 10 onwards, stage 5 is the ghosts, unlocked after the last stop
const STAGES=[["Warm-up","Nobody's been arrested yet"],["Messy","Standards are slipping"],["Feral","It gets filthy. Points double."],["Criminal","No survivors. Points triple."],["Spirits","You're all dead. Everybody sinks a pint of holy water from the tap, then the devil takes over. Points times five."]];
const LATE={
"treason":{
"3": [
"Give the King's Christmas speech while desperately trying not to soil yourself. You don't make it to the end.",
"Swear allegiance to a mate's arse. Kneel, hand on heart, keep eye contact with it throughout.",
"Salute your own crotch and hum it the national anthem. Second verse if anybody claps.",
"Confess to a mate that you've been seeing his mum, for the good of the realm. He has to forgive you and call you Dad.",
"Seduce the nuclear codes out of a mate. Lap, whispering, the lot. He cracks.",
"Get searched for state secrets. A mate checks your coat, shoes and socks. He finds a crisp. Explain the crisp.",
"Launch your knob like a warship. Name it after a battle, wish it luck, smash an imaginary bottle.",
"There's a royal birth. You're in labour, a mate's the midwife, the heir is your coat. Swear throughout.",
"Offer the next table your sock as a white flag, then list your war crimes. They're all toilets.",
"Defect to a stranger's table and offer them everything you know. All you know is who's got piles.",
"Turn double agent. Agree with both sides of the next argument, then kiss both of them on the forehead.",
"Declare war on a mate's bollocks. Formal letter, read aloud, with a deadline.",
"Announce the state funeral of your dignity. Slow march to the bar. Your mates carry you if they're able.",
"Introduce your left bollock to the table as the rightful heir. The right one takes it badly.",
"Do your sex face for ten seconds. Your mates vote on which animal just died.",
"Give a mate a lap dance on behalf of the French. He has to look like he's filling in a tax return.",
"Describe your last proper shit like a football commentator. Extra time. Penalties.",
"Tell the table your three worst sexual performances, as medals. Bronze first.",
"Hump the nearest chair like it owes you money. Stop, apologise to it, buy it a crisp.",
"Tell a mate's armpit that you love it. Get close. Mean it.",
"Read your last sent text out loud in the voice of a man mid-orgasm.",
"Defect to the dogs. Hands and knees, sniff a mate's leg, cock yours at the table. Nothing comes out."
],
"4": [
"You're on trial for an affair with the King's horse. Don't deny it. Say she understood you.",
"Be hanged, drawn and quartered. You narrate each organ as it comes out. Save the bollocks for last.",
"Fake an orgasm to the national anthem at your own table. Start quiet. Finish with a salute.",
"Marry your arse to a bar stool. Vows, first kiss, a mate objects.",
"Hold a press conference and apologise to the nation for what you did to that toilet. Take questions. Blame a mate.",
"Crown yourself King of Shropshire. Pants for a crown. First decree: your mates bow to your crotch until the next pub.",
"Beg the next table for asylum. Your mates have done things to you. Be specific and disgusting.",
"Get interrogated by two mates for sixty seconds about where the microfilm is. Crack. It's up your arse.",
"Betray every mate at once. One filthy invented secret each, read out like the shipping forecast.",
"Write your last will on a beer mat. Leave your pants to a bloke on the next table and read him his bit.",
"Attempt regime change on your trousers. Belt off, waistband to your nipples, rule until the next pub.",
"Your knob has applied for independence. Do both sides of the negotiation. It wants fishing rights.",
"Plead insanity. Make your case to a stranger using only the words \"moist\", \"Your Honour\" and \"Greggs\".",
"Smuggle a beer mat out of the pub between your arse cheeks, clothes on. Declare it at the door. Hand it back.",
"Your arse has been elected Prime Minister. It gives its first speech now. You do the voice.",
"Name your knob, your bollocks and your arsehole after the last three kings. Introduce the family.",
"Full orgasm. Your table. Shout \"FOR ENGLAND\" at the end.",
"Tell the filthiest thing you've ever done. If your mates have heard it, tell a worse one.",
"Ride a mate round the table like a stolen horse. You're both naked in this story. Say so.",
"Ring a mate who bottled tonight. Breathe heavily. Whisper \"traitor\". Hang up.",
"Give birth to your pint. Legs up, screaming, mates holding your hands. It's got your eyes.",
"Dirty talk to a kebab that isn't here yet. Tell it exactly what's going to happen.",
"Get spanked with a beer mat by the mate you've wronged most. Six of the best. Say \"thank you, Your Majesty\".",
"Act out losing your virginity using two crisps. Real running time.",
"Make love to the pub carpet with your eyes only. Finish. Light an imaginary fag.",
"Every mate gets one question about your knob. You have to answer under oath.",
"T-shirt over your head, belly out. It's the new king's face. It has a lot to say, and it's all filth.",
"Forehead to forehead with a mate. Whisper the most disgusting sentence you can build. First to laugh is the traitor."
],
"5": [
"You're a traitor who was executed in this town in 1283 and you're still livid. Haunt the next table. Ask what year it is.",
"Sign your soul over to Satan on a beer mat. Read the small print out loud. It's all about your arse.",
"Your severed head's still talking. A mate holds it by the hair while you curse everyone's bollocks in turn.",
"Raise an army of the dead against Telford. Recruit three strangers. One has to say yes.",
"Grass the devil up to God. On your knees, out loud, including what he made you do with the pint glass.",
"Satan's sacked you. Beg for your job back and list the depraved things you did for that man.",
"Possess a mate. He says whatever you whisper in his ear, to whoever's nearest. Make it filthy, and about yourself.",
"Get exorcised. Your mates chant. The demon's in your bollocks and it won't go quietly.",
"You died on the job. Show us the position. Now haunt it.",
"Your ghost can only speak in sex noises. Order a tap water.",
"Hell's got a dress code. Pants outside your trousers until closing.",
"The devil wants a sacrifice. Offer him a mate's knob and make the sales pitch."
]
},
"girl": {
"3": [
"tell her you've been told you kiss like a Dyson. Let that sit. Offer no clarification.",
"ask if she wants to see something massive. Show her your overdraft.",
"say \"I'm not wearing any underwear.\" Pause. \"I had an accident.\" Walk off stiffly.",
"tell her you last a solid ninety seconds, including the apology.",
"say \"my doctor says it's not contagious any more\" and go in for the handshake.",
"tell her you had a dream about her. You were both otters. It ended badly for you.",
"introduce yourself as the reason they had to change the carpet in here.",
"tell her your safe word is \"Telford\" and that you say it a lot, mostly on your own.",
"say \"I should warn you, I'm a lot of man\", then burp a full sentence.",
"tell her you've got two kidneys, one testicle and a Clubcard, and she can have her pick.",
"ask if she believes in love at first sight, or if you should walk past again without the limp.",
"tell her your nan's outside in the car with the engine running, so she'll need to decide quickly.",
"say \"I've got two tickets to paradise.\" Produce two beer mats. \"It's in Oswestry.\"",
"tell her you're between wives, jobs and trousers."
],
"4": [
"announce that you're hung like a Shetland pony. Same height. Same smell.",
"tell her you're a grower, a shower and, after tonight, a crier.",
"say \"I'd ruin your life, your credit score and your mum's bathroom.\" Bow.",
"ask her to be a character witness. Explain that the goose started it.",
"tell her you're banned from every Greggs in Shropshire. Look at the floor. \"I was hungry and I was naked.\"",
"confess that you've wet yourself a bit. Point out it's mostly beer. Ask if that changes anything.",
"propose. Full knee, onion ring. When she says no, ask for written feedback.",
"tell her you're wanted in Wales. Refuse to say what for. Whisper \"livestock\".",
"say \"I've had complaints, but never twice from the same person\", and salute.",
"say your therapist told you to stop doing this. Do it anyway. Cry a bit.",
"tell her you've been described in court as \"a nuisance with lovely eyes\".",
"ask her to hold your phone while you're sick. Come back in four seconds. \"False alarm. Marry me.\"",
"tell her your browser history's been read out at two separate family funerals."
],
"5": [
"tell her you died at stop nine and only she can see you. Get upset when she talks to you normally.",
"offer her your soul. Let her haggle you down to a Twix. Shake on it and weep.",
"say you've been sent from Hell with a message. Forget the message. Ask if she's got a pen.",
"tell her you're the ghost of your own Christmas future, this is how it turns out, and to save herself.",
"ask her to perform an exorcism. What's in you is Greggs, and it wants out.",
"tell her the Devil described you as \"a bit much in bed\" and ask if she'd like to see the complaint.",
"say you're cursed to tell the truth until sunrise. Tell her three disgusting things about yourself that she didn't need to know.",
"tell her you haunt a disabled toilet in Wem and she's welcome any time."
]
},
"stranger": {
"3": [
"ask them to smell you and give you an honest mark out of ten. Dispute it.",
"tell them, in confidence, exactly how your last poo went. Use your hands.",
"ask if they're also here for the vasectomy.",
"hand them a napkin and say \"we got your results back.\" Shake your head slowly.",
"lean in, say \"they've found the freezer\", and leave quickly.",
"introduce your mate as your parole officer. Ask him if you're allowed another drink.",
"tell them your mate's just come out of a coma and thinks it's 2009. Your mate has to keep it up.",
"ask if they'd mind checking your back for something. Refuse to say what. Thank them for their bravery.",
"ask if they'd be willing to swap lives. Read them the terms. Mention the rash.",
"tell them you're a hygiene inspector and you've just failed yourself.",
"ask them to settle whether your nipples are level. They may decline. Take it badly.",
"thank them for the kidney. Pat your side. \"Going strong.\""
],
"4": [
"confess to a crime so stupid they couldn't possibly report it. Full remorse. Ask them to pray for the pedalo.",
"whisper \"if anyone asks, I was with you all night\" and wink with your entire face.",
"get arrested. Two mates cuff you with a scarf, read you your rights and march you out while you shout \"tell my wife I buried it\".",
"tell them you're being extradited to Telford at dawn and this is your last night as a free man.",
"ask them to hide you. When they ask who from, look at your own mate and start running on the spot.",
"offer them first refusal on your kidney. Haggle. Let them walk away.",
"deliver a eulogy for your own dignity. Time of death: whenever you walked in.",
"show them a photo of your mate and ask if they've seen this man's trousers. They're evidence.",
"tell them the baby's theirs. Point at a mate.",
"offer to sell them your alibi. It's Tuesday, it's Wrexham, and it's watertight.",
"tell them you've escaped, that it's lovely out here, and ask what year it is.",
"ask if they've been charged with anything tonight or if they're still deciding."
],
"5": [
"break it to them that they've been dead since 1987 and you're here to help them cross over. Be gentle. Point at the fire exit.",
"sell them your mate's soul. Get a signature on a beer mat. He's theirs until closing.",
"ask them to hold your hand while you pass over. Die, properly. Come back for your coat.",
"introduce yourself as the ghost of a Victorian pervert who was barred from here in 1874 and would like that reviewed.",
"beg them to call a priest for what's about to happen in the gents. Walk in slowly. Look back once.",
"swear them in as a demon. Give them a name, a department and a line manager."
]
},
"feral": {
"3": [
"Fart on demand. You've got until the next pub. It must be witnessed.",
"Wear your pants on your head for a whole pub. Remove them in a cubicle, like a gentleman.",
"The group draws you a full set of eyebrows and a moustache. You are now Kevin.",
"Read your last five internet searches out loud, in order, or neck what you're holding.",
"Twerk against the fruit machine until it pays out or somebody pays you to stop.",
"Phone a mate who isn't here and perform thirty seconds of the noises they never wanted to hear.",
"Everyone puts one splash of their drink in a glass. You finish it and review it like a wine critic.",
"Describe your most disgusting ever hangover, in detail, while eating crisps.",
"Do an impression of your own conception. The sound only.",
"Let the person opposite feed you crisps like a baby bird. Full noises.",
"Rank everyone in the group by how bad they smell. Get close. Do the research.",
"Drink the next third of your pint with a straw, on your knees, as a calf."
],
"4": [
"Swap pants with a mate. The actual pants. Cubicle, handover, never speak of it again.",
"Eat a pickled egg with full erotic commentary. Maintain eye contact with the person opposite.",
"Drink your next half out of a mate's shoe. The group picks the mate. Thank the foot.",
"Confess the worst thing you've ever done in somebody else's bathroom. Full detail. No mercy.",
"Mugshots. Everyone holds up a beer mat with the crime they're most likely to commit. Yours gets passed round the table and signed by strangers as witnesses.",
"Stand trial for everything you've done tonight. Plead guilty to all of it, on your knees, in tears.",
"The group writes one word on your arse in eyeliner, in the gents. You find out what it says tomorrow.",
"The group sends one text from your phone. Anyone except an ex or your boss. You don't get to see it first.",
"Tell the table your worst sexual failure as a bedtime story. Do the voices. No names.",
"Everyone gets one question about your body. You answer all of them truthfully.",
"Put your socks on your hands. They're puppets, they're married, and it's going badly in the bedroom.",
"The group picks an item of your clothing. It goes on the person who smells worst until closing."
],
"5": [
"Hold a séance for your last solid poo. Summon it. Ask what it wants. Make peace.",
"The group exorcises you. Thrashing, screaming, tap water for holy water. Whatever comes out of you has a Telford accent.",
"Swear an oath to Satan on a bag of pork scratchings. He replies through the mate opposite, and he's disappointed.",
"Human sacrifice. You're laid out on everyone's coats while the group chants your worst secret.",
"Perform a possessed lap dance for an empty chair. The chair leaves first.",
"Read out your last will and testament. Leave something filthy to every single person here.",
"Ring your own phone and leave a voicemail from beyond the grave confessing what you did tonight. It gets played to everyone tomorrow.",
"The group invents a depraved legend about you. Tell it to a stranger as fact. It's true now."
]
},
"curse": {
"3": [
"Everything you drink gives you loud, private pleasure. Don't hold back.",
"You've got a raging case of the shits. You haven't, but walk like it. Every single time.",
"Make a fart noise with your mouth whenever you sit, bend or stand. Never acknowledge it.",
"You're convinced you're enormously well endowed and it's ruining your life. Sit accordingly.",
"You're a sex-ed teacher. Every answer you give comes with a frank follow-up and a diagram."
],
"4": [
"You're on the run. Duck when the door opens. Give a different name every time you're asked.",
"You're a Victorian pervert and somebody has just shown you an ankle.",
"You're a getaway driver with no car. Do the noises, hold the wheel, take the corners.",
"You've been possessed by somebody's filthy nan. She fancies everybody and she's done being polite.",
"Whenever anybody laughs, announce what's in your pants in the voice of an auctioneer."
],
"5": [
"You're dead. Nobody can hear you unless you rattle something first.",
"You're possessed by a demon who is extremely horny for furniture.",
"Your bowels are haunted. Narrate the haunting.",
"You're Satan on annual leave. You won't talk shop, but you will judge.",
"You've got unfinished business with everybody here. Moan about it, and make it filthy."
]
},
"group": {
"3": [
"Make the worst noise your body can produce. Quietest loses.",
"Most embarrassing place you've ever been sick. Cleanest story loses.",
"Pull the most revolting face you've got. Hold it for ten seconds. First to look human loses.",
"Your most shameful romantic failure, one each. Whoever sounds the most successful loses."
],
"4": [
"Police line-up. Against the wall, now. Ask a stranger who looks guiltiest. They lose.",
"Confess the one thing that would get you thrown out of Christmas dinner. Tamest loses.",
"Fake it at the table, one after another, over a single crisp. Least convincing loses.",
"You've got sixty seconds to plan a heist on the crisps. Whoever gets the worst job loses. Do not do the heist."
],
"5": [
"Séance. Hands on the table, eyes shut. Ask the spirits who shat themselves most recently. First to laugh loses.",
"Judgment Day. Confess the sin that gets you into Hell. Whoever would be turned away loses.",
"Everybody dies at once, as horribly as possible. Least convincing corpse loses.",
"Vote on who even the Devil would send back. They lose.",
"Chant each other's names backwards, louder and louder. First to crack loses."
]
},
"bloke": {
"3": [
"tell him you'd let him park wherever he likes. Look horrified at what you just said.",
"ask if he wants to see your tool collection. It's one Allen key. It's from a wardrobe.",
"say \"I don't normally go for men with their own teeth\" and look him up and down.",
"tell him you've been practising on a pillow, and the pillow left you.",
"ask him to be the big spoon, the little spoon or the ladle. Explain none of it.",
"say \"I'm all man\", flex, and let out the smallest fart you can manage.",
"tell him he's making you question everything, starting with your mortgage.",
"ask if he'd rate your bum out of ten. Demand a recount.",
"tell him you've named your sourdough after him. You met him nine seconds ago.",
"ask him to guess your weight. Then ask if he fancies lifting it."
],
"4": [
"tell him you'd ruin him, him and his no-claims bonus.",
"drop something, bend over to get it, and put your back out. Ask him to call somebody.",
"tell him you've got handcuffs, a warrant and a Travelodge booked under the name of Clive.",
"propose with a hula hoop crisp. If he says yes, you're engaged until closing.",
"say \"I'm wanted for crimes of passion.\" Hold his gaze. \"And for shoplifting a ham.\"",
"tell him you'd do things to him that would void the warranty.",
"tell him you'd leave your wife for him. You haven't got a wife. You'd get one, just to leave her.",
"read him a love poem you've written on a napkin. It must rhyme \"thighs\" with \"meat and potato pies\".",
"tell him he's the reason they've put the sprinklers on standby.",
"ask his mates for his hand in marriage. Offer them a goat and your Nectar points."
],
"5": [
"tell him you've been dead for 200 years and he's the first man you've fancied since the Napoleonic Wars.",
"offer him your immortal soul for one slow dance. He leads. You weep.",
"say you're an incubus, but part-time, and mostly admin.",
"ask him to be buried next to you. You've got a plot picked out by the Harlescott Tesco.",
"tell him the voices picked him. Then argue with the voices about it."
]
}
};
const ORDERS3=[
"Order while bursting for a wee. Legs crossed. Get more desperate with every word.",
"Order with a mate standing behind you doing your arms.",
"Order, but burp the last word. \"Pardon my French.\"",
"Order in a wildly seductive voice. To the pump, never the staff.",
"Order like your last pint just dumped you.",
"Order, then ask if it comes in a bucket. Be crushed.",
"Order on your knees with only your eyes showing above the bar.",
"Order in slow motion, including the reach for your card.",
"Order like a man who's had a terrible accident in his trousers and is styling it out.",
"Order with your T-shirt pulled over your head. You're a ghost. You're thirsty.",
"Moan softly while it's being poured. Stop dead if anybody looks.",
"Order in rhyming couplets. If you can't find the rhyme, use \"bollocks\".",
"Order in grunts. A mate translates and gets it slightly wrong.",
"Order as a horse. Stamp once per pint. A mate gives you a sugar lump after.",
"Order with your trousers round your ankles. Long shirt or boxers up, obviously.",
"Order, then ask if they do it in a baby's bottle.",
"Order like you're trying not to finish.",
"Order while a mate combs your hair and tells you you're special.",
"Order with one arm inside your T-shirt, stroking your own nipple. Blame the cold.",
"Order as a sexy nature documentary about yourself approaching the bar.",
"Order on one leg, sweating, like the building's rigged to blow."
];
const ORDERS4=[
"Ask if Stella's working tonight. Whisper it. Check over both shoulders. Pay like it's evidence.",
"Order like it's your first day out of prison. Weep at the choice.",
"Take one sip, gasp \"that's better than sex\", then turn to your mates. \"So I'm told.\"",
"Order, then loudly dedicate the pint to a body part of your choosing.",
"Order by describing the worst night of your life. This pint is how it ends.",
"Mumble filth that isn't filth. \"Moist. Flange. Gusset. And a pint, please.\"",
"Order with your pants on your head. If anyone asks, it's a medical hat.",
"Order as your own lawyer. \"My client would like a lager and denies everything.\"",
"Order in full sobs. Refuse all comfort. Thumbs up when it lands.",
"Order while a mate frisks you. Keep your hands on the bar.",
"Announce that you're pregnant, pat the beer belly, and order one for the father.",
"Ask the pint for consent before the first sip. Wait. Nod respectfully.",
"Order one pint \"for me\" and tap water \"for the hostage\". Point at a mate.",
"Order in the voice your knob would have. It's shy.",
"Order with a beer mat clenched between your arse cheeks. Don't drop it. Don't explain it.",
"Order like you're confessing to a murder. The body's in the gents.",
"Order as a baby. One word. Point. Cry if it takes too long.",
"Order with your T-shirt tucked into your pants and your pants pulled up to your tits.",
"Order, take the pint, tell it \"Daddy's home\", and walk off without blinking.",
"Order in dirty talk, but only about crisps.",
"Order like you've just been released back into the wild. Sniff everything."
];
DECKS.order={t:"Order like this",c:"#ffbe1a",lead:"",foot:"Tell them the real order at the end, and tip if they play along.",out:[["Did it",15],["Bottled it",-10]],d:ORDERS};LATE.order={3:ORDERS3,4:ORDERS4,5:ORDERS4};
/* 50 points buys one. No extra booze from stop 7 on, one shot each all night, and nobody gets it twice in one pub */
DECKS.nom={t:"You've been nominated",c:"#53c7ef",lead:"",foot:"",out:[["Done it",5],["Refused",-20]],d:[]};
const NOMS={neck:["Neck your pint","Neck the rest of your pint. Everybody counts."],shot:["Do a shot","Do a shot. Whoever nominated you picks it and pays for it."],water:["Neck a pint of water","Neck a pint of water. The whole table chants until it's gone."],coat:["Be my butler","You're the butler until the next pub. Carry the coats, answer only to \"Jeeves\"."],worst:["Worst treason going",""]};
/* secret job. Wind up your own mates, never strangers or staff */
const SAB={
"2": [
"Start a proper argument about whether a Jaffa Cake is a biscuit. Pick the opposite side to whoever speaks first. Never back down.",
"Tell two mates, separately, that the other one said they're tight with rounds. Deny it when they compare notes.",
"Disagree with everything one mate says. Everything. Including his own name.",
"Correct everybody's grammar. Get it wrong. Get angry when they correct you.",
"Insist it's someone else's round. Keep a fake list. Wave your phone at people.",
"Get two mates arguing about who's the better driver. Agree with both of them, in private.",
"Keep telling everyone they've got the pub order wrong. Demand a vote. Contest the result."
],
"3": [
"Tell a mate that everybody's been talking about his breath. When he asks who, look at someone else and wince.",
"Rank the group from most to least fit, out loud, and refuse to explain it. Move people down when they complain.",
"Start a row over who'd die first in a zombie apocalypse. Name names. Cite their knees.",
"Tell the table one of them has shat himself. Don't say who. Lead the investigation.",
"Pick a mate and take his side in everything, so aggressively that it makes him look worse.",
"Steal one thing off the table every ten minutes and blame the same bloke each time. Give it all back later.",
"Announce that you know what somebody did in Magaluf. Nobody's been to Magaluf. Hold the line."
],
"4": [
"Demand an apology from the whole group. Don't say what for. \"You know what you did, you absolute bollocks.\"",
"Get two mates arguing about who's got the bigger knob. Appoint yourself referee. Call for evidence, then rule it inadmissible.",
"Fall out with your own best mate over something he did in your dream. It involved your mum and a pedalo.",
"Tell everyone, one by one, that they're your favourite. Then get them all in one place and let it come out.",
"Accuse a mate of farting every two minutes, whether or not he has. Build a case. Produce witnesses.",
"Try to get someone voted out of the group. Full campaign speech. Swap targets if it starts working.",
"Loudly accuse somebody else of being the saboteur. Bring fake evidence. Cry if you're not believed."
]
};
/* pubs that aren't in the original twelve, and tonight's order. Numbers are BASE. Settings can change it */
const EXTRA={cf:["The Cross Foxes",60,-2.746445,52.704305,"#e2703a","heads","You're a fox that's just been told off. Sulk, then steal a chip."]},TONIGHT="0,cf,1,2,3,4,5,6,7,8,9,11";
/* the slowest pint in one pub gets punished. pub is a BASE number, so it still works if the route changes */
DECKS.shoe={t:"Slowest pint",c:"#ffbe1a",lead:"",foot:"",out:[["Drank from it",10],["Refused",-20]],d:[]};
const SHOE={pub:"2",warn:"Slowest pint in here drinks from Joe Walmsley's shoe.",text:"Slowest pint in the Nags. Your first drink in the next pub comes out of Joe Walmsley's shoe. If you are Joe Walmsley, it's still your shoe."};
/* the calm down reminder. stops: which stop numbers it goes off at by itself. Anyone can also send one from the Crew tab */
const CALM={stops:[5,8,11],list:["Everyone gets a pint of water. Finish it.","Eat something. Crisps count, just about.","Keep the noise down and be sound to the staff.","If someone's had enough, they've had enough. Get them home, no grief."]};
