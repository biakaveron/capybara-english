"""Уроки по дереву Лили. Имена в заданиях соответствуют портретам в приложении."""
def add_family(catalog, choice, build):
    section='family-tree'
    catalog['sections'].insert(0,dict(id=section,title='Семья Лили',icon='🌳',
        description='Семейное дерево, рассказы и игры про родственников.'))
    def module(mid,title,description,rules,examples,practice,checks):
        for bank,rows in [('learn',practice),('test',checks)]:
            for i,q in enumerate(rows):
                q.update(id=f'{mid}-{bank}-{i+1:02}',moduleId=mid,skills=[mid],themes=['family'],difficulty=1)
                if bank=='test': q['checkOnly']=True
                if q['kind']=='build': q['acceptedAnswers']=[q['answer']]
        catalog['modules'].append(dict(id=mid,section=section,title=title,description=description,
            rules=rules,examples=[dict(en=a,ru=b) for a,b in examples],tasks=practice,
            assessmentTasks=checks,prerequisites=[]))
    people=['George','Mary','David','Sarah','Kate','Tom','Lily','Max','Ben']
    kin=[
        ('Lily','brother','Max','брат'),('Lily','mother','Sarah','мама'),('Lily','father','David','папа'),
        ('Lily','aunt','Kate','тётя'),('Lily','uncle','Tom','дядя'),('Lily','cousin','Ben','двоюродный брат'),
        ('Lily','grandmother','Mary','бабушка'),('Lily','grandfather','George','дедушка'),
        ('Max','sister','Lily','сестра'),('Sarah','daughter','Lily','дочь'),('David','son','Max','сын'),
        ('Kate','brother','David','брат'),('Tom','son','Ben','сын'),('Ben','mother','Kate','мама'),
        ('Ben','father','Tom','папа'),('Ben','uncle','David','дядя'),('Ben','aunt','Sarah','тётя'),
        ('Ben','grandma','Mary','бабушка'),('Ben','grandpa','George','дедушка'),
        ('Max','cousin','Ben','двоюродный брат'),('Max','mum','Sarah','мама'),('Max','dad','David','папа'),
        ('George','daughter','Kate','дочь'),('Mary','son','David','сын'),('Mary','granddaughter','Lily','внучка'),
        ('David','sister','Kate','сестра')]
    def find(row):
        who,role,name,ru=row
        return choice(f'Говорит {who}. Нажми на нужный портрет.','',people,people.index(name),
            audioOnly=True,speech=f'I am {who}. Show me my {role}.',treePick=True,focus=who,
            explanation=f'{name} — {ru} для {who}. {name} is {who}’s {role}.')
    module('family-find','Найди на дереве','Послушай героев и выбери портрет.',
        ['Сверху бабушка и дедушка. Их дети — David и Kate. У David и Sarah двое детей, у Kate и Tom — один.',
         'Сначала найди того, кто говорит. My значит «мой» или «моя».'],
        [('Show me my brother.','Покажи моего брата.'),('This is my aunt.','Это моя тётя.')],
        list(map(find,kin[:12])),list(map(find,kin[12:])))
    def relation(row,i):
        who,role,name,ru=row
        other=['sister','brother','mother','son','father','daughter','aunt','uncle','cousin']
        wrong=[x for x in other[i%6:]+other if x!=role][:2]
        text=f'Who is {name} to {who}?' if i%2==0 else f'{name} is {who}’s ___.'
        return choice('Кем приходится один герой другому?',text,[role,*wrong],0,
            figure=dict(type='family',focus=who),explanation=f'{name} — {ru} для {who}. {name} is {who}’s {role}.')
    def pairs(rows,who):
        return dict(kind='matching',prompt=f'Соедини имена и родственные связи. Говорит {who}.',
            stimulus='',figure=dict(type='family',focus=who),pairs=[dict(left=name,right=role) for name,role in rows],
            explanation=' · '.join(f'{name} — {role}' for name,role in rows))
    practice=[relation(r,i) for i,r in enumerate(kin[::2])]
    checks=[relation(r,i) for i,r in enumerate(kin[1::2])]
    practice.extend([pairs([('Sarah','mother'),('Ben','cousin'),('Max','brother')],'Lily'),
        pairs([('David','uncle'),('Kate','mother'),('Tom','father')],'Ben')])
    checks.append(pairs([('Mary','grandmother'),('Lily','sister'),('Tom','uncle')],'Max'))
    module('family-roles','Кто кому кем приходится?','Меняем рассказчика и соединяем пары стилусом.',
        ['Читай от имени с маленьким хвостиком ’s. Lily’s brother — брат Лили.',
         'Один и тот же Max — брат для Lily и сын для Sarah. Cousin — двоюродный брат или сестра.'],
        [('Who is Sarah to Lily?','Кем Сара приходится Лили?'),('Lily is Sarah’s daughter.','Лили — дочь Сары.')],practice,checks)
    stories=[
      ('I am Lily. My brother Max is six. I am eight.','Сколько лет Максу?','six','eight','ten','Максу шесть, а Лили восемь.'),
      ('My name is Ben. Tom is my dad. He is a cook.','Кем работает папа Бена?','a cook','a doctor','a driver','Папа Бена Том — повар.'),
      ('I am Max. My dad is in the garden. My mum is at home.','Кто в саду?','Dad','Mum','Max','В саду папа Макса.'),
      ('This is my cousin Ben. He is seven. He likes football.','Кем рассказчику приходится Бен?','cousin','brother','uncle','Бен — двоюродный брат.'),
      ('Mary and George are my grandparents. They have a little dog.','Кто есть у бабушки и дедушки?','a dog','a cat','a fish','У бабушки и дедушки маленькая собака.'),
      ('My aunt is Kate. Her son is Ben. He is at school.','Как зовут сына Кейт?','Ben','David','George','Сына Кейт зовут Бен.'),
      ('I am Sarah. Lily is my daughter. She is in the kitchen.','Где дочь Сары?','in the kitchen','in the garden','at school','Лили на кухне.'),
      ('My name is Kate. My brother David is a teacher. I am a doctor.','Кем работает брат Кейт?','a teacher','a doctor','a cook','Дэвид — учитель.'),
      ('This is Lily. Her brother is Max. They are at the park.','Где дети?','at the park','at home','at school','Оба ребёнка в парке.'),
      ('Ben is seven. His cousin Lily is eight. Max is six.','Кому восемь лет?','Lily','Ben','Max','Лили восемь лет.'),
      ('I am George. My son is David. My daughter is Kate.','Как зовут дочь Джорджа?','Kate','Mary','Lily','Кейт — дочь Джорджа.'),
      ('I am Mary. My granddaughter Lily likes apples. My grandson Ben likes pears.','Кто любит груши?','Ben','Lily','Mary','Внук Бен любит груши.'),
      ('I am David. My son is in the garden. My daughter is at school.','Кто сейчас в школе?','my daughter','my son','my sister','В школе дочь Дэвида.'),
      ('My grandparents are at home. Grandma is reading. Grandpa is sleeping.','Кто читает?','Grandma','Grandpa','Mum','Читает бабушка.'),
      ('My parents are Sarah and David. My brother is Max.','Кто это рассказывает?','Lily','Max','Ben','У Лили брат Макс.'),
      ('I am Ben. My cousins are Lily and Max. We play together.','Сколько у Бена двоюродных братьев и сестёр вместе?','two','one','three','Лили и Макс — двое.')]
    def listen(r):
        story,prompt,right,x,y,why=r
        return choice(prompt,'',[right,x,y],0,audioOnly=True,speech=story,explanation=why)
    phrases=[('They are my parents.','Это мои родители.'),('My sister is eight.','Моей сестре восемь лет.'),
        ('Ben is my cousin.','Бен — мой двоюродный брат.'),('My uncle is a cook.','Мой дядя — повар.'),
        ('My grandparents are at home.','Мои бабушка и дедушка дома.'),('My aunt is a doctor.','Моя тётя — врач.'),
        ('My brother is six.','Моему брату шесть лет.'),('This is my daughter.','Это моя дочь.')]
    def story_bank(chunk,lines):
        return [listen(r) for r in chunk]+[build(en,ru,explanation=en+' — '+ru) for en,ru in lines]
    module('family-story','Рассказы о семье','Послушай короткие истории и составь фразы.',
        ['Сначала послушай всю историю. Во второй раз обрати внимание на имя, место или число из вопроса.'],
        [('My parents are at home.','Мои родители дома.')],story_bank(stories[:8],phrases[:4]),story_bank(stories[8:],phrases[4:]))
