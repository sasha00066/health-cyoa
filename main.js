player = {
    base: {
        day:  0,
        time: 0,
        hunger: 50,
        tiredness: 2 * 60,
        skips: 0,
        stress: 15,
        state: 'title',
    },
    onYes: {},
    onNo:  {},
}

player.stats = Object.assign({}, player.base);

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
        stats.tiredness += 8 * 30;
        stats.state = 'in bed';
    }
    stats.time %= 24 * 60;
    stats.tiredness = Math.max(0, stats.tiredness);
    stats.hunger = Math.max(0, Math.min(100, stats.hunger));
    stats.stress = Math.max(0, Math.min(100, stats.stress));
}

function makeEnding(player) {
    player.onYes = {state: 'title'};
    player.onNo = {state: 'ending'};
    if (player.stats.state != 'ending') {
        return ' Return to title?';
    } else {
        return ' In case you changed your mind, return to title?';
    }
}

function getNextQuestion(player) {
    boundStats(player.stats);
    question = `Error: can't find next question`;
    player.onYes = {};
    player.onNo = {};
    if (player.stats.state == 'title') {
        question = 'Start the game?';
        player.stats = Object.assign({}, player.base);
        player.onYes = {state: 'in bed'};
        player.onNo = {state: 'no game'};
    }
    if (player.stats.state == 'no game') {
        question = `You didn't start the game. Nothing happend. The main character is peacefully sleeping in bed.`;
        question += makeEnding(player);
        player.onNo.state = 'no game';
        return question;
    }
    if (player.stats.hunger == 100) {
        question = 'Your stomach starts to ache. You feel tired. Everything around starts to spin as you lose consciouness. ' +
                   'You were taken to the hospital due to starvation.';
        question += makeEnding(player);
        return question;
    }
    if (player.stats.stress == 100) {
        question = `What if your effort is not enough? What if you will still fail? Your heart is pouding. ` +
                   `It's getting hard to breath. You start crying. You have a panic attack.`;
        question += makeEnding(player);
        return question;
    }
    if (player.stats.state == 'in bed') {
        if (player.stats.tiredness == 0 || player.stats.time >= 60 + 30) {
            player.stats.state = 'breakfast';
        } else {
            question = `It's ${formatTime(player.stats.time)}. Sleep 15 minutes more?`;
            player.onYes = {time: 15, tiredness: -15};
            player.onNo = {state: 'breakfast'}
        }
    }
    if (player.stats.state == 'breakfast') {
        if (player.stats.hunger == 0) {
            player.stats.state = 'going to school';
        } else {
            player.onYes = {time: 20, hunger: -45, state: 'going to school'};
            player.onNo = {state: 'going to school'};
            question = 'Get a breakfast';
            if (player.stats.time >= 60 + 30) {
                question = 'You skipped school today. ' + question;
                player.onYes.state = player.onNo.state = 'skipped';
            } else if (player.stats.time >= 25) {
                question += ' but be late to school';
            }
            question += '?';
        }
    }
    if (player.stats.state == 'going to school') {
        question = 'Go to school?';
        player.onYes = {time: Math.max(25, player.stats.time - 60), state: 'lesson'};
        player.onNo = {state: 'skipped'};
        if (player.stats.day == 3) {
            player.onYes.stress = 40 + 5 * player.stats.skips;
            player.onNo.stress = 100;
        }
    }
    if (player.stats.state == 'lesson' || player.stats.state == 'ending' && player.stats.day == 3) {
        if (player.stats.day == 3) {
            question = `You took the exam. But what is the point in taking it? Why do you study? ` +
                       `What's the point in future? What's the meaning of life?..\n\n`;
            question += makeEnding(player);
            return question;
        }
        question = 'Study in school?';
        if (player.stats.day == 2)
            question += ' Toworrow there will be an exam.';
        player.onYes = {
            time: 8 * 60 - 15 - player.stats.time,
            hunger: 40,
            skips: Math.ceil((player.stats.time - 60) / 60),
            stress: 30,
            state: 'lunch'
        };
        player.onNo = {state: 'lesson skip'};
    }
    if (player.stats.state == 'lesson skip') {
        question = 'Sleep during lessons?';
        player.onYes = {
            time: 8 * 60 - 15 - player.stats.time,
            tiredness: -(7 * 30 - 15 - player.stats.time),
            hunger: 25,
            skips: Math.max(Math.ceil((player.stats.time - 60) / 60) + 4, 7),
            state: 'lunch'
        };
        player.onNo = {time: 8 * 60 - 15 - player.stats.time, stress: -30, hunger: 35, state: 'lunch games'};
    }
    if (player.stats.state == 'lunch' || player.stats.state == 'lunch games') {
        question = 'Have a lunch at canteen?';
        if (player.stats.state == 'lunch games')
            question = 'You decided to play games on your phone under the desk. ' + question;
        player.onYes = {hunger: -35, tiredness: 20, state: 'going home'};
        player.onNo = {state: 'going home'};
    }
    if (player.stats.state == 'going home') {  //  TODO: implemet outside
        player.stats.state = 'dinner';
    }
    if (player.stats.state == 'dinner' || player.stats.state == 'skipped') {
        question = 'Have a dinner?';
        if (player.stats.state == 'skipped') {
            question = `You decided to paly videogames. It's already evening. ` + question;
            player.stats.time = Math.max(8 * 60 - 15, player.stats.time);
            player.stats.skips += 7;
        }
        player.onYes = {hunger: -35, time: 25, state: 'homework'};
        player.onNo = {state: 'homework'}
    }
    if (player.stats.state == 'homework' && player.stats.time >= 16 * 60) {
        player.stats.state = 'relax';
        player.stats.skips += 1;
    }
    if (player.stats.state == 'homework') {
        question = `It's ${formatTime(player.stats.time)}. Do homework? You can play videogames instead.`;
        player.onYes = {time: 120, stress: 15, hunger: 10, state: 'relax'};
        player.onNo = {time: 60, hunger: 5, stress: -15};
    }
    if (player.stats.state == 'relax') {
        question = `It's ${formatTime(player.stats.time)}. Go to bed? You can play videogames instead.`;
        player.onYes = {
            tiredness: 8 * 60 - (24 * 60 - player.stats.time),
            time: 24 * 60 - player.stats.time,
            hunger: Math.floor((24 * 60 - player.stats.time) / 30),
            state: 'in bed'
        };
        player.onNo = {time: 60, hunger: 5, stress: -15};
    }
    if (player.stats.time == 0 && (player.stats.state == 'in bed' || player.stats.tiredness == 0))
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
