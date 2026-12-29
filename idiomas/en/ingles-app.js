/* Só existe na versão em inglês (copiado por scripts/ingles.mjs para teste/en/js/): horas com AM/PM, leitor de frases e planos de metas.
   Os dados continuam iguais nas duas línguas (AAAA-MM-DD e HH:MM em 24 h); a hora só muda na hora de mostrar. */
function leoHora12(h,m){h=+h%24;return(h%12||12)+(m==='00'?'':':'+m)+'\u00a0'+(h<12?'AM':'PM')}
/* "09:00 – 10:30" vira "9 – 10:30 AM"; "09:00" vira "9 AM". A contagem ("4:59", um dígito) fica como está. */
function leo12(x){if(typeof x!=='string'||x.indexOf(':')<0)return x;
 return x.replace(/(?<![\d:])([01]\d|2[0-4]):([0-5]\d)(?:( – )([01]\d|2[0-4]):([0-5]\d))?(?![\d:]|\s*[AP]M\b)/g,(t,h,m,s,h2,m2)=>{const a=leoHora12(h,m);if(!s)return a;const b=leoHora12(h2,m2);return(a.slice(-2)===b.slice(-2)?a.slice(0,-3):a)+s+b})}
leoParse=leoParseEn;
/* Metas: os mesmos formatos do leoPlan (leo-local.js), com palavras e passos em inglês. */
const LEO_METAS_EN=[
 {k:/\b(sat|act|gre|gmat|lsat|mcat|exam|exams|test|finals|midterms?|study|studying|school|college|university|degree|math|physics|chemistry|biology|history|essay|thesis|certification)\b/,em:'📚',n:5,min:60,per:'noite',
  st:n=>/\bthesis\b/.test(n)?['Define your topic and question','Find 10 references','Take notes on your reading','Write the introduction','Write the methodology','Main body: part 1','Main body: part 2','Conclusion','Check formatting and citations','Final review with your advisor']
   :/\b(sat|act)\b/.test(n)?['Short practice test to see where you are','Math: algebra basics','Reading: main ideas and evidence','Writing: grammar rules','Math: functions and graphs','Reading: vocabulary in context','Math: problem solving and data','Writing: editing passages','Timed math section','Timed reading section','Review your mistakes','Full practice test','Final review of your weak spots']
   :['List what will be covered','Summarize the first topic','Practice the first topic','Summarize the second topic','Practice the second topic','Review your mistakes','Summarize the third topic','Mixed practice','Timed practice test','Final review']},
 {k:/\b(spanish|english|french|german|italian|japanese|korean|chinese|mandarin|portuguese|language|fluent|fluency|sign language)\b/,em:'🌎',n:5,min:30,per:'qualquer',
  st:()=>['Quick placement test','Everyday vocabulary: 20 words','Pronunciation: basic sounds','Most common verbs in the present','Listen to a short podcast and take notes','Phrases to introduce yourself','Past tense: regular verbs','Watch a video with subtitles in the language','Vocabulary: work and school','Write a paragraph about your day','Talk to yourself out loud for 5 min','Future tense and plans','Read a short text','Review this week’s words']},
 {k:/\b(run|running|5k|10k|km|miles?|marathon|half marathon|walk|walking|bike|biking|cycling|swim|swimming)\b/,em:'🏃',n:3,min:45,per:'manha',
  st:n=>/\bswim/.test(n)?['Get comfortable in the water','Breathing and floating','Freestyle kick','Freestyle arms','Full freestyle: 4 short lengths','Freestyle: 6 lengths','Freestyle: 8 lengths','Freestyle: 200 m nonstop','Freestyle: 300 m nonstop','Test: 400 m']
   :/\b(bike|biking|cycling)\b/.test(n)?['Easy 30-min ride','45-min ride','Short hills','1-hour ride','Light intervals','Long ride','Active recovery','1 h 30 ride']
   :['Brisk 30-min walk','Jog 1 min, walk 2 min (x8)','Jog 2 min, walk 2 min (x6)','Jog 3 min, walk 1 min (x5)','Jog 5 min, walk 1 min (x4)','Easy 15-min run','Easy 20-min run','Easy 25-min run','Run 2 miles','Run 2.5 miles','Run a 5K at your pace','Easy recovery run']},
 {k:/\b(gym|workout|work out|exercise|lift|lifting|weights|lose weight|weight|muscle|pounds|lbs|abs|crossfit|fit|fitness|shape)\b/,em:'💪',n:4,min:60,per:'manha',
  st:()=>['Workout A: chest, shoulders and triceps','Workout B: back and biceps','Workout C: legs and core','30 min of cardio and stretching','Workout A with more weight','Workout B with more weight','Workout C with more weight','20 min of interval cardio','Measure your progress and adjust']},
 {k:/\b(read|reading|books?|pages)\b/,em:'📖',n:6,min:30,per:'noite',
  st:n=>{const q=/(\d+)\s+books?/.exec(n);return['Pick your next book','Read 20 pages','Read 20 pages','Read 25 pages','Write down one idea from your reading','Read 25 pages','Read 30 pages','Finish the book'+(q?' (1 of '+q[1]+')':''),'Pick your next book']}},
 {k:/\b(guitar|piano|keyboard|drums|sing|singing|ukulele|bass|music|instrument|flute|violin)\b/,em:'🎸',n:5,min:30,per:'noite',
  st:()=>['Posture and tuning','First notes or chords','Slow changes','Basic rhythm','Three new chords or notes','First simple song','Practice with a metronome','A fuller rhythm','Second song','Play the whole song without stopping','Record yourself playing']},
 {k:/\b(code|coding|programming|program|python|javascript|java|website|app|developer|software|html|css|react|data|sql)\b/,em:'💻',n:4,min:60,per:'noite',
  st:()=>['Set up your computer','Logic: variables and types','Conditions and loops','Functions','Lists and objects','Mini project 1: calculator','Read and understand errors','Mini project 2: to-do list','Version control with Git','Publish your project','Pick your next project']},
 {k:/\b(money|save|saving|savings|invest|investing|finances?|debt|budget|expenses|income|dollars)\b|\$/,em:'💰',n:1,min:30,per:'qualquer',
  st:()=>['Write down this month’s spending','Split fixed and variable costs','Decide how much to save each month','Cut one expense you won’t miss','Start an emergency fund','Review the month and adjust','Research one simple investment','Make your first deposit']},
 {k:/\b(meditate|meditation|anxiety|calm|breathing|sleep better|sleep|mindfulness|yoga|stretch|stretching)\b/,em:'🧘',n:7,min:15,per:'noite',
  st:()=>['4-7-8 breathing for 5 min','10-min guided meditation','Body scan','Breathing and listening to sounds','15-min meditation','Write down 3 good things from today','10-min unguided meditation']},
 {k:/\b(draw|drawing|paint|painting|art|illustration|photography|photos?|video editing|video|design)\b/,em:'🎨',n:4,min:45,per:'noite',
  st:()=>['Basic shapes and lines','Light and shadow','Proportion','Copy a reference','Color study','Make something from scratch','Show someone and ask for feedback','Final project']},
 {k:/\b(write|writing|novel|blog|script|poetry|poem|story)\b/,em:'✍️',n:5,min:30,per:'manha',
  st:()=>['Sum up the idea in one sentence','Outline the chapters or parts','Write 500 words','Write 500 words','Write 700 words','Reread and cut what you don’t need','Write 700 words','Final edit']}];
