player = {
    stats: {
        day:  0,
        time: 0,
        state: 'in bed',
    },
    onYes: {time: 60},
    onNo:  {time: 5}
}

function formatTime(time) {
    time += 7*60 + 30;
    time %= 24 * 60;
    hours = Math.floor(time / 60);
    minutes = time % 60;
    ampm = 'pm';
    if (hours > 12) {
        hours -= 12;
    } else if (time == 0) {
        hours = 12;
    } else {
        ampm = 'am';
    }
    return `${hours}:${('0'+minutes).slice(-2)} ${ampm}`
}

function getNextQuestion(player) {
    question = 'Unknown error';
    question = `Time: ${formatTime(player.stats.time)}`;
    return question
}

function nextQuestion() {
    document.getElementById('question').innerText = `${getNextQuestion(player)}`;
}

function onYes() {
    for (key in player.onYes)
        player.stats[key] += player.onYes[key];
    nextQuestion();
}

function onNo() {
    for (key in player.onNo)
        player.stats[key] += player.onNo[key];
    nextQuestion();
}

nextQuestion()
