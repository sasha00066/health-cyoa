player = {
    stats: {time: 0},
    onYes: {time: 10},
    onNo:  {time: 1}
}

function nextQuestion() {
    document.getElementById('question').innerText = `Time: ${player.stats.time}`;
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