leoPlan=function(txt,now){now=now||new Date();const n=String(txt||'').toLowerCase(),g=LEO_METAS_EN.find(x=>x.k.test(n)),em=g?g.em:'🎯';let ns=g?g.n:3,min=g?g.min:45,per=g?g.per:'noite';
 const NU={once:1,twice:2,one:1,two:2,three:3,four:4,five:5,six:6,seven:7},num=x=>/^\d+$/.test(x)?+x:NU[x]||0,NM='(\\d+|one|two|three|four|five|six|seven)';
 let m=new RegExp('\\b(?:(once|twice)|'+NM+'\\s*(?:times|x|days))\\s*(?:a|per|each|every)?\\s*week').exec(n);if(m)ns=Math.min(7,Math.max(1,num(m[1]||m[2])));else if(/\b(every day|daily)\b/.test(n))ns=7;
 m=/(\d+)\s*-?\s*(min(?:ute)?s?|h(?:ou)?rs?|h)\s*(?:a day|per day|each|every day|per session|daily)/.exec(n);if(m)min=Math.min(120,Math.max(15,Math.round(+m[1]*(m[2][0]==='h'?60:1)/15)*15));
 if(/\bmornings?\b/.test(n))per='manha';else if(/\bafternoons?\b/.test(n))per='tarde';else if(/\b(evenings?|nights?)\b/.test(n))per='noite';
 const ME=['january','february','march','april','may','june','july','august','september','october','november','december'],hoje=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);let ate='';
 const PR='\\b(?:by|in|until|before|for)\\s+(?:the\\s+)?(?:(end|start|beginning)\\s+of\\s+)?',MR='('+ME.join('|')+')(?:\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b)?(?:,?\\s+(\\d{4}))?\\b';
 m=new RegExp(PR+MR).exec(n);
 if(m){const M=ME.indexOf(m[2]),Y=m[4]?+m[4]:hoje.getFullYear(),dia=y=>m[3]?+m[3]:m[1]==='end'?new Date(y,M+1,0).getDate():1;let c=new Date(Y,M,dia(Y),12);if(!m[4]&&c<=hoje)c=new Date(Y+1,M,dia(Y+1),12);if(c>hoje)ate=leoYmd(c)}
 else if(/\bthis year\b|\b(?:by|before) (?:the )?(?:end of the year|year[- ]end)\b/.test(n))ate=hoje.getFullYear()+'-12-31';
 else if((m=/\bin\s+(?:(a|an|\d+|one|two|three|four|five|six|seven))\s+(days?|weeks?|months?|years?)\b/.exec(n))){const q=/^an?$/.test(m[1])?1:num(m[1]),d={d:1,w:7,m:30,y:365}[m[2][0]];ate=leoYmd(leoAdd(hoje,q*d))}
 let t=String(txt||'').replace(/^\s*(?:i(?:['’]d| would)? (?:want|like|need|have|plan|hope)(?: to)?|i(?:['’]m| am) going to|i(?:['’]ll| will)|my goal is(?: to)?)\s+/i,'')
  .replace(new RegExp('\\s+'+PR+MR+'\\s*$','i'),'').replace(/\s+(?:this year|by (?:the )?end of the year)\s*$/i,'').replace(/\s+in\s+(?:an?|\d+|one|two|three|four|five|six|seven)\s+(?:days?|weeks?|months?|years?)\s*$/i,'')
  .replace(/\s*,?\s*(?:once|twice|(?:\d+|one|two|three|four|five|six|seven)\s*(?:times|x|days))\s*(?:a|per|each|every)?\s*week\b/i,'').replace(/\s+(?:in the (?:morning|afternoon|evening)|at night)\s*$/i,'').trim();
 t=t.charAt(0).toUpperCase()+t.slice(1);if(t.length>26){const c=t.slice(0,26),s=c.lastIndexOf(' ');t=(s>12?c.slice(0,s):c).replace(/[\s,.;:-]+$/,'').replace(/(?:\s+(?:a|an|the|to|of|in|for|and|or|my|with|at|on|by))+$/i,'')}
 return{t:t||'My goal',em,n:ns,min,per,ate,por:ns+(ns>1?' sessions':' session')+' of '+min+' min a week'+(per==='qualquer'?'':' ('+{manha:'in the morning',tarde:'in the afternoon',noite:'in the evening'}[per]+')')+': steady enough to make progress without weighing down your routine.',steps:(g?g.st(n):['Define your first concrete step','Look up how other people did it','Get what you need','Take the first step','Review what worked','Second step','Third step','Measure your progress and adjust']).slice(0,16)}};
/* dias de uma meta por extenso: "every Monday" */
leoDiasTx=function(d){var N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],L=d.map(function(x){return N[x]});
 return d.length===7?'every day':d.join('')==='12345'?'every weekday':'every '+(L.length===1?L[0]:L.slice(0,-1).join(', ')+' and '+L[L.length-1])};
