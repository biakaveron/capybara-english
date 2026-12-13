"""Additional beginner grammar lessons for the school curriculum."""

import re


def extend_school(catalog):
    """Move the existing be lesson and append its focused follow-up lessons."""
    modules = catalog['modules']
    by_id = {module['id']: module for module in modules}
    if 'be' not in by_id:
        raise ValueError("The existing 'be' lesson is required")
    new_ids = [
        'be-family', 'be-age', 'be-description', 'be-place', 'be-short',
        'be-negative', 'be-question', 'be-answer', 'be-wh',
        'possessives', 'demonstratives',
    ]
    if any(module_id in by_id for module_id in new_ids):
        raise ValueError('A school grammar module id is already in use')

    if not any(section['id'] == 'to-be' for section in catalog['sections']):
        catalog['sections'].append({
            'id': 'to-be', 'title': 'Глагол to be', 'icon': '🧑‍🏫',
            'description': 'Учимся говорить, кто мы, какие мы и где находимся.',
        })

    first = by_id['be']
    first.update(
        section='to-be', title='Выбираем am, is, are',
        description='Подбираем форму глагола to be к местоимению или предмету.',
        rules=[
            'I am; he, she, it is; you, we, they are. С одним предметом говорим is, с несколькими — are.',
            'В английском предложении to be нужен даже там, где в русском мы его не произносим: I am happy — Я рада.',
        ],
    )

    def task(mid, index, kind, prompt, stimulus='', answer=None, wrong=(),
             explanation='', speech=None, ru='', accepted=None, assessment=False):
        qid = f'{mid}-check-{index:02d}' if assessment else f'{mid}-{index:02d}'
        common = dict(
            id=qid, moduleId=mid, skills=[mid], themes=[], difficulty=1,
            kind=kind, prompt=prompt, stimulus=stimulus, explanation=explanation,
        )
        if speech is not None:
            common.update(speech=speech, audioOnly=True)
        if assessment:
            common['checkOnly'] = True
        if kind == 'choice':
            options = [answer, *wrong]
            common.update(choices=[{'text': value, 'lang': 'en'} for value in options], correct=0)
            if ru:
                common['ru'] = ru
        elif kind == 'build':
            tokens = [re.sub(r'[.,!?]', '', word) for word in answer.split()]
            common.update(
                audioOnly=False, ru=ru, answer=tokens,
                tokens=list(reversed(tokens)), complete=answer,
                acceptedAnswers=[tokens],
            )
        elif kind == 'input':
            answers = accepted or [answer]
            if isinstance(answers, str):
                answers = [answers]
            common.update(acceptedText=answers, inputLabel='Короткий ответ')
        return common

    def module(mid, title, description, rules, examples, practice, check):
        tasks = [task(mid, i, *row) for i, row in enumerate(practice, 1)]
        assessments = [task(mid, i, *row, assessment=True) for i, row in enumerate(check, 1)]
        modules.append(dict(
            id=mid, section='to-be' if mid.startswith('be-') else 'grammar',
            title=title, description=description, rules=rules,
            examples=[dict(en=en, ru=ru) for en, ru in examples],
            tasks=tasks, assessmentTasks=assessments, prerequisites=['be'],
        ))

    # Each row: kind, prompt, stimulus, answer, wrong options, explanation,
    # optional heard phrase, optional Russian hint.
    lessons = [
        ('be-family', 'Говорим о семье', 'Называем членов семьи и рассказываем о них.',
         ['He — он; she — она. My mother — моя мама, my father — мой папа.'],
         [('My mother is kind.', 'Моя мама добрая.'), ('We are a family.', 'Мы семья.')],
         [
          ('choice','Выбери форму глагола.','My mother ___ kind.','is',['am','are'],'My mother — один человек, поэтому is.'),
          ('choice','Выбери форму.','My father ___ at home.','is',['am','are'],'My father — один человек, поэтому is.'),
          ('build','Собери фразу о маме.','','My mother is happy.',(),'Сначала назови человека, затем is и описание.',None,'Моя мама счастлива.'),
          ('choice','Послушай и выбери услышанное слово.','','mother',['father','sister'],'В записи звучит mother.','My mother is nice.'),
          ('input','Допиши фразу о папе.','My father ___ tall.','is',(),'С одним человеком используем is.'),
          ('choice','Исправь ошибку.','My sister are nice.','My sister is nice.',['My sister am nice.','My sister are nice.'],'My sister — один человек: is.'),
          ('build','Скажи, что мы дома.','','We are at home.',(),'We — это несколько человек: are.',None,'Мы дома.'),
          ('choice','Выбери форму для брата и сестры.','My brother and sister ___ happy.','are',['is','am'],'Два человека: are.'),
          ('input','Напиши слово to be.','My grandmother ___ kind.','is',(),'My grandmother — один человек.'),
          ('choice','Послушай и найди форму для семьи.','','are',['is','am'],'В записи говорится we are.','We are a family.'),
          ('build','Собери фразу о родителях.','','My parents are nice.',(),'Parents — это мама и папа вместе, поэтому are.',None,'Мои родители хорошие.'),
          ('choice','Выбери верное предложение.','My brother ___ seven.','is',['am','are'],'Возраст одного человека: is.'),
         ],
         [
          ('choice','Выбери верное предложение.','My aunt ___ happy.','is',['am','are'],'Aunt — один человек: is.'),
          ('input','Допиши предложение.','My cousins ___ at school.','are',(),'Cousins — несколько человек: are.'),
          ('build','Собери фразу о семье.','','My family is kind.',(),'Family здесь одна семья, поэтому is.',None,'Моя семья добрая.'),
          ('choice','Исправь ошибку.','My parents is nice.','My parents are nice.',['My parents am nice.','My parents is nice.'],'Parents — несколько человек: are.'),
          ('choice','Послушай и выбери услышанное слово.','','sister',['mother','father'],'В записи звучит sister.','My sister is eight.'),
          ('input','Заполни пропуск.','My uncle ___ tall.','is',(),'Uncle — один человек.'),
          ('build','Собери предложение о нас.','','We are happy.',(),'We требует are.',None,'Мы счастливы.'),
          ('choice','Выбери форму.','My brothers ___ at home.','are',['is','am'],'Brothers — несколько человек.'),
          ('input','Напиши форму to be.','My grandmother and grandfather ___ nice.','are',(),'Два человека: are.'),
          ('choice','Найди верную фразу.','My baby brother ___ one.','is',['are','am'],'Один брат: is.'),
         ]),
    ]

    age_practice = [
        ('choice','Выбери слово.','I ___ seven.','am',['is','are'],'С I употребляем am.'),
        ('build','Собери ответ о возрасте.','','I am eight.',(),'Возраст: I am + число.',None,'Мне восемь лет.'),
        ('input','Допиши форму.','You ___ nine.','are',(),'You требует are.'),
        ('choice','Как сказать, что Кейт шесть лет?','Kate ___ six.','is',['am','are'],'Имя одного человека требует is.'),
        ('choice','Исправь ошибку.','He are ten.','He is ten.',['He am ten.','He are ten.'],'С he используем is.'),
        ('choice','Сколько лет ребёнку в записи?','','eight',['seven','nine'],'В записи звучит eight.','I am eight years old.'),
        ('build','Собери вопрос.','','How old are you?',(),'В вопросе How old сначала, затем are you.',None,'Сколько тебе лет?'),
        ('input','Ответь одним словом.','How old is Ben? Ben is nine.','nine',(),'В тексте сказано: Ben is nine.'),
        ('choice','Выбери форму для двух детей.','Ben and Kate ___ seven.','are',['is','am'],'Два имени: are.'),
        ('choice','Выбери полную фразу.','Моей сестре восемь лет.','My sister is eight.',['My sister are eight.','My sister am eight.'],'Один человек: is.'),
        ('build','Скажи, что тебе десять.','','I am ten.',(),'С I используем am.',None,'Мне десять лет.'),
        ('input','Напиши слово to be.','They ___ nine.','are',(),'They требует are.'),
    ]
    age_check = [
        ('choice','Выбери форму.','I ___ six.','am',['is','are'],'С I употребляем am.'),
        ('input','Допиши возраст.','Mia ___ seven.','is',(),'Одно имя: is.'),
        ('build','Собери вопрос о возрасте.','','How old is Tom?',(),'С Tom употребляем is.',None,'Сколько лет Тому?'),
        ('choice','Исправь ошибку.','We is eight.','We are eight.',['We am eight.','We is eight.'],'We требует are.'),
        ('choice','Послушай число.','','ten',['eight','nine'],'В записи звучит ten.','I am ten years old.'),
        ('input','Ответь числом-словом.','Anna is nine. How old is Anna?','nine',(),'В предложении указано nine.'),
        ('build','Собери предложение.','','They are seven.',(),'They требует are.',None,'Им семь лет.'),
        ('choice','Выбери верное предложение.','My brother ___ five.','is',['are','am'],'Один брат: is.'),
        ('input','Заполни пропуск.','You ___ eleven.','are',(),'You требует are.'),
        ('choice','Найди правильную фразу.','I am eight years old.','I am eight years old.',['I is eight years old.','I are eight years old.'],'С I употребляем am.'),
    ]
    lessons.append(('be-age','Называем возраст','Спрашиваем и говорим, сколько лет человеку.',
         ['Возраст по-английски: I am eight. Вопрос: How old are you? — Сколько тебе лет?'],
         [('I am eight.','Мне восемь лет.'),('How old is Ben?','Сколько лет Бену?')], age_practice, age_check))

    for data in lessons:
        mid, title, description, rules, examples, practice, checks = data
        module(mid, title, description, rules, examples, practice, checks)

    def make_rows(entries):
        practice=[]
        for i, (subject, verb, ending, translation) in enumerate(entries):
            kind=['choice','build','input'][i%3]
            if kind=='choice':
                practice.append(('choice','Выбери форму to be.',f'{subject} ___ {ending}.',verb,
                    [v for v in ['am','is','are'] if v!=verb],f'{subject} требует {verb}.'))
            elif kind=='build':
                sentence=f'{subject} {verb} {ending}.'
                practice.append(('build','Собери фразу.','',sentence,(),f'{subject} + {verb}.',None,translation))
            else:
                practice.append(('input','Вставь форму to be.',f'{subject} ___ {ending}.',verb,(),f'{subject} требует {verb}.'))
        return practice

    # Focused lessons with their own examples, explanations and distinct checks.
    focused = [
      ('be-description','Описываем людей и предметы','Говорим, какой человек, предмет или животное.',
       ['С одним человеком, животным или предметом используем is: The cat is small. С we/they — are.'],
       [('I am happy.','Я рада.'),('The cats are small.','Кошки маленькие.')],
       [('I','am','happy','Я рада.'),('You','are','kind','Ты добрый.'),('He','is','tall','Он высокий.'),('She','is','nice','Она милая.'),('It','is','small','Оно маленькое.'),('We','are','happy','Мы счастливы.'),('They','are','funny','Они забавные.'),('The dog','is','brown','Собака коричневая.'),('The cats','are','black','Кошки чёрные.'),('My mother','is','kind','Моя мама добрая.'),('My friends','are','nice','Мои друзья хорошие.'),('The book','is','new','Книга новая.')],
       [('choice','Исправь ошибку.','The dogs is big.','The dogs are big.',['The dogs am big.','The dogs is big.'],'Несколько собак: are.'),('input','Вставь форму.','The bird ___ yellow.','is',(),'Одна птица: is.'),('build','Собери описание.','','My father is tall.',(),'Один человек: is.',None,'Мой папа высокий.'),('choice','Выбери верно.','We ___ happy.','are',['is','am'],'We требует are.'),('choice','Послушай описание.','','small',['tall','kind'],'В записи звучит small.','The cat is small.'),('input','Допиши.','I ___ kind.','am',(),'С I употребляем am.'),('build','Собери фразу.','','They are funny.',(),'They требует are.',None,'Они забавные.'),('choice','Исправь ошибку.','She are nice.','She is nice.',['She am nice.','She are nice.'],'С she употребляем is.'),('input','Вставь слово.','The books ___ new.','are',(),'Несколько книг: are.'),('choice','Выбери предложение.','Оно зелёное.','It is green.',['It are green.','It am green.'],'С it употребляем is.')]),
      ('be-place','Говорим, где кто находится','Указываем простые места: дома, в школе и в парке.',
       ['Место ставим после формы to be: I am at home. The books are on the table.'],
       [('I am at school.','Я в школе.'),('The ball is under the bed.','Мяч под кроватью.')],
       [('I','am','at home','Я дома.'),('You','are','at school','Ты в школе.'),('He','is','in the park','Он в парке.'),('She','is','at home','Она дома.'),('It','is','under the bed','Оно под кроватью.'),('We','are','in the room','Мы в комнате.'),('They','are','at school','Они в школе.'),('The book','is','on the table','Книга на столе.'),('The shoes','are','under the bed','Туфли под кроватью.'),('My father','is','at work','Мой папа на работе.'),('The cat','is','in the box','Кошка в коробке.'),('The children','are','in the park','Дети в парке.')],
       [('choice','Выбери форму.','The ball ___ under the bed.','is',['am','are'],'Один мяч: is.'),('input','Допиши.','The children ___ at school.','are',(),'Несколько детей: are.'),('build','Собери фразу.','','I am at home.',(),'С I употребляем am.',None,'Я дома.'),('choice','Послушай место.','','at school',['at home','in the park'],'В записи сказано at school.','We are at school.'),('choice','Исправь ошибку.','The books is on the table.','The books are on the table.',['The books am on the table.','The books is on the table.'],'Книг несколько: are.'),('input','Вставь слово.','My sister ___ in the room.','is',(),'Одна сестра: is.'),('build','Собери фразу.','','They are in the park.',(),'They требует are.',None,'Они в парке.'),('choice','Выбери верную форму.','You ___ at home.','are',['is','am'],'You требует are.'),('input','Допиши форму.','The cat ___ under the bed.','is',(),'Одна кошка: is.'),('choice','Исправь ошибку.','We is at school.','We are at school.',['We am at school.','We is at school.'],'We требует are.')]),
      ('be-short','Используем сокращения','Учимся читать и писать I’m, he’s, she’s, it’s, we’re, they’re.',
       ['I am = I’m; he is = he’s; she is = she’s; it is = it’s; we are = we’re; they are = they’re.'],
       [("I’m happy.",'Я рада.'),("They’re at home.",'Они дома.')],
       [], []),
      ('be-negative','Говорим, что это не так','Добавляем not после am, is или are.',
       ['Отрицание строится так: I am not; he is not; they are not. Сокращения: isn’t, aren’t.'],
       [('I am not sad.','Я не грущу.'),('The cats are not small.','Кошки не маленькие.')],
       [('I','am','not sad','Я не грущу.'),('You','are','not late','Ты не опоздал.'),('He','is','not tall','Он не высокий.'),('She','is','not sad','Она не грустит.'),('It','is','not big','Оно не большое.'),('We','are','not tired','Мы не устали.'),('They','are','not at home','Их нет дома.'),('The dog','is','not black','Собака не чёрная.'),('The books','are','not new','Книги не новые.'),('My mother','is','not angry','Моя мама не сердится.'),('The children','are','not sad','Дети не грустят.'),('I','am','not cold','Мне не холодно.')],
       [('choice','Выбери отрицание.','The dog ___ big.','is not',['are not','am not'],'Одна собака: is not.'),('input','Вставь not после to be.','We are ___ tired.','not',(),'В отрицании not идёт после are.'),('build','Собери отрицание.','','I am not sad.',(),'I am + not.',None,'Я не грущу.'),('choice','Исправь ошибку.','They is not at home.','They are not at home.',['They am not at home.','They is not at home.'],'They требует are.'),('choice','Послушай отрицание.','','isn’t',['aren’t','am not'],'В записи звучит isn’t.','He isn’t tall.'),('input','Напиши краткую форму.','is not = ___','isn’t',(),'Is not сокращается до isn’t.',None,None,["isn't"]),('build','Собери фразу с aren’t.','','They aren’t sad.',(),'They are not = they aren’t.',None,'Они не грустят.'),('choice','Выбери верную фразу.','We ___ at school.','are not',['is not','am not'],'We употребляет are.'),('input','Допиши отрицание.','My cat is ___ black.','not',(),'Not следует за is.'),('choice','Исправь ошибку.','She are not tired.','She is not tired.',['She am not tired.','She are not tired.'],'She требует is.')]),
      ('be-question','Задаём вопросы','Ставим am, is или are перед тем, о ком спрашиваем.',
       ['Вопрос: Am I...? Is he/she/it...? Are you/we/they...? Знак вопроса ставим в конце.'],
       [('Are you ready?','Ты готова?'),('Is the cat small?','Кошка маленькая?')],
       [], []),
      ('be-answer','Отвечаем коротко','Отвечаем Yes или No и повторяем am, is или are.',
       ['Короткий ответ: Yes, I am. No, I am not. Для he/she — Yes, he/she is; для you/we/they — Yes, ... are.'],
       [('Are you ready? Yes, I am.','Ты готова? Да.'),('Is he at home? No, he is not.','Он дома? Нет.')],
       [], []),
      ('be-wh','Задаём специальные вопросы','Спрашиваем кто, какой, где и сколько лет.',
       ['Who is...? — Кто? What is...? — Что? Where is...? — Где? How old is...? — Сколько лет?'],
       [('Who is he?','Кто он?'),('Where are they?','Где они?')],
       [], []),
    ]

    special_practice = {
      'be-short': [
       ('choice','Сократи I am.','I am happy.','I’m happy.',['I’s happy.','I’re happy.'],'I am сокращается до I’m.'),
       ('build','Собери фразу с he’s.','','He’s at home.',(),'He is сокращается до he’s.',None,'Он дома.'),
       ('input','Напиши сокращение she is.','she is','she’s',(),'She is сокращается до she’s.',None,None,"she's"),
       ('choice','Выбери сокращение it is.','It is small.','It’s small.',['It’re small.','It’m small.'],'It is сокращается до it’s.'),
       ('choice','Послушай сокращение.','','we’re',['we’s','we’m'],'В записи звучит we’re.','We’re ready.'),
       ('build','Собери фразу с they’re.','','They’re at school.',(),'They are сокращается до they’re.',None,'Они в школе.'),
       ('input','Напиши сокращение you are.','you are','you’re',(),'You are сокращается до you’re.',None,None,"you're"),
       ('choice','Исправь ошибку.','She’re kind.','She’s kind.',['She’m kind.','She’re kind.'],'She is сокращается до she’s.'),
       ('build','Собери фразу о себе.','','I’m eight.',(),'I am сокращается до I’m.',None,'Мне восемь лет.'),
       ('input','Сократи два первых слова.','They are ready. → ___ ready.','they’re',(),'They are сокращается до they’re.'),
       ('choice','Выбери верное сокращение.','You are nice.','You’re nice.',['You’s nice.','You’m nice.'],'You are сокращается до you’re.'),
       ('build','Собери фразу с it’s.','','It’s a cat.',(),'It is сокращается до it’s.',None,'Это кошка.'),
      ],
      'be-question': [
       ('choice','Выбери начало вопроса.','___ you ready?','Are',['Is','Am'],'С you вопрос начинается с are.'),
       ('build','Собери вопрос.','','Is he happy?',(),'Is ставим перед he.',None,'Он счастлив?'),
       ('input','Вставь первое слово.','___ the cat small?','Is',(),'Один предмет: Is the cat...?'),
       ('choice','Исправь порядок слов.','You are at home?','Are you at home?',['Is you at home?','You are at home?'],'Вопрос начинается с are.'),
       ('choice','Послушай вопрос.','','Are they ready?',['Is they ready?','Am they ready?'],'С they задаём вопрос через are.','Are they ready?'),
       ('input','Вставь первое слово.','___ she happy?','Is',(),'С she вопрос начинается с is.'),
       ('build','Собери вопрос.','','Are we friends?',(),'Are ставим перед we.',None,'Мы друзья?'),
       ('choice','Выбери начало вопроса.','___ your father at home?','Is',['Are','Am'],'Один человек: is.'),
       ('input','Напиши первое слово.','___ I late?','Am',(),'Вопрос с I начинается с am.'),
       ('choice','Исправь ошибку.','Are the book new?','Is the book new?',['Am the book new?','Are the book new?'],'Одна книга: is.'),
       ('build','Преврати фразу в вопрос.','You are tired.','Are you tired?',(),'Вопрос к you начинается с are.',None,'Ты устала?'),
       ('choice','Выбери верный вопрос.','The children are here.','Are the children here?',['Is the children here?','Am the children here?'],'С несколькими детьми употребляем are.'),
      ],
      'be-answer': [
       ('choice','Скажи, что ты готова.','Are you ready?','Yes, I am.',['Yes, I is.','Yes, I are.'],'С I отвечаем I am.'),
       ('build','Ответь отрицательно.','Is Max at school?','No, he is not.',(),'Для he: is not.',None,'Нет.'),
       ('input','Закончи ответ.','Is she kind? Yes, she ___ .','is',(),'Для she в коротком ответе используем is.'),
       ('choice','Ответь по смыслу: дети дома.','Are the children at home? Yes.','Yes, they are.',['Yes, they is.','Yes, they am.'],'В коротком ответе they are.'),
       ('choice','Послушай короткий ответ.','','No, I am not.',['No, I is not.','No, I are not.'],'В записи звучит No, I am not.','Are you cold? No, I am not.'),
       ('input','Вставь форму в ответ.','Are we late? No, we ___ .','are not',(),'Отрицательный ответ: we are not.',None,None,['are not',"aren't"]),
       ('build','Ответь утвердительно.','Is Ben seven?','Yes, he is.',(),'Для he: is.',None,'Да.'),
       ('choice','Дай отрицательный ответ.','Is it big? No.','No, it is not.',['No, it are not.','No, it am not.'],'Для it употребляем is.'),
       ('input','Закончи ответ.','Are the books new? Yes, they ___ .','are',(),'Для they употребляем are.'),
       ('choice','Исправь ответ.','Is she kind? Yes, she are.','Yes, she is.',['Yes, she am.','Yes, she are.'],'Для she употребляем is.'),
       ('build','Ответь за себя и подругу.','Are you friends?','Yes, we are.',(),'Для we употребляем are.',None,'Да.'),
       ('choice','Бену девять. Ответь на вопрос.','Is Ben nine?','Yes, he is.',['Yes, he are.','Yes, he am.'],'Для he употребляем is.'),
      ],
      'be-wh': [
       ('choice','Спроси, кто он.','___ is he?','Who',['Where','How old'],'Who значит «кто».'),
       ('build','Собери вопрос о месте.','','Where is she?',(),'Where спрашивает о месте.',None,'Где она?'),
       ('input','Вставь слово: сколько лет.','___ old is Ben?','How',(),'Вопрос о возрасте начинается How old.'),
       ('choice','Исправь порядок слов.','Where they are?','Where are they?',['Where is they?','Where they are?'],'Вопрос: Where + are + they.'),
       ('choice','Послушай вопрос о человеке.','','Who is he?',['Where is he?','How old is he?'],'В записи спрашивают «кто он?».','Who is he?'),
       ('input','Вставь слово: где.','___ are the pencils?','Where',(),'Where спрашивает о месте.'),
       ('build','Собери вопрос о цвете.','','What colour is the bag?',(),'What colour спрашивает о цвете.',None,'Какого цвета рюкзак?'),
       ('choice','Как спросить «кто она»?','Кто она?','Who is she?',['Where is she?','How old is she?'],'Who значит «кто».'),
       ('input','Вставь форму to be.','How old ___ you?','are',(),'С you употребляем are.'),
       ('choice','Исправь ошибку.','Where is the children?','Where are the children?',['Where am the children?','Where is the children?'],'The children — несколько: are.'),
       ('build','Собери вопрос «что это».','','What is it?',(),'What is it? спрашивает, что это.',None,'Что это?'),
       ('choice','Выбери вопрос о возрасте.','Сколько лет Мие?','How old is Mia?',['Where is Mia?','Who is Mia?'],'How old спрашивает возраст.'),
      ],
    }
    special_checks = {
      'be-question': [
       ('choice','Выбери начало вопроса.','___ I ready?','Am',['Is','Are'],'С I вопрос начинается с am.'),
       ('build','Собери вопрос о Томе.','','Is Tom at home?',(),'Is ставим перед Tom.',None,'Том дома?'),
       ('input','Вставь форму to be.','___ they happy?','Are',(),'С they вопрос начинается с are.'),
       ('choice','Исправь порядок слов.','She is ready?','Is she ready?',['Are she ready?','She is ready?'],'Вопрос начинается с is.'),
       ('choice','Послушай вопрос.','','Are the dogs here?',['Is the dogs here?','Am the dogs here?'],'С dogs употребляем are.','Are the dogs here?'),
       ('input','Вставь первое слово.','___ it a cat?','Is',(),'С it вопрос начинается с is.'),
       ('build','Собери вопрос о родителях.','','Are your parents kind?',(),'Parents — несколько человек: are.',None,'Твои родители добрые?'),
       ('choice','Выбери начало вопроса.','___ Ben nine?','Is',['Are','Am'],'Ben — один человек: is.'),
       ('input','Вставь первое слово.','___ you tired?','Are',(),'С you вопрос начинается с are.'),
       ('choice','Исправь ошибку.','Is the books new?','Are the books new?',['Am the books new?','Is the books new?'],'Books — несколько: are.'),
      ],
      'be-answer': [
       ('choice','Дай короткий ответ.','Are you happy? Yes.','Yes, I am.',['Yes, I is.','Yes, I are.'],'С I отвечаем I am.'),
       ('build','Ответь отрицательно.','Is Lily tired?','No, she is not.',(),'Для she: is not.',None,'Нет.'),
       ('input','Закончи ответ.','Is Tom seven? Yes, he ___ .','is',(),'Для he употребляем is.'),
       ('choice','Ответь по смыслу.','Are the cats black? The cats are black.','Yes, they are.',['Yes, they is.','Yes, they am.'],'Для they употребляем are.'),
       ('choice','Послушай короткий ответ.','','No, he is not.',['No, he are not.','No, he am not.'],'В записи звучит No, he is not.','Is he sad? No, he is not.'),
       ('input','Вставь форму в ответ.','Is your sister at home? No, she ___ .','is not',(),'Отрицательный ответ: she is not.',None,None,['is not',"isn't"]),
       ('build','Ответь утвердительно.','Are the twins at home?','Yes, they are.',(),'Для they употребляем are.',None,'Да.'),
       ('choice','Дай отрицательный ответ.','Are the pencils new? No.','No, they are not.',['No, they is not.','No, they am not.'],'Для they употребляем are.'),
       ('input','Закончи ответ.','Are your parents ready? Yes, they ___ .','are',(),'Для they употребляем are.'),
       ('choice','Исправь ответ.','Are your friends nice? Yes, they is.','Yes, they are.',['Yes, they am.','Yes, they is.'],'Для they употребляем are.'),
      ],
      'be-wh': [
       ('choice','Спроси, кто она.','___ is she?','Who',['Where','How old'],'Who значит «кто».'),
       ('build','Собери вопрос о месте.','','Where is the dog?',(),'Where спрашивает о месте.',None,'Где собака?'),
       ('input','Вставь слова для вопроса о возрасте.','___ ___ is Kate?','How old',(),'How old спрашивает о возрасте.'),
       ('choice','Исправь порядок слов.','Where the boys are?','Where are the boys?',['Where is the boys?','Where the boys are?'],'Вопрос: Where + are + the boys.'),
       ('choice','Послушай вопрос о месте.','','Where is my bag?',['Who is my bag?','How old is my bag?'],'Where спрашивает о месте.','Where is my bag?'),
       ('input','Спроси, кто твой учитель.','___ is your teacher?','Who',(),'Who спрашивает о человеке.'),
       ('build','Собери вопрос о цвете.','','What colour is your hat?',(),'What colour спрашивает о цвете.',None,'Какого цвета твоя шляпа?'),
       ('choice','Выбери вопрос «Что это?».','Что это?','What is that?',['Where is that?','Who is that?'],'What спрашивает о предмете.'),
       ('input','Вставь форму to be.','How old ___ your sister?','is',(),'Одна сестра: is.'),
       ('choice','Исправь ошибку.','Who are your mother?','Who is your mother?',['Who am your mother?','Who are your mother?'],'Один человек: is.'),
      ],
    }
    special_checks['be-short'] = [
       ('choice','Выбери сокращение для I am.','I am nine.','I’m nine.',['I’s nine.','I’re nine.'],'I am сокращается до I’m.'),
       ('input','Напиши сокращение he is.','he is','he’s',(),'He is сокращается до he’s.',None,None,"he's"),
       ('build','Собери фразу с сокращением.','','She’s nice.',(),'She is = she’s.',None,'Она милая.'),
       ('choice','Исправь ошибку.','We’s ready.','We’re ready.',['We’m ready.','We’s ready.'],'We are сокращается до we’re.'),
       ('choice','Послушай сокращение.','','they’re',['they’s','they’m'],'В записи звучит they’re.','They’re at home.'),
       ('input','Напиши сокращение it is.','it is','it’s',(),'It is сокращается до it’s.',None,None,"it's"),
       ('build','Собери фразу о нас.','','We’re at home.',(),'We are = we’re.',None,'Мы дома.'),
       ('choice','Выбери форму.','You are kind.','You’re kind.',['You’s kind.','You’m kind.'],'You are сокращается до you’re.'),
       ('input','Напиши сокращение we are.','we are','we’re',(),'We are сокращается до we’re.',None,None,"we're"),
       ('choice','Исправь ошибку.','He’re tall.','He’s tall.',['He’m tall.','He’re tall.'],'He is сокращается до he’s.'),
    ]

    for data in focused:
        mid, title, description, rules, examples, entries, checks = data
        practice = special_practice[mid] if mid in special_practice else make_rows(entries)
        module(mid, title, description, rules, examples, practice, special_checks.get(mid, checks))

    # Possessive adjectives and pointing words are separate grammar modules.
    poss_practice = [
      ('choice','Кому принадлежит рюкзак?','I have a bag. It is ___ bag.','my',['your','his'],'I говорю о своём рюкзаке: my.'),
      ('build','Собери фразу о твоей книге.','','This is your book.',(),'Your — твой или твоя.',None,'Это твоя книга.'),
      ('input','Вставь слово: его.','Ben has a ball. It is ___ ball.','his',(),'Ben — мальчик: his.'),
      ('choice','Выбери слово о маминой шляпе.','Mum has a hat. It is ___ hat.','her',['his','my'],'Для мамы: her.'),
      ('choice','Чья миска у кота?','The cat has a bowl. It is ___ bowl.','its',['their','our'],'Для животного: its.'),
      ('build','Собери фразу о нашем доме.','','This is our house.',(),'Our значит «наш/наша».',None,'Это наш дом.'),
      ('input','Вставь слово: их.','The children have books. These are ___ books.','their',(),'Для нескольких владельцев: their.'),
      ('choice','Исправь ошибку.','Anna has a doll. It is his doll.','Anna has a doll. It is her doll.',['Anna has a doll. It is my doll.','Anna has a doll. It is his doll.'],'Anna — девочка: her doll.'),
      ('build','Собери фразу о моём папе.','','My father is kind.',(),'My значит «мой».',None,'Мой папа добрый.'),
      ('choice','Послушай и выбери слово.','','their',['our','his'],'В записи сказано their.','Their bags are here.'),
      ('input','Вставь слово: твой.','You have a pen. It is ___ pen.','your',(),'Для you используем your.'),
      ('choice','Выбери слово о птице и её гнезде.','The bird has a nest. It is ___ nest.','its',['her','our'],'Для животного используем its.'),
    ]
    poss_check = [
      ('choice','Выбери слово о своей книге.','I have a book. It is ___ book.','my',['his','their'],'I и my говорят о себе.'),
      ('input','Вставь слово: её.','Lily has a cat. It is ___ cat.','her',(),'Lily — девочка: her.'),
      ('build','Собери фразу о его мяче.','','This is his ball.',(),'His значит «его».',None,'Это его мяч.'),
      ('choice','Исправь ошибку.','We have a dog. It is their dog.','We have a dog. It is our dog.',['We have a dog. It is his dog.','We have a dog. It is their dog.'],'We — мы: our dog.'),
      ('choice','Послушай слово о принадлежности.','','your',['my','her'],'В записи звучит your.','Is this your bag?'),
      ('input','Вставь слово: их.','Tom and Ben have bikes. These are ___ bikes.','their',(),'Несколько владельцев: their.'),
      ('build','Собери фразу о её маме.','','Her mother is nice.',(),'Her значит «её».',None,'Её мама милая.'),
      ('choice','Выбери слово для собачьей миски.','The dog has a bowl. It is ___ bowl.','its',['his','our'],'Для животного: its.'),
      ('input','Вставь слово: наш.','We like ___ school.','our',(),'We используем с our.'),
      ('choice','Кому принадлежат книги?','The girls have books. They are ___ books.','their',['my','his'],'У девочек несколько владелиц: their.'),
    ]
    module('possessives','Мой, твой, его и её','Показываем, кому принадлежат вещи.',
           ['my — мой; your — твой; his — его; her — её; its — его/её для животного или предмета; our — наш; their — их. Ставим это слово перед названием вещи.'],
           [('my book','моя книга'),('Their bags are blue.','Их рюкзаки синие.')], poss_practice, poss_check)

    demo_practice = [
      ('choice','Выбери близкий предмет в единственном числе.','___ is a book in my hand.','This',['That','These'],'This — близко и один предмет.'),
      ('build','Собери фразу о далёком мяче.','','That is a ball.',(),'That — далеко, один предмет.',None,'То — мяч.'),
      ('input','Вставь слово: эти.','___ are my pens here.','These',(),'These — близко и несколько предметов.'),
      ('choice','Выбери далёкие предметы.','___ are stars in the sky.','Those',['This','That'],'Those — далеко и несколько.'),
      ('choice','Исправь ошибку: один предмет рядом.','These is my book.','This is my book.',['Those are my book.','These is my book.'],'Один предмет рядом: this is.'),
      ('build','Собери фразу о близких яблоках.','','These are apples.',(),'These — близко и больше одного.',None,'Это яблоки рядом.'),
      ('input','Вставь слово: та (далеко).','___ is a tree over there.','That',(),'That — далеко и один предмет.'),
      ('choice','Послушай и выбери слово.','','Those',['This','These'],'В записи звучит those.','Those are birds.'),
      ('choice','Сколько предметов? Выбери форму.','One cup here: ___ is my cup.','This',['These','Those'],'Один предмет здесь: this.'),
      ('build','Собери фразу о тех книгах.','','Those are books.',(),'Those — далеко и несколько.',None,'Вон те книги.'),
      ('input','Вставь слово: эти (рядом).','___ are flowers here.','These',(),'Несколько предметов рядом: these.'),
      ('choice','Выбери близкую игрушку.','___ is my toy here.','This',['Those','These'],'Одна игрушка рядом: this.'),
    ]
    demo_check = [
      ('choice','Близко, один карандаш.','___ is my pencil here.','This',['That','These'],'This — близко, один.'),
      ('input','Вставь слово: те (далеко).','___ are birds over there.','Those',(),'Those — далеко и несколько.'),
      ('build','Собери предложение о близких книгах.','','These are books.',(),'These — близко, несколько.',None,'Это книги рядом.'),
      ('choice','Исправь ошибку: далёкий один предмет.','Those is a tree.','That is a tree.',['These are a tree.','Those is a tree.'],'Один предмет далеко: that is.'),
      ('choice','Послушай указательное слово.','','That',['This','These'],'В записи звучит that.','That is a house.'),
      ('input','Вставь слово: этот, рядом.','___ is a red ball in my hand.','This',(),'Один предмет близко: this.'),
      ('build','Собери предложение о дальних звёздах.','','Those are stars.',(),'Those — далеко, несколько.',None,'Вон те звёзды.'),
      ('choice','Один предмет далеко.','___ is a kite over there.','That',['This','Those'],'Один предмет далеко: that.'),
      ('input','Вставь слово: эти, рядом.','___ are my shoes here.','These',(),'Несколько предметов рядом: these.'),
      ('choice','Выбери форму для нескольких предметов.','___ are houses over there.','Those',['That','This'],'Несколько далеко: those.'),
    ]
    module('demonstratives','Этот, тот, эти и те','Выбираем слово по расстоянию и числу предметов.',
           ['this — этот/эта/это рядом, один; that — тот/та/то далеко, один; these — эти рядом, несколько; those — те далеко, несколько. This/that + is; these/those + are.'],
           [('This is my bag.','Это мой рюкзак рядом.'),('Those are trees over there.','Вон те деревья.')], demo_practice, demo_check)

    return catalog
