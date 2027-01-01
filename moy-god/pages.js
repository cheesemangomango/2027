// Все страницы воркбука. Ключ поля (первый аргумент) хранит ответ: его нельзя менять, иначе запись «потеряется».
const q=(k,t,h='',n=3)=>`<div class="q"><label for="f-${k}">${t}${h?`<small>${h}</small>`:''}</label><textarea id="f-${k}" data-k="${k}" rows="${n}"></textarea></div>`;
const row=(...a)=>`<div class="row">${a.join('')}</div>`;
const cards=(a,m=195,n=4)=>`<div class="cards n${a.length}" style="--m:${m}px">${a.map(([k,t,h])=>`<div class="card"><label for="f-${k}">${t}</label>${h?`<small>${h}</small>`:''}<textarea id="f-${k}" data-k="${k}" rows="${n}"></textarea></div>`).join('')}</div>`;
const photos=(...a)=>`<div class="slots">${a.map(([k,c],i)=>`<div class="pol" data-ph="${k}" style="--r:${[-4,3,-2,4][i%4]}deg"><button class="im"><span></span></button><input type="text" id="f-${k}c" data-k="${k}c" placeholder="${c}" aria-label="Подпись к фото"><button class="rp" hidden>Заменить</button><button class="rm" hidden>Убрать</button></div>`).join('')}</div>`;
const tb=(k,heads,rows,w,n=1)=>`<div class="tb sm" style="grid-template-columns:${w}">${heads.map(h=>`<div class="h">${h}</div>`).join('')}${rows.map((r,i)=>heads.map((h,j)=>r&&j===0&&r!==1?`<div class="k">${r}</div>`:`<div><textarea id="f-${k}-${i}-${j}" data-k="${k}-${i}-${j}" rows="${n}" aria-label="${h}" placeholder="${h}"></textarea></div>`).join('')).join('')}</div>`;
const chips=(k,t,a)=>`<div><div class="lab">${t}</div><div class="chips" data-chips="${k}">${a.map(x=>`<button aria-pressed="false" data-v="${x}">${x}</button>`).join('')}<button data-own>+ добавить своё</button></div></div>`;
const list=(k,title,add,min,m,fields)=>`<div><div class="lab">${title}</div><div class="cards" style="--m:${m}px" data-list="${k}" data-min="${min}" data-f='${JSON.stringify(fields)}'></div><button data-add style="margin-top:20px">${add}</button></div>`;
const goal=(id,t,c,l)=>({id,y:27,c,t,lead:l,b:[
 `<div class="note q c-white"><label for="f-${id}-goal">Моя цель</label><textarea id="f-${id}-goal" data-k="${id}-goal" rows="2"></textarea></div>`,
 cards([[id+'-why','Почему это важно мне?'],[id+'-done','Как я пойму, что получилось?','что можно увидеть или посчитать'],[id+'-have','Что у меня уже есть?'],[id+'-who','Кто пойдёт рядом?','партнёр, группа, наставник']],200),
 tb(id+'-st',['Шаг','Что сделаю','До какого числа'],['Первый, меньше часа','Второй','Третий','К лету'],'minmax(0,1fr) minmax(0,2fr) minmax(0,1fr)'),
 row(q(id+'-risk','Что может помешать?'),q(id+'-bad','План на плохой месяц','самый маленький шаг, который я всё равно сделаю'))]});

