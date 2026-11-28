player = {
    stats: {
        day:  0,
        time: 0,
        hunger: 50,
        tierdness: 2 * 60,
        skips: 0,
        state: 'in bed',
    },
    onYes: {},
    onNo:  {},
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

function boundStats(stats) {
    if (stats.time >= 24 * 60) {
        stats.day += 1;
        stats.tierdness += 8 * 30;
    }
    stats.time %= 24 * 60;
    stats.tierdness = Math.max(0, stats.tierdness);
    stats.hunger = Math.max(0, Math.min(100, stats.hunger));
}

function getNextQuestion(player) {
    boundStats(player.stats);
    question = 'Unknown error';
    if (player.stats.state == 'in bed') {
        if (player.stats.tierdness == 0 || player.stats.time >= 60 + 30) {
            if (player.stats.time >= 60 + 30) {
                player.stats.state = 'skiped';
                player.stats.skips += 7;
            }
            else
                player.stats.state = 'breakfast';
        } else {
            question = `It's ${formatTime(player.stats.time)}. Sleep 15 minutes more?`;
            player.onYes = {time: 15, tierdness: -15};
            player.onNo = {state: 'breakfast'}
        }
    }
    if (player.stats.state == 'breakfast') {
        if (player.stats.hunger == 0) {
            player.stats.state = 'going to school';
        } else {
            question = 'Get a breakfast';
            if (player.stats.time >= 25) {
                question += ' but be late to school';
            }
            question += '?';
            player.onYes = {time: 20, hunger: -45, state: 'going to school'};
            player.onNo = {state: 'going to school'};
        }
    }
    if (player.stats.state == 'going to school') {
        question = 'Go to school?';
        player.onYes = {time: Math.max(25, player.stats.time - 60), state: 'lesson'};
        player.onNo = {skips: 7, state: 'skiped'};
    }
    if (player.stats.time == 0 && (player.stats.state == 'in bed' || player.stats.tierdness == 0))
        question = 'You woke up. ' + question;
    player.onYes.state = player.onYes.state || player.stats.state;
    player.onNo.state = player.onNo.state || player.stats.state;
    return question
}

function nextQuestion() {
    document.getElementById('question').innerText = `${getNextQuestion(player)}`;
}

function onYes() {
    for (key in player.onYes)
        player.stats[key] += player.onYes[key];
    player.stats.state = player.onYes.state;
    nextQuestion();
}

function onNo() {
    for (key in player.onNo)
        player.stats[key] += player.onNo[key];
    player.stats.state = player.onNo.state;
    nextQuestion();
}

nextQuestion()
