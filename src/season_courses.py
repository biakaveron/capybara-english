"""Курс с января по май. В квадратных скобках отмечена проверяемая форма."""
import re


def extend_catalog(catalog):
    section = 'grammar-by-steps'
    catalog['sections'].insert(2, dict(id=section, title='Грамматика по шагам', icon='🗓️',
        description='С января по май. От семейных вещей и привычек до рассказа о комнате.'))
    lessons = []

    def lesson(mid, month, title, rule, sample, ru, options, lines):
        assert len(lines) == 18, (mid, len(lines))
        tasks = []
        for i, line in enumerate(lines):
            text, _, hint = line.partition('|')
            target = re.search(r'\[(.+?)\]', text)[1]
            full = text.replace('[', '').replace(']', '')
            choices = options(target) if callable(options) else options.split('/')
            assert target in choices and len(set(choices)) == len(choices), (mid, text, choices)
            check = i >= 8
            task = dict(id=f'{mid}-{i+1:02}', moduleId=mid, skills=[mid], difficulty=2, themes=[],
                        stimulus=text.replace('['+target+']', '___'), complete=full,
                        prompt='Выбери пропущенное слово или выражение.'+(' '+hint if hint else ''),
                        explanation=full+' '+rule, checkOnly=check)
            if mid=='feb-can-questions' and target=='Can':
                hint='Спроси об умении.'
                task['prompt']=hint
            if i in (3, 6, 11, 16):
                task.update(kind='input', acceptedText=[target],
                            prompt='Впиши подходящий вариант из списка — '+', '.join(choices)+'. '+hint)
            elif i in (1, 5, 9, 14) and hint and hint.startswith('Переведи '):
                tokens = re.sub(r'[.,!?]', '', full).split()
                task.update(kind='build', stimulus='', prompt='Собери фразу.', ru=hint.removeprefix('Переведи '),
                            tokens=tokens, answer=tokens, acceptedAnswers=[tokens])
            else:
                task.update(kind='choice', choices=[dict(text=v, lang='en') for v in choices],
                            correct=choices.index(target))
            tasks.append(task)
        assert len({q['complete'] for q in tasks}) == 18, mid
        lessons.append(dict(id=mid, section=section, month=month, title=title,
            description=f'{month} · Шаг {len(lessons)+1}. {sample}', rules=[rule],
            examples=[dict(en=sample, ru=ru)], tasks=tasks[:8], assessmentTasks=tasks[8:],
            prerequisites=[lessons[-1]['id']] if lessons else ['possessives']))

    things = 'bag book pencil cat dog bike hat kite ball toy desk cup scarf coat pen rabbit robot car'.split()
    people = ['I', 'You', 'Max', 'Lily', 'She', 'He']
    lesson('jan-possessives','Январь','Чьи это вещи?',
           'Перед предметом укажи хозяина. I → my, you → your, he → his, she → her.',
           'She has a doll. It is her doll.', 'У неё есть кукла. Это её кукла.', 'my/your/his/her', [
        f'{p} {"have" if p in ("I","You") else "has"} a {obj}. {["This is","Where is","I can see"][i//6]} [{pron}] {obj}{"?" if i//6==1 else "."}'
        for i,obj in enumerate(things) for p,pron in [(people[i%6],['my','your','his','her','her','his'][i%6])]])
    names=['Lily','Max','Kate','Ben','Mum','Dad']
    def owners(target):
        name=target[:-2]
        return [name, name+"'s", name+'s']
    lesson('jan-s-genitive','Январь','Чей это рюкзак?',
           "Поставь после имени апостроф и s, затем назови вещь. Lily’s bag — рюкзак Лили.",
           "This is Ben's teddy.",'Это мишка Бена.', owners, [
        f"{name} has a {obj}. {start} [{name}'s] {obj}{end}"
        for i,obj in enumerate(things) for name in [names[i%6]]
        for start,end in [('This is','.') if i%3==0 else ('Where is','?') if i%3==1 else ('I can see','.')]])
    subjects=['I','We','He','She','You','They','My brother','The girls','Mum','Tom and I','Lily','The boys','Ben','You','My friends','Dad','We','She']
    single={2,3,6,8,10,12,15,17}
    objects=['a big family','a tent','two sisters','a new doll','a blue hat','a puppy','a drum','red bags','a car','two kites','a rabbit','a ball','a baby sister','a map','two cats','a camera','a garden','a yellow dress']
    lesson('jan-have-got','Январь','Что у меня есть?',
           'С I, you, we, they говорим have got. С he, she, it или именем одного человека — has got.',
           'I have got a sister.','У меня есть сестра.','have got/has got',[
        f'{p} [{"has" if i in single else "have"} got] {objects[i]}.' for i,p in enumerate(subjects)])
    lesson('jan-have-questions','Январь','Спрашиваем о вещах и родных',
           'В вопросе Have или Has переходит в начало. После героя остаётся got.',
           'Has Lily got a brother?', 'У Лили есть брат?', 'Have/Has',[
        f'[{"Has" if i in single else "Have"}] {p if p in ("I","Mum","Dad","Ben","Lily","Tom and I") else p.lower()} got {objects[(i+2)%len(objects)]}?'
        for i,p in enumerate(subjects)])
    lesson('feb-can-questions','Февраль','Умею и могу',
           "Can подходит ко всем героям. В вопросе Can идёт первым. Если не получается, говорим can't.",
           'Can you swim?', 'Ты умеешь плавать?', lambda a: ['Can','Is','Has'] if a=='Can' else ['can',"can't"], [
        '[Can] you ride a bike?', 'A fish [can] swim.|Переведи Рыба умеет плавать.',
        "A cat [can't] read a book.|Кошка не умеет читать.", '[Can] she play the piano?',
        'A bird [can] sing.|Птица умеет петь.', "I [can't] skate.|Переведи Я не умею кататься на коньках.",
        '[Can] they dance?', 'We [can] help Mum.|Мы можем помочь маме.',
        '[Can] your dad cook?', 'My sister [can] jump.|Переведи Моя сестра умеет прыгать.',
        "A dog [can't] write.|Собака не умеет писать.", 'He [can] run fast.|Он умеет быстро бегать.',
        '[Can] Ben swim?', "We [can't] fly.|Мы не умеем летать.", 'I [can] draw a cat.|Переведи Я умею рисовать кошку.',
        '[Can] your friends ski?', "She [can't] play chess.|Она не умеет играть в шахматы.", 'They [can] sing.|Они умеют петь.'])
    pairs=[('child','children'),('man','men'),('woman','women'),('tooth','teeth'),('foot','feet'),('mouse','mice')]
    def plurals(target):
        root=next(a for a,b in pairs if b==target)
        return [root, root+'s', target]
    lesson('feb-plural-exceptions','Февраль','Необычное множественное число',
           'Запомни пары. Child — children, man — men, woman — women, tooth — teeth, foot — feet, mouse — mice.',
           'Two children are here.', 'Здесь двое детей.', plurals, [
        f'{text}|Одно слово — {a}. Выбери форму для нескольких.'
        for form in ['I see two [{}].','Look at these [{}]!','How many [{}] can you see?']
        for a,b in pairs for text in [form.format(b)]])
    nouns=['cat','apple','dog','egg','orange','book','elephant','kite','owl','bag','umbrella','robot','ant','pencil','ice cream','hat','eye','ball']
    lesson('feb-articles','Февраль','Первое знакомство и знакомый предмет',
           'Впервые называем один предмет с a или an. Перед гласным звуком берём an. Повторно укажем на тот же предмет с the.',
           'I see a lion. The lion is big.', 'Я вижу льва. Этот лев большой.', 'a/an/the', [
        (f'I see {art} {obj}. Look at [the] {obj}!' if i%3==2 else f'Look! There is [{art}] {obj} here.|Называем впервые.')
        for i,obj in enumerate(nouns) for art in ['an' if obj[0] in 'aeiou' else 'a']])
    habits=['play tennis','read books','like apples','eat soup','drink milk','visit Grandma','draw cats','sing songs','love music','ride bikes','help Dad','watch TV','feed the dog','walk to school','make cakes','wash the dishes','clean the room','play chess']
    def verb_forms(target):
        verb=next(v for v in roots if target in (v,roots[v]))
        return [verb,roots[verb]]
    roots={h.split()[0]:h.split()[0]+('es' if h.split()[0].endswith(('sh','ch')) else 's') for h in habits}
    regular=['I','They','We','You','My friends','Lily and Max']
    third=['He','She','Mum','My friend','Lily','Dad']
    lesson('mar-present-i-they','Март','Что мы делаем обычно?',
           'С I, you, we, they и несколькими героями используй глагол без окончания s.',
           'They play football.', 'Они играют в футбол.', verb_forms,[
        f'{regular[i%6]} [{v}] {rest}.' for i,h in enumerate(habits) for v,rest in [h.split(' ',1)]])
    lesson('mar-he-she-likes','Март','Что любит Лили?',
           'Для he, she, it и одного героя обычно добавляем s. После ch и sh добавляем es. У нескольких героев окончания нет.',
           'She likes music. They like books.', 'Она любит музыку. Они любят книги.', verb_forms,[
        f'{third[i%6] if i%4!=3 else regular[(i+2)%6]} [{roots[v] if i%4!=3 else v}] {rest}.'
        for i,h in enumerate(habits) for v,rest in [h.split(' ',1)]])
    lesson('mar-dont-doesnt','Март','Говорим «не делаю»',
           "С he, she, it и одним героем ставим doesn't. С I, you, we, they — don't. После них глагол без s.",
           "He doesn't like tea.",'Он не любит чай.', "don't/doesn't",[
        f"{p} [{'doesn' if i in single else 'don'}'t] {habits[i]}." for i,p in enumerate(subjects)])
    lesson('mar-do-questions','Март','Вопросы о привычках',
           'Начни с Does для he, she, it или одного героя. Для I, you, we, they возьми Do. После героя глагол без s.',
           'Does he play chess?', 'Он играет в шахматы?', 'Do/Does',[
        f'[{"Does" if i in single else "Do"}] {p if p in ("I","Mum","Dad","Ben","Lily","Tom and I") else p.lower()} {habits[-1-i]}?'
        for i,p in enumerate(subjects)])
    places=[('in','в','box','коробке'),('on','на','desk','столе'),('under','под','bed','кроватью'),('next to','рядом с','chair','стулом')]
    lesson('apr-prepositions','Апрель','Где лежат вещи?',
           'In — внутри, on — на поверхности, under — под, next to — рядом с предметом.',
           'The toy is on the bed.', 'Игрушка на кровати.', 'in/on/under/next to', [
        f'The {obj} is [{pre}] the {place}.|Переведи {ru} {prep} {where}.'
        for i,(obj,ru) in enumerate(zip('ball pen book toy robot cat doll bag mouse hat sock shoe pencil apple train key cup bear'.split(),
           'Мяч Ручка Книга Игрушка Робот Кошка Кукла Сумка Мышка Шляпа Носок Ботинок Карандаш Яблоко Поезд Ключ Чашка Мишка'.split()))
        for pre,prep,place,where in [places[i%4]]])
    lesson('apr-there-is-are','Апрель','Что есть в комнате?',
           'Начни с There is, если называешь один предмет. Для нескольких предметов начни с There are.',
           'There are two chairs in my room.', 'В моей комнате два стула.', 'is/are',[
        f'There [{"is" if obj.startswith("a ") else "are"}] {obj} {where}.'
        for i,obj in enumerate(['a rug','two beds','three toys','a lamp','two pictures','a desk','a chair','two windows','a clock','two bags','a cat','a sofa','four books','a doll','two robots','three balls','a box','two pencils'])
        for where in ['in my room' if i<9 else 'in the bedroom']])
    lesson('may-room-stories','Май','Рассказываем о комнате',
           'Назови комнату, скажи, что в ней есть, а потом уточни, где лежат вещи. Прочитай рассказ вслух и придумай свой.',
           'This is my room. There is a bed. My bag is on the bed.', 'Это моя комната. В ней есть кровать. Моя сумка на кровати.',
           lambda x: ['is','are','am'] if x in ('is','are','am') else ['in','on','under','next to'], [
        'This [is] my room.', 'There [is] a small bed.|Переведи Здесь есть маленькая кровать.',
        'Two toys [are] on the bed.', 'My ball is [under] the bed.|Мяч под кроватью.',
        'There [are] two chairs.', 'My desk is [next to] the window.|Переведи Мой стол рядом с окном.',
        'My books [are] on the desk.', 'I [am] happy here!',
        "This [is] Ben's room.",'There [are] three pictures.|Переведи Здесь три картины.',
        'There [is] a big window.', 'The curtains [are] blue.',
        'His cat is [on] the chair.|Кот на стуле.', 'Two boxes [are] under the desk.',
        'His cars are [in] the boxes.|Переведи Его машинки в коробках.', 'The carpet [is] green.',
        'Ben [is] at home.', 'His friends [are] here too.'])
    lesson('may-story','Май','Мой рассказ о себе и семье',
           'Представься, расскажи о близких и о том, что вы любите делать вместе. Затем попробуй рассказать о себе без подсказок в разделе «Говорим».',
           'I am Lily. My brother is Max. We like to swim.', 'Я Лили. Мой брат — Макс. Мы любим плавать.',
           lambda a: next(g for g in [['am','is','are'],['have got','has got'],['My','His','Her'],['can',"can't"],['like','likes'],['play','plays'],['do','does']] if a in g), [
        'I [am] Mia.', 'I [am] eight.|Переведи Мне восемь лет.',
        'I [have got] a brother.', '[His] name is Ben.|Его зовут Бен.',
        'Ben [likes] football.', 'He [can] swim.|Переведи Он умеет плавать.',
        'We [play] in the garden.', 'We [are] good friends.',
        '[My] name is Tom.|Меня зовут Том.', 'I [have got] a sister.|Переведи У меня есть сестра.',
        '[Her] name is Alice.|Её зовут Алиса.', 'Alice [is] seven.',
        'She [has got] a guitar.', 'Alice [plays] music.',
        'We [like] to sing.|Переведи Мы любим петь.', 'Our parents [are] kind.',
        'They [do] not play the guitar.', 'We [are] a happy family.'])
    catalog['modules'].extend(lessons)
    return catalog