// Обложка фильма: оборот, корешок, лицо. Название и фото повторяются на корешке сами
const still=(k,c='')=>`<div class="vp ${c}" data-ph="${k}"><button class="im"><span></span></button><button class="rp" hidden>Заменить</button><button class="rm" hidden>Убрать</button></div>`;
// Наклейки видеопроката на обложке, все выдуманные
const sk=(x,y,w,r,h,b)=>`<svg class="sk" viewBox="0 0 200 ${h}" style="left:${x}%;top:${y}%;--w:${w};rotate:${r}deg" aria-hidden="true">${b}</svg>`;
const T=(x,y,z,t,o='')=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" ${o}>${t}</text>`;
const smile=`<circle cx="100" cy="100" r="98" fill="#b6e23c"/><circle cx="100" cy="100" r="92" fill="none" stroke="#2c2628" stroke-width="1.5" opacity=".5"/><path id="skp1" d="M28 100a72 72 0 0 1 144 0" fill="none"/><path id="skp2" d="M14 100a86 86 0 0 0 172 0" fill="none"/><g font-family="Bistra,sans-serif" font-weight="700" font-size="25"><text text-anchor="middle"><textPath href="#skp1" startOffset="50%">Будь человеком</textPath></text><text text-anchor="middle"><textPath href="#skp2" startOffset="50%">перемотай</textPath></text></g><ellipse cx="78" cy="86" rx="7" ry="13"/><ellipse cx="122" cy="86" rx="7" ry="13"/><path d="M56 108q44 50 88 0" fill="none" stroke="#2c2628" stroke-width="7" stroke-linecap="round"/>`;
const gold=`<defs><linearGradient id="skg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7b4"/><stop offset=".3" stop-color="#c9a24e"/><stop offset=".48" stop-color="#fff6d2"/><stop offset=".62" stop-color="#d5b160"/><stop offset="1" stop-color="#f0dc9c"/></linearGradient></defs><circle cx="100" cy="100" r="98" fill="url(#skg)"/><circle cx="100" cy="100" r="88" fill="none" stroke="#2c2628" stroke-width="2.5"/>${T(100,72,23,'видеопрокат')}${T(100,118,45,'№ 26','font-family="Soledago,serif"')}${T(100,150,21,'проверено')}`;
const holo=`<defs><linearGradient id="skh" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#9ff0e4"/><stop offset=".18" stop-color="#cfc0ff"/><stop offset=".34" stop-color="#ffb9de"/><stop offset=".5" stop-color="#fff3a8"/><stop offset=".66" stop-color="#a8f5c0"/><stop offset=".82" stop-color="#9ccbff"/><stop offset="1" stop-color="#e6b5ff"/></linearGradient><pattern id="skl" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="2.5" height="7" fill="#fff" opacity=".5"/></pattern></defs><rect x="2" y="2" width="196" height="116" rx="58" fill="url(#skh)"/><rect x="2" y="2" width="196" height="116" rx="58" fill="url(#skl)"/><rect x="11" y="11" width="178" height="98" rx="49" fill="none" stroke="#2c2628" stroke-width="2"/>${T(100,56,25,'ПОДЛИННИК','font-family="Soledago,serif"')}${T(100,86,20,'второй такой нет')}`;
const rent=`<rect x="1" y="1" width="198" height="138" rx="12" fill="#2340b8"/><rect x="8" y="8" width="184" height="124" rx="7" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/><g fill="#fff">${T(100,47,33,'КИНО·ТЫ','font-family="Soledago,serif"')}${T(100,75,19,'ул. Перемен, 26')}${T(100,97,19,'вернуть до 31.12')}</g><rect x="30" y="107" width="140" height="13" fill="#ffe319"/>`;
const fresh=`<path d="${Array.from({length:36},(_,i)=>{const r=i%2?84:99,a=i*Math.PI/18;return (i?'L':'M')+(100+r*Math.cos(a)).toFixed(1)+' '+(100+r*Math.sin(a)).toFixed(1)}).join('')}Z" fill="#f7bec4"/><circle cx="100" cy="100" r="74" fill="none" stroke="#2c2628" stroke-width="2.5"/>${T(100,100,31,'НОВИНКА','font-family="Soledago,serif"')}${T(100,128,24,'года')}`;
const logo=`<rect x="4" y="4" width="192" height="72" fill="none" stroke="#2c2628" stroke-width="7"/>${T(100,56,49,'ВИДЕО','font-family="Soledago,serif"')}`;
const film=`<div class="vw"><div class="vhs"><div class="vb"><div class="vs">${still('story-s1')}${still('story-s2')}${still('story-s3','wide')}</div><div class="vq"><label for="f-story-common">О чём был бы сюжет? Напиши аннотацию</label><textarea id="f-story-common" data-k="story-common" rows="6" placeholder="Однажды в январе…"></textarea></div><div class="vf"><p>Хронометраж: 365 дней.<br>Основано на реальных событиях.</p>${sk(0,-1,112,-4,120,holo)}<div class="vc" aria-hidden="true"><i></i><b data-no>2 026 365 0</b></div></div></div>
<div class="vk" data-no aria-hidden="true"><span>2026</span><b data-mirror></b><div class="kk">${sk(12,0,88,-14,200,smile)}${sk(20,39,90,11,200,gold)}${sk(16,85,76,0,80,logo)}</div></div>
<div class="vl"><div class="vn"><input type="text" id="f-story-star" data-k="story-star" maxlength="40" placeholder="твоё имя" aria-label="Кто в главной роли" autocomplete="off"><span>в фильме</span></div><div class="vh">${still('story-ph','big1')}${sk(-3,76,112,-13,200,fresh)}${sk(72,82,146,6,140,rent)}<textarea class="bt ft" id="f-story-film" data-k="story-film" rows="2" maxlength="60" placeholder="Название" aria-label="Название фильма или книги"></textarea><svg class="arc" viewBox="0 0 480 530" data-no aria-hidden="true"></svg><div class="vg"><textarea class="bt" id="f-story-genre" data-k="story-genre" rows="1" maxlength="40" placeholder="жанр" aria-label="Жанр"></textarea></div></div><div class="vy"><textarea id="f-story-tag" data-k="story-tag" rows="1" maxlength="70" placeholder="слоган года" aria-label="Слоган"></textarea></div><div class="va"><label for="f-story-cast">В ролях</label><textarea id="f-story-cast" data-k="story-cast" rows="2" placeholder="мои люди, мой кот, мой начальник"></textarea></div></div></div></div>`;

