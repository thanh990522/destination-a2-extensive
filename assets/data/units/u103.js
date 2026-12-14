/* Review 3 · Units 7, 8 and 9 · Destination A2, pp. 40–41.
   Keep the printed numbers 1–44. Each item in C is worth two marks.
   The six extra practice cards are separate from the 50 book marks. */
window.A2_UNITS[103] = {
  n: 103, type: 'Review', title: 'Units 7, 8 and 9',
  focus: 'Vocabulary and grammar review',
  book: 'Destination A2 · Review 3 · pages 40–41',
  goals: ['Use sports words and expressions to talk about a match.', 'Describe what was happening when something interrupted a game.', 'Give instructions and choose the right verb form after other verbs.'],
  audio: {},
  stages: [
    { id: 'start', skill: 'start', icon: '🔁', name: 'Review 3', caption: 'Units 7, 8 and 9.' },
    { id: 'vocab', skill: 'vocab', icon: '📚', name: 'Vocabulary', caption: 'Book exercises A–C → extra vocabulary challenge.' },
    { id: 'grammar', skill: 'grammar', icon: '🧩', name: 'Grammar', caption: 'Book exercises D–F → extra grammar challenge.' },
    { id: 'review', skill: 'review', icon: '🏁', name: 'Finish', caption: 'Book score, can-do list and homework.' }
  ],
  cards: [
    { id: 'cover', stage: 'start', type: 'cover', title: 'Review ==3==' },

    /* Vocabulary · book page 40 */
    { id: 'exA', stage: 'vocab', type: 'practice', book: 'A', page: 40, numStart: 1, tag: 'Vocabulary · book', title: 'Exercise ==A==', lead: 'Read the text below. Use the words in capitals at the ends of the lines to form words that fit the gaps grammatically and in meaning.', cols: true,
      items: [
        { q: 'Ice hockey is a very ___ game to watch and Atanoli Tarasov was its father in Russia.', a: 'exciting', hint: '**EXCITE**', why: 'An exciting game makes people feel excited.' },
        { q: 'He started an ice hockey programme in 1946. He was a very clever ___.', a: 'trainer', hint: '**TRAIN**' },
        { q: 'Tarasov became ___ for his training techniques.', a: 'famous', hint: '**FAME**' },
        { q: 'He thought that passing the puck was very important and he made his team ___ very hard to do that.', a: ['practise', 'practice'], hint: '**PRACTICE**', why: 'After make + object, use the base verb. British English uses practise for the verb.' },
        { q: 'Vladislav Tretiak became one of the best ___ in ice hockey history because of Anatoli Tarasov!', a: 'players', hint: '**PLAY**', why: 'Use a plural noun after one of the best.' },
        { q: 'While he was the coach, the Soviet national team were the ___ of three Olympic gold medals!', a: 'winners', hint: '**WIN**' }
      ] },
    { id: 'exB', stage: 'vocab', type: 'practice', book: 'B', page: 40, numStart: 7, tag: 'Vocabulary · book', title: 'Exercise ==B==', lead: 'Fill in the blanks with the words given in the box.', cols: true,
      bank: ['fan', 'practice', 'prize', 'racket', 'score', 'ticket'],
      items: [
        { q: 'We have an extra ___ for tomorrow’s final. Do you want to come with us?', a: 'ticket' },
        { q: 'I’m a great ___ of Novak Djokovic.', a: 'fan' },
        { q: 'The ___ was 3–2 when the referee stopped the match.', a: 'score' },
        { q: 'The ___ for the first place in the competition is a trip to Brazil!', a: 'prize' },
        { q: 'I’ve lost my tennis ___. Have you seen it?', a: ['racket', 'racquet'] },
        { q: 'Sorry, I can’t come with you. I’ve got judo ___ at three o’clock.', a: 'practice' }
      ] },
    { id: 'exC', stage: 'vocab', type: 'practice', book: 'C', page: 40, numStart: 13, tag: 'Vocabulary · book · 2 marks each', title: 'Exercise ==C==', lead: 'Complete the second sentence so it means the same as the first. Use two to five words, including the word given.', cols: true,
      items: [
        { q: 'Sarah, did you have a kick boxing lesson last week?\nSarah, ___ kick boxing last week?', a: ['did you do', 'did you do any', 'did you do some'], hint: '**DO**', points: 2 },
        { q: 'Bob lost the match and he was very unhappy.\nBob ___ the match and he was very unhappy.', a: ['did not win', 'didn’t win'], hint: '**NOT**', points: 2 },
        { q: 'David decided to enter the Marathon race next month.\nDavid decided to ___ the Marathon race next month.', a: 'take part in', hint: '**PART**', points: 2 },
        { q: 'I trained very hard, but finally I lost.\nI trained very hard, but ___, I lost.', a: 'in the end', hint: '**END**', points: 2 },
        { q: 'The TV showed a fantastic snowboarding competition last night.\nThere was a fantastic snowboarding competition ___ last night.', a: ['on TV', 'on television', 'on the TV', 'on the television'], hint: '**ON**', points: 2 },
        { q: 'Last Saturday, it was raining heavily, so the referee decided not to start the football match.\nThe referee decided to ___ because it was raining heavily.', a: ['cancel the football match', 'cancel the match', 'cancel the football game', 'cancel the game', 'cancel Saturday’s football match', 'cancel last Saturday’s football match'], hint: '**CANCEL**', points: 2 }
      ] },

    /* Vocabulary · extra challenge */
    { id: 'xv1', stage: 'vocab', type: 'cloze', tag: 'Extra · vocabulary challenge', title: 'Extra 1: ==word families== in a text', lead: 'Change the word in brackets to fit each gap.',
      textTitle: 'My first report for the school paper',
      text: 'I stood at the main [1] to the stadium with my notebook. I was so [2] that I forgot my first question! Then a group of young football [3] came over. Their [4] showed me a photo of their first day of [5].\n\n“Our first pitch was next to a busy road. It was too [6] to play there,” she said. “Now we play here.” The final was the most [7] match of the season. At the last whistle, my hands were shaking with [8]. Both teams shook hands. I took a photo of the eleven [9] holding the cup. My headline was “[10] to our new champions!”',
      items: [
        { a: 'entrance', hint: 'ENTER' }, { a: 'excited', hint: 'EXCITE' }, { a: 'players', hint: 'PLAY' },
        { a: 'trainer', hint: 'TRAIN' }, { a: 'training', hint: 'TRAIN' }, { a: 'dangerous', hint: 'DANGER' },
        { a: 'exciting', hint: 'EXCITE' }, { a: 'excitement', hint: 'EXCITE' }, { a: 'winners', hint: 'WIN' },
        { a: 'Congratulations', hint: 'CONGRATULATE' }
      ] },
    { id: 'xv2', stage: 'vocab', type: 'practice', tag: 'Extra · vocabulary challenge', title: 'Extra 2: ==the right sports word==', lead: 'Choose the word that fits the situation.', cols: true,
      items: [
        { q: 'With ten seconds left, we needed to ___ one more goal to win.', o: ['score', 'reach', 'throw'], a: 'score' },
        { q: 'The goalkeeper held out both hands to ___ the ball.', o: ['drop', 'catch', 'roll'], a: 'catch' },
        { q: 'Minh, keep the ball on the ground. Please ___ it across the floor to me.', o: ['shove', 'catch', 'roll'], a: 'roll' },
        { q: 'Both teams wore blue, so it was hard to tell the ___ apart on the pitch.', o: ['players', 'prizes', 'rackets'], a: 'players' },
        { q: 'The coach can only ___ five of us for the school team.', o: ['cancel', 'select', 'win'], a: 'select' },
        { q: 'The crowd called out our names to ___ us to keep running.', o: ['enter', 'end', 'encourage'], a: 'encourage' },
        { q: 'Win the next match and you’ll ___ the final.', o: ['reach', 'score', 'touch'], a: 'reach' },
        { q: 'She got the fastest time in the 400-metre ___.', o: ['goal', 'race', 'match'], a: 'race' },
        { q: 'You need two long skis for ___, but only one board for snowboarding.', o: ['ice skating', 'surfing', 'skiing'], a: 'skiing' },
        { q: 'Our team trained all winter. We really ___ a day off!', o: ['deserve', 'enter', 'practise'], a: 'deserve' }
      ] },
    { id: 'xv3', stage: 'vocab', type: 'practice', tag: 'Extra · vocabulary challenge', title: 'Extra 3: ==say it another way==', lead: 'Keep the meaning. Use the word in capitals and write **two to five words** in each gap.', cols: true,
      items: [
        { q: 'Can I join the race? → Can I ___ the race?', hint: '**PART**', a: 'take part in' },
        { q: 'We said “Well done!” to Vy for her win. → We ___ her win.', hint: '**ON**', a: ['congratulated Vy on', 'congratulated her on'] },
        { q: 'After a long wait, we finally got in. → We got in ___ after a long wait.', hint: '**END**', a: 'in the end' },
        { q: 'We saw the game on television. → We watched the game ___.', hint: '**TV**', a: ['on TV', 'on the TV'] },
        { q: 'Lan is our team captain. → Lan is the ___ our team.', hint: '**OF**', a: 'captain of' },
        { q: 'I love watching the Tigers. → I’m a big ___ the Tigers.', hint: '**FAN**', a: 'fan of' },
        { q: 'Nam is a very good swimmer. → Nam ___ very well.', hint: '**CAN**', a: 'can swim' },
        { q: 'Bình finished the race after everyone else. → Bình ___ in the race.', hint: '**LAST**', a: ['came last', 'finished last', 'was last', 'came in last', 'finished in last place'] },
        { q: 'Our team won 4–2. → The final ___ 4–2 to us.', hint: '**SCORE**', a: 'score was' },
        { q: 'We train every Friday. → We ___ every Friday.', hint: '**PRACTICE**', a: ['have practice', 'have a practice', 'go to practice', 'have a practice session', 'attend practice'] }
      ] },

    /* Grammar · book page 41 */
    { id: 'exD', stage: 'grammar', type: 'practice', book: 'D', page: 41, numStart: 19, tag: 'Grammar · book', title: 'Exercise ==D==', lead: 'Circle the correct answer.', cols: true,
      items: [
        { q: 'Tatiana agreed {coming|to come} to the stadium with me.', a: 'to come', why: 'Use agree + to + verb.' },
        { q: 'The coach forgot {to tell|tell} us how many rounds to run!', a: 'to tell', why: 'The coach needed to tell us but forgot.' },
        { q: 'When we heard the referee {blow|to blow} the whistle, we stopped playing.', a: 'blow', why: 'We heard the whole action. Use hear + person + base verb.' },
        { q: 'Rebecca {was practising|practised} her shots when it started raining.', a: 'was practising', why: 'Practice was in progress when the rain started.' },
        { q: '{Don’t pass|Pass not} the ball to Terry.', a: 'Don’t pass', why: 'Use don’t + base verb for a negative instruction.' },
        { q: '{Aren’t|Don’t be} late for the match!', a: 'Don’t be', why: 'The base form of be follows don’t.' },
        { q: 'While Jamila was cycling, she {met|was meeting} a friend.', a: 'met', why: 'She met her friend at one point during the ride.' },
        { q: 'They {rode|were riding} their horses when it started snowing.', a: 'were riding', why: 'They were already on their horses when the snow started.' },
        { q: 'She trained very hard and the coach {selected|was selecting} her for the national team.', a: 'selected', why: 'The coach made a decision after her training.' },
        { q: 'My friend suggested {to go|going} to the stadium.', a: 'going', why: 'Use suggest + verb-ing.' }
      ] },
    { id: 'exE', stage: 'grammar', type: 'practice', book: 'E', page: 41, numStart: 29, tag: 'Grammar · book', title: 'Exercise ==E==', lead: 'Choose the correct answer.', cols: true, abc: true,
      items: [
        { q: 'The coach asked us ___ up all the tennis balls.', o: ['to pick', 'pick', 'picking'], a: 'to pick', why: 'Use ask + person + to + verb.' },
        { q: 'Grandpa, do you remember ___ first prize in the marathon? How did you feel?', o: ['to win', 'win', 'winning'], a: 'winning', why: 'Grandpa is looking back at an event in his life.' },
        { q: '___ those tennis rackets!', o: ['Not touch', 'Don’t touch', 'Don’t touching'], a: 'Don’t touch', why: 'A negative instruction starts with don’t + base verb.' },
        { q: 'We watched Roger Federer ___ for two hours before his match against Nadal.', o: ['train', 'to train', 'to training'], a: 'train', why: 'Use watch + person + base verb for the whole session.' },
        { q: 'I heard Mira ___ in the other room, but I didn’t go in.', o: ['talking', 'to talk', 'talk'], a: 'talking', why: 'The speaker heard part of a conversation in progress.' },
        { q: 'While we ___ table tennis at the sports centre, our coach prepared some exercises for us.', o: ['played', 'were playing', 'playing'], a: 'were playing', why: 'The past continuous highlights the game in progress while the coach worked.' },
        { q: 'My sister offered ___ me practise before the final.', o: ['to help', 'helping', 'help'], a: 'to help', why: 'Use offer + to + verb.' },
        { q: 'When we saw someone ___ the neighbour’s car, we started shouting and the thief left.', o: ['to steal', 'steal', 'stealing'], a: 'stealing', why: 'They interrupted the action before the thief could finish.' }
      ] },
    { id: 'exF', stage: 'grammar', type: 'cloze', book: 'F', page: 41, numStart: 37, tag: 'Grammar · book', title: 'Exercise ==F==', lead: 'Open the brackets by putting the verbs in the appropriate form.',
      text: '‘[37] to buy some milk on the way back from the gym,’ said my mum.\n\nI [38] to the sports centre and I was in a hurry because I don’t like to be late. When I [39] there, the captain of the team [40] the ball in the basket and some of the other players [41] around the court. I [42] much time to put on my training shoes before the training session. Then our coach told us [43] into two teams and start [44] a friendly match.',
      items: [
        { a: ['Don’t forget', 'Do not forget'], hint: 'not / forget' }, { a: ['was going', 'went'], hint: 'go' },
        { a: 'arrived', hint: 'arrive' }, { a: 'was throwing', hint: 'throw' }, { a: 'were running', hint: 'run' },
        { a: ['didn’t have', 'did not have'], hint: 'not / have' }, { a: 'to get', hint: 'get' },
        { a: ['playing', 'to play'], show: 'playing / to play', hint: 'play' }
      ] },

    /* Grammar · extra challenge */
    { id: 'xg1', stage: 'grammar', type: 'cloze', tag: 'Extra · grammar challenge', title: 'Extra 1: ==a match in the dark==', lead: 'Use the past simple for completed events and the past continuous for actions in progress.',
      textTitle: 'An unexpected goal',
      text: 'At seven last night, six of us [1] a football match. I [2] in goal and three players [3] towards me. Just as their captain [4] to shoot, all the lights suddenly [5] out.\n\nWhile we [6] in the dark, I [7] a soft noise behind me. I [8] round and [9] two bright eyes in the net. A small dog [10] on our ball!\n\nWhen the lights [11] back on, the dog [12] still [13] in the goal. Its owner [14] onto the pitch and [15] it away. The referee gave us a new ball.',
      items: [
        { a: 'were playing', hint: 'play' }, { a: 'was standing', hint: 'stand' },
        { a: 'were running', hint: 'run' }, { a: 'was getting ready', hint: 'get ready' },
        { a: 'went', hint: 'go' }, { a: 'were waiting', hint: 'wait' }, { a: 'heard', hint: 'hear' },
        { a: 'turned', hint: 'turn' }, { a: 'saw', hint: 'see' }, { a: 'was sitting', hint: 'sit' },
        { a: 'came', hint: 'come' }, { a: 'was', hint: 'be' }, { a: 'sitting', hint: 'sit' },
        { a: 'ran', hint: 'run' }, { a: 'carried', hint: 'carry' }
      ] },
    { id: 'xg2', stage: 'grammar', type: 'practice', tag: 'Extra · grammar challenge', title: 'Extra 2: ==find the mistake==', lead: 'Correct the words in **bold**. Write the correction or the whole sentence.', cols: true,
      items: [
        { t: 'error', q: 'Both teams **was waiting** outside.', a: ['were waiting', 'were', 'Both teams were waiting outside.'], show: 'Both teams **were waiting** outside.' },
        { t: 'error', q: 'I was **runing** when I fell.', a: ['running', 'was running', 'I was running when I fell.'], show: 'I was **running** when I fell.' },
        { t: 'error', q: 'Where **you were sitting** at half-time?', a: ['were you sitting', 'Where were you sitting at half-time?', 'Where were you sitting at half time?'], show: 'Where **were you sitting** at half-time?' },
        { t: 'error', q: 'The ball **hitted** the post twice.', a: ['hit', 'The ball hit the post twice.'], show: 'The ball **hit** the post twice.' },
        { t: 'error', q: '**Don’t to push** the other players!', a: ['Don’t push', 'Don’t push the other players!'], show: '**Don’t push** the other players!' },
        { t: 'error', q: 'Please **to bring** your boots.', a: ['bring', 'Please bring your boots.'], show: 'Please **bring** your boots.' },
        { t: 'error', q: 'My friends agreed **meeting** at six.', a: ['to meet', 'My friends agreed to meet at six.'], show: 'My friends agreed **to meet** at six.' },
        { t: 'error', q: 'I miss **to play** hockey with Mai.', a: ['playing', 'I miss playing hockey with Mai.'], show: 'I miss **playing** hockey with Mai.' },
        { t: 'error', q: 'The coach told me **wait** here.', a: ['to wait', 'The coach told me to wait here.'], show: 'The coach told me **to wait** here.' },
        { t: 'error', q: 'I saw the ball **to cross** the line and hit the net.', a: ['cross', 'I saw the ball cross the line and hit the net.'], show: 'I saw the ball **cross** the line and hit the net.' }
      ] },
    { id: 'xg3', stage: 'grammar', type: 'practice', tag: 'Extra · grammar challenge', title: 'Extra 3: ==interview a player==', lead: 'Ask about the words in **bold**. Start with the question word in brackets and keep the same tense.', cols: true,
      items: [
        { t: 'write', q: 'I was warming up **by the gate**. (Where)', a: 'Where were you warming up?' },
        { t: 'write', q: 'We were wearing **blue shirts**. (What)', a: 'What were you wearing?' },
        { t: 'write', q: '**Lan** was carrying the ball. (Who)', a: 'Who was carrying the ball?' },
        { t: 'write', q: 'We were running **because we were late**. (Why)', a: 'Why were you running?' },
        { t: 'write', q: 'Our coach arrived **at four**. (What time)', a: ['What time did your coach arrive?', 'What time did the coach arrive?'] },
        { t: 'write', q: 'I was talking to **the captain**. (Who)', a: 'Who were you talking to?' },
        { t: 'write', q: 'We decided **to change places**. (What)', a: 'What did you decide to do?' },
        { t: 'write', q: 'I saw **Minh** score the first goal. (Who)', a: 'Who did you see score the first goal?' },
        { t: 'write', q: 'We practised **twice** last week. (How many times)', a: ['How many times did you practise last week?', 'How many times did you practice last week?'] },
        { t: 'write', q: 'I was **tying my boots** when the game ended. (What)', a: 'What were you doing when the game ended?' }
      ] },

    { id: 'u-wrap', stage: 'review', type: 'wrap', tag: 'Finish', title: 'How did you ==do==?', bookScore: true,
      cando: ['I can name the people and equipment I need for a sport.', 'I can use sports expressions and build word families.', 'I can describe what was happening when a match stopped.', 'I can give instructions and tell a player what to avoid.', 'I can choose between a base verb, a to-infinitive and an -ing form.'],
      extra: 'Exercise C earns **2 marks** per answer. Each other book answer earns **1 mark**. Extra practice is separate. Homework has **50 vocabulary** and **50 grammar** questions.' }
  ]
};
