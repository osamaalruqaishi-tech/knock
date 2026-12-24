// Apps to limit, activities and their content. Colours and pictures are our own, not the companies' logos.
const APPS=[
 ['instagram','Instagram','#d12d74','https://www.instagram.com/','cam'],
 ['tiktok','TikTok','#191a22','https://www.tiktok.com/','note'],
 ['snapchat','Snapchat','#ffe92e','https://www.snapchat.com/','ghost','#35102e'],
 ['youtube','YouTube','#e02020','https://www.youtube.com/','play'],
 ['x','X','#3b4654','https://x.com/','X'],
 ['facebook','Facebook','#1767d8','https://www.facebook.com/','f'],
 ['threads','Threads','#5a5560','https://www.threads.com/','@'],
 ['reddit','Reddit','#e8500f','https://www.reddit.com/','r'],
 ['telegram','Telegram','#1f8fcb','','plane'],
 ['whatsapp','WhatsApp','#12894a','','chat'],
 ['pinterest','Pinterest','#b0121f','https://www.pinterest.com/','p'],
 ['discord','Discord','#5560e0','','chat'],
 ['twitch','Twitch','#8546e8','https://www.twitch.tv/','play'],
 ['linkedin','LinkedIn','#0b5c9e','https://www.linkedin.com/','in']
];
const OWN_COLORS=['#0f7c80','#94542a','#6a3fa0','#2f6b34'];
const ICONS={
 cam:'<rect x="3" y="6" width="18" height="14" rx="4"/><circle cx="12" cy="13" r="4"/><path d="M8 6l1.500-2h5L16 6"/>',
 note:'<circle cx="8" cy="17" r="3.500"/><path d="M11.500 17V4c1 3 3 4.500 6 5"/>',
 ghost:'<path d="M5 20V11a7 7 0 0 1 14 0v9l-2.500-2-2.200 2-2.300-2-2.300 2-2.200-2z"/><path d="M9.500 11v1M14.500 11v1"/>',
 play:'<path d="M7 4.500v15l12-7.500z"/>',
 plane:'<path d="M3 11.500L21 4l-4 16-5-5zM12 15l9-11"/>',
 chat:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>'
};
// id, name, what happens
const ACTS=[
 ['breathe','Breathe','Four slow breaths, about 30 seconds'],
 ['reason','Say why','Write what you want to do in the app'],
 ['read','Read a short story','A true story and one question'],
 ['trivia','Quiz','Three general knowledge questions'],
 ['maths','Quick maths','Three sums in your head'],
 ['memory','Memory','Repeat a pattern of colours'],
 ['word','Word puzzle','Put the letters in order'],
 ['move','Move','Squats, stretches or a short walk'],
 ['real','Real life first','Drink water, tidy up, text family'],
 ['good','One good thing','Write one good thing about today']
];
const MOVES=['Do 10 squats.','Stand up and stretch your arms to the ceiling.','Do 10 push-ups, on the floor or against a wall.','Walk to another room and back.','Roll your shoulders and turn your neck slowly to each side.','March on the spot.'];
const REAL=['Drink a glass of water.','Put away three things that are out of place.','Send a kind message to someone in your family.','Look out of a window at the furthest thing you can see.','Do one small job you have been putting off.','Open a window or step outside for some air.'];
const WORDS=[['PLANET','Something that goes around a star'],['BRIDGE','It takes a road over water'],['WINTER','The cold season'],['GARDEN','Plants grow here'],['SILVER','A metal, or second place'],['ORANGE','A fruit and a colour'],['CAMERA','It takes pictures'],['ISLAND','Land with water all around'],['DOCTOR','You see one when you are ill'],['PENCIL','You can rub out what it writes'],['DESERT','A very dry place'],['MARKET','Many sellers in one place'],['FATHER','A parent'],['ROCKET','It flies to space'],['COFFEE','A morning drink for many people'],['MIRROR','You see yourself in it'],['FOREST','Many trees together'],['TICKET','You need one to get in'],['SPRING','The season after winter'],['CASTLE','A king might live here'],['WINDOW','Light comes in through it'],['BUTTER','You put it on bread'],['ENGINE','It makes a car move'],['FRIEND','Someone you like and trust']];
// question, right answer, two wrong answers
const TRIVIA=[
 ['Which planet is closest to the Sun?','Mercury','Venus','Mars'],
 ['How many hearts does an octopus have?','Three','One','Two'],
 ['What is the largest ocean?','The Pacific','The Atlantic','The Indian'],
 ['Which metal is liquid at room temperature?','Mercury','Lead','Tin'],
 ['How many bones does an adult human usually have?','206','156','306'],
 ['What is the capital of Australia?','Canberra','Sydney','Melbourne'],
 ['Which gas do plants take in to make food?','Carbon dioxide','Oxygen','Nitrogen'],
 ['Who painted the Mona Lisa?','Leonardo da Vinci','Michelangelo','Raphael'],
 ['What is the hardest natural material?','Diamond','Iron','Granite'],
 ['How many sides does a hexagon have?','Six','Five','Eight'],
 ['Which country has the city of Marrakesh?','Morocco','Egypt','Tunisia'],
 ['What is the fastest land animal?','The cheetah','The lion','The horse'],
 ['In which year did people first walk on the Moon?','1969','1959','1979'],
 ['What is the largest organ of the human body?','The skin','The liver','The brain'],
 ['Which is the smallest prime number?','2','1','3'],
 ['What do bees collect to make honey?','Nectar','Water','Leaves'],
 ['Which language has the most native speakers?','Mandarin Chinese','English','Spanish'],
 ['What is the longest bone in the body?','The thigh bone','The upper arm bone','The shin bone'],
 ['Which planet has the most visible rings?','Saturn','Mars','Mercury'],
 ['What is the main ingredient of hummus?','Chickpeas','Lentils','Beans'],
 ['How long does light from the Sun take to reach us?','About 8 minutes','About 8 seconds','About 8 hours'],
 ['Which continent has the most countries?','Africa','Europe','Asia'],
 ['What does a thermometer measure?','Temperature','Pressure','Speed'],
 ['Which bird can fly backwards?','The hummingbird','The eagle','The owl'],
 ['What is the chemical symbol for gold?','Au','Go','Ag'],
 ['How many players from one team are on a football pitch?','11','10','9'],
 ['Which country gave the Statue of Liberty to the USA?','France','Britain','Spain']
];
// title, text, question, right answer, two wrong answers
const READS=[
 ['The endless page','In 2006 a designer called Aza Raskin created infinite scroll, which loads new posts before you reach the bottom of a page. He wanted to save people from clicking "next". Later he said he regretted it. A page with no end never gives your brain a moment to stop.','Why did he regret it?','There is no natural moment to stop','It was too slow','Nobody used it'],
 ['Blue blood','An octopus has three hearts and blue blood. Two hearts push blood through the gills and one sends it around the body. That one stops beating when the octopus swims, which is one reason it often prefers to crawl.','What happens when an octopus swims?','One heart stops beating','Its blood turns red','It cannot see'],
 ['A day longer than a year','Venus turns so slowly that one full spin takes about 243 Earth days. It needs only about 225 Earth days to go around the Sun. So one spin of Venus lasts longer than its year.','Which takes longer on Venus?','One full spin','One trip around the Sun','They are equal'],
 ['A glue that failed','In 1968 Spencer Silver tried to make a very strong glue and made a very weak one. Years later his colleague Art Fry was annoyed that bookmarks kept falling out of his song book. He tried the weak glue on them, and the sticky note was born.','What was wrong with the first glue?','It was too weak','It was too strong','It smelled bad'],
 ['Seven minutes','In Tokyo, cleaning teams have about seven minutes to prepare a whole high-speed train. They collect rubbish, wipe the tables and turn every seat to face the new direction before the next passengers get on.','What do they do to the seats?','Turn them around','Replace them','Wash them'],
 ['The useful tower','The Eiffel Tower was built for a fair in 1889 and was meant to stand for only twenty years. It was saved partly because its height made it a good place for radio antennas. In hot weather the iron expands and the tower grows by several centimetres.','What helped to save the tower?','Radio antennas','Hot weather','A new fair'],
 ['Water without a pump','For centuries, villages in Oman have shared water through channels called aflaj. The water moves by gravity alone. Each family gets water for a fixed time, which was once measured by the sun and the stars.','What moves the water?','Gravity','Electric pumps','Animals'],
 ['Whistled words','On La Gomera, one of the Canary Islands, people can talk by whistling across deep valleys. When telephones arrived, the whistled language nearly disappeared. Since 1999 children on the island have learned it at school.','What nearly ended the language?','The telephone','The valleys','The schools'],
 ['The white bear','Polar bears look white, but their skin is black and their hair has no colour. Each hair is clear and partly hollow. Light bounces off it in every direction, and our eyes see white.','What colour is their skin?','Black','White','Grey'],
 ['Part of you stays behind','When you switch from one task to another, part of your mind keeps thinking about the first one. The researcher Sophie Leroy calls this attention residue. A quick look at your phone can cost more than the seconds it takes.','What stays behind when you switch?','Part of your attention','Your memory','Your energy'],
 ['How long a habit takes','People say a habit takes 21 days. A London study in 2009 found an average of 66 days, with a range from 18 to 254. Missing one day made almost no difference to the result.','What happened if someone missed a day?','Almost nothing','They had to start again','The habit was lost'],
 ['Mould and medicine','In 1928 Alexander Fleming came back from a holiday and found mould in one of his dishes. The bacteria around it had disappeared. The mould was making a substance he named penicillin.','What had disappeared?','Bacteria near the mould','The dishes','His notes'],
 ['Warm sand','The temperature of the sand decides whether young green turtles are male or female. Warmer sand produces more females. Scientists worry that rising temperatures could leave some beaches with very few males.','What does warmer sand produce?','More females','More males','More eggs'],
 ['A wall you cannot see','Many people believe you can see the Great Wall of China from the Moon. You cannot. The wall is very long but only a few metres wide, and its colour is similar to the land around it.','Why is it hard to see?','It is narrow','It is short','It is under trees']
];
// Links that open the installed app itself. Used in the Home Screen app, where web links stay inside Knock.
const SCHEMES={instagram:'instagram://app',tiktok:'snssdk1233://',snapchat:'snapchat://',youtube:'youtube://',x:'twitter://',facebook:'fb://',threads:'barcelona://',reddit:'reddit://',telegram:'tg://',whatsapp:'whatsapp://',pinterest:'pinterest://',discord:'discord://',twitch:'twitch://',linkedin:'linkedin://'};