// Бейдж на обложке
const badge=`<div class="badge"><div class="bc"><textarea class="bt" id="f-me-title" data-k="me-title" rows="2" maxlength="30" placeholder="ГЛАВНОЕ&#10;ЛИЦО" aria-label="Заголовок бейджа"></textarea><div class="bs"><span>ЛИЧНЫЙ ВОРКБУК</span><span>2026 → 2027</span></div><div class="bp" data-ph="me-ph"><button class="im"><span></span></button><button class="rp" hidden>Заменить</button><button class="rm" hidden>Убрать</button></div><label for="f-me-name"><b>ИМЯ</b><input type="text" id="f-me-name" data-k="me-name" placeholder="как тебя зовут?" maxlength="40" autocomplete="off"></label><label for="f-me-who"><b>КТО Я</b><input type="text" id="f-me-who" data-k="me-who" placeholder="чем живёшь?" maxlength="40" autocomplete="off"></label><label for="f-me-mood"><b>ОТТЕНОК</b><input type="text" id="f-me-mood" data-k="me-mood" placeholder="что внутри сейчас?" maxlength="40" autocomplete="off"></label><div class="bn"><span>ЭТА КАРТА ДАЁТ ПРАВО<br>ЖИТЬ СВОЮ ЖИЗНЬ</span><i>26-27</i></div></div></div>`;

