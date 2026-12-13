// В каждой теме есть группа для «Лишнего слова», загадки и растущие фразы.
const gameTopics={
 "backpack":{
  rule:"Это школьные принадлежности.",other:"animals",
  group:["book","pen","pencil","eraser","sharpener","glue","scissors","marker","crayon","folder"],
  riddles:[
   ["book","Open me.","I have pages.","Read a story."],
   ["pencil","Hold me.","I can draw.","You can sharpen me."],
   ["eraser","I am small.","You make a mistake.","I rub it out."],
   ["scissors","I have two handles.","I open and close.","I cut paper."],
   ["glue","I am sticky.","Put me on paper.","I hold things together."],
   ["lunchbox","I go to school.","I hold your sandwich.","Open me at lunch."]
  ],
  snow:[
   ["I have","I have a pencil","I have a pencil in my bag"],
   ["My bag is","My bag is blue","My bag is blue and red"],
   ["We like","We like our books","We like our books very much"],
   ["She has","She has a lunchbox","She has a lunchbox and a pen"],
   ["My scissors are","My scissors are in my bag","My scissors are in my bag today"]
  ]
 },
 "school":{
  rule:"Это можно увидеть в классе.",other:"animals",
  group:["desk","chair","ruler","notebook","board","window","door","paper","computer"],
  riddles:[
   ["teacher","I work at school.","I help you learn.","I give you homework."],
   ["desk","I have legs.","I cannot walk.","You sit at me in class."],
   ["ruler","I am long.","I have numbers.","I help you draw straight lines."],
   ["window","I am in a wall.","I am made of glass.","Look through me at the sky."],
   ["notebook","I have pages.","You take me to class.","Write your lessons in me."],
   ["board","I am big.","I am on the wall.","The teacher writes on me."]
  ],
  snow:[
   ["My teacher is","My teacher is kind","My teacher is kind and funny"],
   ["The pupils are","The pupils are ready","The pupils are ready for school"],
   ["I like","I like English","I like English at school"],
   ["He has","He has a notebook","He has a notebook on his desk"],
   ["We read","We read a story","We read a story in class"]
  ]
 },
 "animals":{
  rule:"Это животные.",other:"professions",
  group:["cat","dog","rabbit","horse","cow","pig","duck","mouse","lion","tiger","bear","elephant","monkey","frog","sheep","goat","snake","bee"],
  riddles:[
   ["elephant","I am big.","I have two big ears.","I have a long trunk."],
   ["bee","I am small.","I fly from flower to flower.","I make honey."],
   ["snake","I have no legs.","I am long.","I can hiss."],
   ["frog","I live near water.","I jump.","I say ribbit."],
   ["cow","I eat grass.","I give milk.","I say moo."],
   ["tiger","I am a big cat.","I am orange.","I have black stripes."]
  ],
  snow:[
   ["I see","I see a monkey","I see a monkey in a tree"],
   ["The ducks are","The ducks are swimming","The ducks are swimming in the lake"],
   ["A rabbit has","A rabbit has long ears","A rabbit has long ears and a tail"],
   ["My cat likes","My cat likes to sleep","My cat likes to sleep on my bed"],
   ["The tiger is","The tiger is big","The tiger is big and strong"]
  ]
 },
 "family":{
  rule:"Это родственники.",other:"food",
  group:["mother","father","sister","brother","grandmother","grandfather","aunt","uncle","cousin","parents","son","daughter"],
  riddles:[
   ["brother","I am a boy.","My mum is your mum.","We are her children."],
   ["aunt","I am a woman.","I am your dad’s sister.","I am not your mum."],
   ["uncle","I am a man.","Your mum is my sister.","I am not your dad."],
   ["grandfather","I am a man.","I am your dad’s dad.","You are my grandchild."],
   ["grandmother","I am a woman.","I am your mum’s mum.","You are my grandchild."],
   ["cousin","We are family.","My mum is your aunt.","We have the same grandma."]
  ],
  snow:[
   ["She is","She is my sister","She is my sister and my friend"],
   ["My cousins are","My cousins are here","My cousins are here with us"],
   ["I have","I have a brother","I have a brother and a sister"],
   ["Grandpa likes","Grandpa likes to read","Grandpa likes to read to me"],
   ["We play","We play a game","We play a game with Dad"]
  ]
 },
 "home":{
  rule:"Эти вещи можно найти дома.",other:"professions",
  group:["bed","table","sofa","lamp","cup","plate","clock","mirror","shelf","carpet","blanket"],
  riddles:[
   ["clock","I have a face.","I have two hands.","I tell you the time."],
   ["mirror","Look at me.","I can show your face.","Smile and I smile too."],
   ["bed","I am in the bedroom.","I have a pillow.","You sleep in me."],
   ["lamp","It is dark.","Turn me on.","Now you can see."],
   ["key","I am small.","I fit in your hand.","I open a door."],
   ["kitchen","I am a room.","You can find a fridge here.","We cook here."]
  ],
  snow:[
   ["The lamp is","The lamp is on my desk","The lamp is on my desk too"],
   ["We have","We have a sofa","We have a sofa in our room"],
   ["The cups are","The cups are on the shelf","The cups are on the shelf now"],
   ["I like","I like my room","I like my room very much"],
   ["Dad has","Dad has a key","Dad has a key in his hand"]
  ]
 },
 "food":{
  rule:"Это можно съесть или выпить.",other:"professions",
  group:["apple","banana","orange","bread","milk","water","egg","cheese","cake","juice","pear","grape","lemon","carrot","potato","tomato","rice","soup","meat","butter"],
  riddles:[
   ["carrot","I grow in the ground.","I am orange.","Rabbits like me."],
   ["milk","I am a drink.","I am white.","I can come from a cow."],
   ["lemon","I am yellow.","I am a fruit.","I taste sour."],
   ["egg","I come from a hen.","I have a shell.","I am yellow inside."],
   ["banana","I am a fruit.","I am long and yellow.","Peel me before you eat me."],
   ["soup","I am often hot.","I come in a bowl.","Eat me with a spoon."]
  ],
  snow:[
   ["I like","I like apples","I like apples and bananas"],
   ["The soup is","The soup is hot","The soup is hot and tasty"],
   ["We have","We have milk","We have milk for breakfast"],
   ["She likes","She likes bread","She likes bread with butter"],
   ["My carrots are","My carrots are orange","My carrots are orange and sweet"]
  ]
 },
 "body":{
  rule:"Это части тела.",other:"food",
  group:["head","eye","ear","nose","mouth","hand","leg","foot","arm","finger","toe","face","tooth"],
  riddles:[
   ["nose","I am on your face.","I am above your mouth.","I help you smell."],
   ["ear","You have two.","I am on your head.","I help you hear."],
   ["eye","You have two.","I can blink.","I help you see."],
   ["hat","I am not a shoe.","You wear me outside.","I go on your head."],
   ["sock","I am soft.","I go on your foot.","Put me on before your shoe."],
   ["hand","I can wave.","I can hold a pencil.","I have four fingers and a thumb."]
  ],
  snow:[
   ["My shoes are","My shoes are black","My shoes are black and white"],
   ["I have","I have two hands","I have two hands and two feet"],
   ["He has","He has a hat","He has a hat on his head"],
   ["This coat is","This coat is big","This coat is big for me"],
   ["We like","We like our socks","We like our socks with stars"]
  ]
 },
 "nature":{
  rule:"Это можно встретить в природе.",other:"professions",
  group:["sun","moon","star","sky","tree","flower","grass","rain","snow","lake","river","sea","mountain","rock","sand","cloud","wind","leaf"],
  riddles:[
   ["sun","I am hot.","I am in the sky.","You see me in the day."],
   ["moon","I am in the sky.","You often see me at night.","Sometimes I look like a banana."],
   ["snow","I fall from the sky.","I am white and cold.","Make a snowman with me."],
   ["tree","I have a trunk.","Birds sit in me.","I have many leaves."],
   ["rain","I come from clouds.","I am wet.","Take an umbrella."],
   ["river","I am water.","I move past trees and towns.","I can flow into the sea."]
  ],
  snow:[
   ["The sun is","The sun is high","The sun is high in the sky"],
   ["I see","I see a star","I see a star at night"],
   ["We like","We like to play","We like to play in the snow"],
   ["The trees are","The trees are green","The trees are green in summer"],
   ["My garden has","My garden has flowers","My garden has flowers and trees"]
  ]
 },
 "qualities":{
  rule:"Это названия цветов.",other:"professions",
  group:["green","yellow","black","white","pink","brown","purple","grey"],
  riddles:[
   ["green","Think of a frog.","Look at fresh grass.","Mix blue and yellow."],
   ["yellow","Think of the sun.","Look at a lemon.","A banana can be this colour."],
   ["white","Think of milk.","Think of snow.","It is the opposite of black."],
   ["cold","Think of ice.","Put on a coat.","It is the opposite of hot."],
   ["fast","Think of a rocket.","It moves very quickly.","It is the opposite of slow."],
   ["small","Think of a mouse.","It can fit in a cup.","It is the opposite of big."]
  ],
  snow:[
   ["My kite is","My kite is green","My kite is green and yellow"],
   ["The rabbits are","The rabbits are small","The rabbits are small and white"],
   ["I have","I have a new bike","I have a new bike at home"],
   ["He likes","He likes funny stories","He likes funny stories about cats"],
   ["We see","We see a fast car","We see a fast car on the road"]
  ]
 },
 "actions":{
  rule:"Это действия.",other:"professions",
  group:["run","walk","jump","swim","play","read","write","eat","drink","sleep","open","close","sit","stand","listen","speak","sing","dance","draw","watch"],
  riddles:[
   ["swim","Go to the pool.","Move your arms and legs.","Move through the water."],
   ["read","Open a book.","Look at the words.","Find out what happens next."],
   ["sleep","Go to bed.","Close your eyes.","Have a dream."],
   ["sing","Choose a song.","Use your voice.","Make music with words."],
   ["draw","Take a pencil.","Get some paper.","Make a picture."],
   ["jump","Bend your knees.","Push up with your feet.","Both feet leave the ground."]
  ],
  snow:[
   ["I swim","I swim in the pool","I swim in the pool with my friends"],
   ["We read","We read a book","We read a book after school"],
   ["She likes","She likes to dance","She likes to dance with me"],
   ["My friends are","My friends are ready","My friends are ready to run"],
   ["He is","He is drawing","He is drawing a lion"]
  ]
 },
 "professions":{
  rule:"Это профессии.",other:"food",
  group:["doctor","nurse","cook","farmer","driver","pilot","dentist","vet","firefighter","builder","artist","singer","dancer","actor","writer","painter","scientist","astronaut","mechanic","baker"],
  riddles:[
   ["pilot","I travel a lot.","I work in the sky.","I fly a plane."],
   ["dentist","I help people.","Open your mouth.","I check your teeth."],
   ["vet","I am a doctor.","I help sick animals.","Bring me your cat."],
   ["baker","I get up early.","I use flour.","I make bread."],
   ["astronaut","I wear a special suit.","I fly in a rocket.","I work in space."],
   ["firefighter","I wear a helmet.","I work with water.","I put out fires."]
  ],
  snow:[
   ["My aunt is","My aunt is a vet","My aunt is a vet at the zoo"],
   ["The pilots are","The pilots are ready","The pilots are ready to fly"],
   ["We see","We see a firefighter","We see a firefighter in a helmet"],
   ["The baker has","The baker has fresh bread","The baker has fresh bread for us"],
   ["I like","I like stories","I like stories about astronauts"]
  ]
 },
 "sport":{
  rule:"Это виды спорта.",other:"food",
  group:["football","basketball","tennis","swimming","running","cycling","skating","skiing","boxing","chess","volleyball","baseball","hockey","badminton","golf","rugby","surfing","gymnastics"],
  riddles:[
   ["football","We play in teams.","We kick a ball.","We try to score a goal."],
   ["basketball","We play in teams.","We bounce a ball.","We throw it into a basket."],
   ["tennis","You need a racket.","You hit a small ball.","It goes over a net."],
   ["cycling","You wear a helmet.","You use pedals.","You ride a bike."],
   ["skiing","It is cold.","You have two long skis.","You go down a snowy hill."],
   ["chess","Two people play.","The board has black and white squares.","Protect your king."]
  ],
  snow:[
   ["We play","We play football","We play football in the park"],
   ["She likes","She likes to swim","She likes to swim after school"],
   ["I have","I have a tennis ball","I have a tennis ball in my bag"],
   ["My sister is","My sister is ready","My sister is ready to play"],
   ["My friends are","My friends are good","My friends are good at chess"]
  ]
 },
 "calendar":{
  rule:"Это месяцы.",other:"animals",
  group:["January","February","March","April","May","June","July","August","September","October","November","December"],
  riddles:[
   ["winter","I am a season.","I come after autumn.","It often snows."],
   ["summer","I am a season.","I come after spring.","The days are long."],
   ["Monday","I am a day.","I come after Sunday.","I come before Tuesday."],
   ["Sunday","I am a day.","I come after Saturday.","Tomorrow is Monday."],
   ["January","I am a month.","I come after December.","I start the year."],
   ["December","I am a month.","I come after November.","I end the year."]
  ],
  snow:[
   ["It is","It is cold","It is cold in winter"],
   ["We play","We play tennis","We play tennis on Monday"],
   ["I like","I like summer","I like summer very much"],
   ["My friends are","My friends are here","My friends are here on Sunday"],
   ["She has","She has a birthday","She has a birthday in May"]
  ]
 },
 "emotions":{
  rule:"Это чувства и состояния.",other:"animals",
  group:["hungry","thirsty","angry","tired","scared","excited","worried","surprised","bored","calm","nervous","proud","ill","sleepy"],
  riddles:[
   ["hungry","My tummy makes a noise.","I want a sandwich.","I need to eat."],
   ["thirsty","My mouth is dry.","I want some water.","I need a drink."],
   ["sleepy","I keep yawning.","My eyes are closing.","I want to go to bed."],
   ["angry","My face is red.","I want to shout.","I feel mad."],
   ["surprised","I open a box.","A rabbit jumps out.","I did not expect that!"],
   ["bored","There is nothing to do.","Time goes very slowly.","I want a new game."]
  ],
  snow:[
   ["I am","I am hungry","I am hungry after school"],
   ["The baby is","The baby is sleepy","The baby is sleepy now"],
   ["We are","We are excited","We are excited about the trip"],
   ["She feels","She feels tired","She feels tired after tennis"],
   ["My friends look","My friends look surprised","My friends look surprised today"]
  ]
 },
 "appearance":{
  rule:"Так можно описать человека.",other:"animals",
  group:["strong","tall","short","young","handsome","pretty","kind","friendly","shy","clever","brave"],
  riddles:[
   ["tall","I can reach a high shelf.","I am like a giraffe.","I am not short."],
   ["strong","I can lift a heavy box.","I have big muscles.","I am not weak."],
   ["curly hair","Look at my head.","My hair is short.","It makes little circles."],
   ["long hair","Look at my head.","My hair is straight.","It goes down to my waist."],
   ["brave","I see a big spider.","I am scared.","I still help my friend."],
   ["clever","I love puzzles.","I learn fast.","I find the answers."]
  ],
  snow:[
   ["My brother is","My brother is tall","My brother is tall and strong"],
   ["She has","She has long hair","She has long hair and green eyes"],
   ["We are","We are kind","We are kind to animals"],
   ["I have","I have curly hair","I have curly hair like Mum"],
   ["My friends look","My friends look strong","My friends look strong and brave"]
  ]
 },
 "greetings":{
  rule:"Это приветствия и вежливые фразы.",other:"animals",
  group:["hello","hi","goodbye","bye","see you","good morning","good afternoon","good evening","good night","welcome","thank you","please","sorry","nice to meet you"],
  riddles:[
   ["good morning","It is eight.","You wake up.","Say hello at breakfast."],
   ["good night","It is late.","You are going to bed.","Say this before you sleep."],
   ["thank you","A friend gives you a gift.","You like it.","Tell your friend you are grateful."],
   ["sorry","You step on my foot.","It was an accident.","What do you say?"],
   ["please","You want some juice.","Ask nicely.","Add this word to your request."],
   ["good evening","It is dinner time.","The sun is going down.","Say hello to your guest."]
  ],
  snow:[
   ["We say","We say hello","We say hello to our teacher"],
   ["She says","She says good morning","She says good morning to Dad"],
   ["I say","I say thank you","I say thank you for my gift"],
   ["My friends are","My friends are here","My friends are here to say goodbye"],
   ["He is","He is happy","He is happy to meet you"]
  ]
 },
 "question-words":{
  rule:"С этих слов можно начать вопрос.",other:"animals",
  group:["what","where","when","who","why","how","which","whose","how many","how much","how old","what time","what colour","what day"],
  riddles:[
   ["who","Ask about a person.","Think of a name.","The answer is Lily."],
   ["where","Ask about a place.","Look for your cat.","The answer is under the bed."],
   ["how old","Ask about age.","Think of a birthday.","The answer is eight years old."],
   ["what colour","Look at a rainbow.","Ask about the sky.","The answer is blue."],
   ["how many","Count the apples.","Ask for a number.","The answer is five apples."],
   ["why","Ask for a reason.","Your friend is smiling.","The answer starts with because."]
  ],
  snow:[
   ["Where is","Where is my book","Where is my book now?"],
   ["What colour is","What colour is your bag","What colour is your bag today?"],
   ["How old are","How old are the twins","How old are the twins now?"],
   ["Who is","Who is that girl","Who is that girl in red?"],
   ["Where are","Where are my shoes","Where are my shoes and socks?"]
  ]
 }
};