const PAGES=[
{id:'cover',y:26,full:1,c:'cream',t:'2026',lead:'Мой год: что было и куда я иду дальше'},
{id:'start',y:26,c:'cream',t:'Как заполнять',lead:'Выдели время и заполняй воркбук в любом порядке. Пропускай, возвращайся, клей стикеры. И отмечай важные для себя события, чтобы они точно не прошли незамеченными!',b:[
 `<div class="keep"><ul data-where><li>Записи хранятся только в этом браузере, на этом устройстве. В другом браузере или на телефоне воркбук откроется пустым.</li><li>На айпаде сразу добавь воркбук на экран «Домой» через «Поделиться» и заходи оттуда. Safari может стереть записи, если не заходить неделю.</li><li>Время от времени скачивай книжечку (кнопка в самом конце, флажок «Сохранить»). Это запасная копия: если записи пропадут, их можно вернуть из неё.</li></ul><p class="fin">Когда всё заполнишь — нажми <b>«Скачать»</b> в самом конце. Получится <b>книжечка про твой год!</b></p></div>`,
 cards([['start-when','Начала','дата, место, настроение'],['start-end','Закончила','дата, место, настроение']],240,3),
 q('start-want','Чего я хочу от этого разговора с собой?','',4),photos(['start-ph','я сейчас'])]},
{id:'months',y:26,c:'green',t:'Год по месяцам',lead:'Вспомни главные события прошедших месяцев. Можешь подглядеть в своих фото и переписках.',b:[
 cards(['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'].map((m,i)=>['months-'+(i+1),m]),230,4)]},
{id:'story',y:26,c:'cream',t:'О чём был этот год',lead:'Если бы 2026 был фильмом или книгой',b:[
 film,
 row(q('story-in','Завязка: какой я вошла в год'),q('story-out','Финал: какой выхожу')),
 `<div><div class="lab">2026 в трёх словах</div>${row(...[1,2,3].map(i=>`<input type="text" id="f-story-w${i}" data-k="story-w${i}" aria-label="Слово ${i}">`))}</div>`,
]},
{id:'map',y:26,c:'cream',t:'Карта моей жизни',lead:'Насколько ты довольна каждой сферой сейчас, от 1 до 10.',b:['<div class="wh" data-wheel="map"></div>',row(q('map-wow','Что удивило?'),q('map-pull','Какая сфера потянет за собой остальные?'))]},
{id:'gold',y:26,c:'yellow',t:'Золотой запас',lead:'Моменты, которые хочется сохранить. Где это было, кто был рядом, почему запомнилось?',b:[
 photos(['gold-1','момент первый'],['gold-2','момент второй'],['gold-3','момент третий']),q('gold-t','Рассказать словами','',6),photos(['gold-4','ещё один'],['gold-5','и ещё'],['gold-6','и вот этот'])]},
{id:'energy',y:26,c:'cream',t:'Энергия',lead:'Потяни точки: сколько сил было в каждом месяце.',b:['<div data-energy="energy-m"></div>',
 cards([['energy-fill','Что меня наполняло?'],['energy-eat','Что съедало силы?'],['energy-pre','Что было прямо перед спадами?'],['energy-rest','Как я отдыхала, когда отдых правда работал?']],195,4)]},
{id:'proud',y:26,c:'pink',t:'Чем я горжусь',lead:'Считается всё: сделала, попробовала, выдержала, закончила, отказалась.',b:[
 list('proud-l','Мои достижения','+ Ещё достижение',6,300,[['t','','area']]),
 q('proud-top','Три самых важных из них'),row(q('proud-q','Какие мои качества помогли?'),q('proud-who','Кто помог и чем?')),photos(['proud-1','вот это было да'])]},
{id:'work',y:26,c:'cream',t:'Работа в 2026',lead:'Без «надо быть благодарной» и без «всё плохо». Просто честно.',b:[
 q('work-main','Что главное произошло в работе за этот год?'),
 cards([['work-like','Что мне здесь нравится?'],['work-wrong','Что стало неправильным?']],260,5),
 chips('work-is','Эта работа для меня сейчас',['опора','деньги','творчество','привычка','клетка','рост','люди','пауза','тупик','трамплин']),
 q('work-take','Чему я здесь научилась и что заберу с собой, даже если уйду?'),q('work-wow','Когда я в последний раз думала «вау, это моё»? Что именно я делала?'),
 q('work-year','Что будет через год, если ничего не менять?')]},
{id:'psy',y:26,c:'green',t:'Психология',lead:'Учёба, практика и моё право этим заниматься.',b:[
 q('psy-learn','Чему я научилась за год? Что теперь умею?'),
 cards([['psy-place','Когда я чувствовала себя на своём месте?'],['psy-stop','Что останавливало меня в практике?'],['psy-whom','Каким людям и с какими темами мне хочется помогать?']],240,5),
 q('psy-know','Что я на самом деле знаю, даже если внутри голос «моей экспертности недостаточно»?','',4)]},
{id:'lit',y:26,c:'cream',t:'Литература',lead:'Мои победы, мои тексты и спасибо себе за то, что пишу.',b:[
 list('lit-win','Мои победы','+ Ещё победа',2,290,[['t','Какой текст'],['w','Где заметили'],['u','Ссылка','url'],['s','За что говорю себе спасибо','area']]),
 list('lit-txt','Полка текстов','+ Ещё текст',4,290,[['t','Название'],['a','О чём он на самом деле','area']]),
 q('lit-mine','Какой текст самый мой и почему?'),
 row(q('lit-easy','Когда пишется легко?'),q('lit-again','О чём я пишу снова и снова?')),
 row(q('lit-who','Кто поверил в мои тексты?'),q('lit-next','Что хочется написать следующим?')),
 photos(['lit-1','афиша, черновик, сцена'],['lit-2','там, где пишется'])]},
{id:'money',y:26,c:'green',t:'Деньги 2026',b:[
 row(q('money-in','Мой доход: откуда и сколько'),q('money-save','Моя подушка сейчас')),
 cards([['money-good','Лучшие траты года'],['money-bad','Деньги, потраченные зря']],260,4),
 q('money-rich','Когда я чувствовала себя богатой, а когда бедной?','Это часто не про сумму'),
 q('money-need','Сколько мне нужно в месяц, чтобы быть спокойной? А чтобы жить с удовольствием?'),q('money-line','Мои отношения с деньгами одной фразой','',2)]},
{id:'people',y:26,c:'cream',t:'Люди и любовь',b:[
 photos(['people-1','мои люди'],['people-2','и ещё мои']),
 cards([['people-fed','Кто меня питал и поддерживал?'],['people-i','Для кого опорой была я?'],['people-new','Кто стал приобретением года?'],['people-far','С кем мы отдалились?']],195,4),
 q('people-love','Что я поняла о любви в этом году?','',4),row(q('people-need','В отношениях мне важно'),q('people-no','На это я больше не согласна'))]},
{id:'letgo',y:26,c:'pink',t:'Отпустить',lead:'Если тема тяжёлая, хватит одного слова или одного пластыря из коробочки. Можно вернуться позже, можно с психологом.',b:[
 q('letgo-end','Что закончилось, а я ещё держусь?','',4),row(q('letgo-them','Кого и за что я могу простить?'),q('letgo-me','За что прощаю себя?')),q('letgo-rage','Место для злости, слёз и всего, что не помещается в строчки','',7)]},
{id:'self',y:26,c:'cream',t:'Что я узнала о себе',b:[
 row(q('self-hard','Три испытания года'),q('self-how','Как я с ними справилась?')),
 cards([['self-brave','Самое смелое, что я сделала'],['self-wow','Что меня в себе удивило?'],['self-part','Какая моя часть не получила места?','Когда-то ты ответила «писатель». И вот.']],240,4),
 tb('self-th',['Мысль, которая меня тормозила','Чем её заменю'],[1,1,1],'1fr 1fr',2)]},
{id:'bye',y:26,c:'cream',t:'Пока, 2026',lead:'Скажи году всё, что хочешь: спасибо, прости, хватит, до свидания.',b:[q('bye-t','Дорогой 2026,','',12),]},
{id:'hello',y:27,full:1,c:'yellow',t:'Привет, 2027',lead:'Сначала хочу, потом выбираю, потом планирую'},
{id:'word',y:27,c:'cream',t:'Слово года',lead:'Слово, к которому можно вернуться, когда непонятно, куда дальше. В 2023 это было «творить».',b:[
 `<div class="note q c-white"><label for="f-word-w">Моё слово</label><textarea id="f-word-w" data-k="word-w" rows="1"></textarea></div>`,
 q('word-why','Почему именно оно?'),row(q('word-feel','Как я хочу себя чувствовать в 2027?'),q('word-now','Что даёт мне это чувство уже сейчас?')),q('word-ch','Если я живу по этому слову, что в моей жизни меняется?')]},
{id:'day',y:27,c:'green',t:'Один обычный день',lead:'Декабрь 2027, всё сложилось хорошо. Обычный вторник. Где ты просыпаешься, кто рядом, за что тебе платят, что ты пишешь, о чём думаешь вечером?',b:[q('day-t','Утро начинается с того, что','',10),photos(['day-1','где я живу'],['day-2','чем занимаюсь'],['day-3','кто рядом'])]},
{id:'wish',y:27,c:'cream',t:'30 желаний',lead:'Любые: крошечные, дерзкие, странные. Сердечко ставь тем, от которых ёкает.',b:['<div class="wish" data-wish="wish"></div>']},
{id:'why',y:27,c:'pink',t:'Желание или средство?',lead:'Проверь желания с сердечком. Иногда за целью стоит что-то другое, и к нему есть путь приятнее. Например, блог: чтобы были клиенты и чувство нужности. А их могут дать рекомендации, группы, площадки.',b:[
 '<div><button data-pull>Подтянуть желания с сердечком</button></div>',
 tb('why-t',['Чего хочу','Зачем? Что мне это даст?','Как ещё можно это получить?'],[1,1,1,1,1,1],'1fr 1fr 1fr',2),
 cards([['why-yes','Это моё, беру в 2027'],['why-no','Это «надо» отпускаю']],260,5)]},
goal('g1','Фокус первый','cream','Три фокуса на год, не больше. Начни с самого живого.'),
goal('g2','Фокус второй','cream','Лучше, чтобы он не спорил за время с первым.'),
goal('g3','Фокус третий','cream','Может быть совсем не про достижения.'),
{id:'job',y:27,c:'cream',t:'Работа и деньги 2027',b:[
 q('job-focus','Какой фокус я буду держать в работе?'),
 cards([['job-stay','Я остаюсь, если'],['job-go','Я ухожу, если']],260,5),q('job-try','Что я попробую изменить на этой работе, прежде чем решать?'),
 cards([['job-pro','Чего я хочу достичь как психолог?'],['learn-next','Чему я хочу научиться как личность?']],260,5),
 tb('job-m',['Источник дохода','Сейчас в месяц','Хочу к декабрю'],['Работа','Психология','Другое','Всего'],'1fr 1fr 1fr'),
 row(q('job-save','Какая подушка даст мне смелость?'),q('job-spend','На что не пожалею денег?')),q('job-when','Когда вернусь к этому решению и с кем обсужу?','',2)]},
{id:'close',y:27,c:'cream',t:'Близость',b:[row(q('close-want','Каких отношений я хочу?','',4),q('close-me','Какой я хочу быть в них?','',4)),q('close-now','Что мне сейчас нужно: искать, ждать, лечиться, играть?'),
 cards([['close-ppl','Мои люди: с кем хочу чаще?'],['close-rit','Наши ритуалы','ужины, созвоны, поездки'],['close-find','Где я найду своих?','сообщества, лаборатории, группы']],230,4)]},
{id:'care',y:27,c:'yellow',t:'Забота о себе',b:[row(q('care-body','Как я позабочусь о теле','врачи, сон, движение'),q('care-rest','Как буду восстанавливаться')),
 cards([['care-d','Каждый день'],['care-w','Каждую неделю'],['care-m','Каждый месяц']],195,4),row(q('care-no','Чего я больше не делаю?'),q('care-yes','Чему скажу «да»?')),
 q('care-go','Три места, где хочу побывать'),photos(['care-1','сюда'],['care-2','и сюда'],['care-3','и сюда']),q('care-fest','Как я буду праздновать свои шаги, даже маленькие?')]},
{id:'plan',y:27,c:'cream',t:'Год на одной странице',lead:'Не больше трёх дел на квартал. Пустое место тоже план.',b:[
 cards([['plan-1','Зима','январь–март'],['plan-2','Весна','апрель–июнь'],['plan-3','Лето','июль–сентябрь'],['plan-4','Осень','октябрь–декабрь']],420,5),q('plan-jan','Что я начну в первую неделю января?')]},
{id:'letter',y:27,c:'cream',t:'Письмо себе',lead:'Из декабря 2027 в сегодня.',b:[q('letter-t','Дорогая Лера!','',12),q('letter-to','Этот год посвящается','',1),row(q('letter-d','Дата','',1),q('letter-s','Подпись','',1)),photos(['letter-1','я в 2027'])]},
{id:'check',y:27,c:'green',t:'Сверки',lead:'Четыре свидания с собой по 20 минут. Менять и вычёркивать цели можно, это не провал.',b:['Конец марта','Конец июня','Конец сентября','Декабрь'].map((t,i)=>`<div><div class="lab" >${t}</div>${cards([[`check-${i}-a`,'Сбылось'],[`check-${i}-b`,'В процессе'],[`check-${i}-c`,'Больше не моё'],[`check-${i}-d`,'Следующий шаг']],200,3)}</div>`)},
{id:'book',y:27,c:'yellow',t:'Твоя книжечка',lead:'Забери всё, что получилось, с собой: PDF, который можно листать, хранить и распечатать.',b:[
 '<div class="bk"><button data-book>Скачать</button><p>В книжечку попадут твои ответы, фото и стикеры, а пустые вопросы пропустим.</p><div class="bv" hidden></div></div>',
 '<div class="bk"><div class="lab">Сохраняйся по пути</div><p>Скачивай книжечку время от времени, даже если заполнено не всё. Это запасная копия: если загрузить её сюда, всё вернётся на место.</p><button data-restore>Продолжить из книжечки</button></div>']}
];
/* вкладки: название и раздел, с которого начинается */
const TABS=[['2026','cover'],['Месяцы','months'],['Моменты','gold'],['Работа','work'],['Психология','psy'],['Тексты','lit'],['Люди','people'],['Прощание','letgo'],['2027','hello'],['Желания','wish'],['Фокусы','g1'],['План','job'],['Письмо','letter'],['Сохранить','book']];
