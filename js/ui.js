// ==================================
// UI 管理
// ==================================
const UI = (() => {
    const $ = id => document.getElementById(id);

    // 正解発表タイミング（ms）- チューニング可能
    const REVEAL_TIMING = {
        guessShow: 400,       // 予想表示まで
        drumrollStart: 1400,  // ドラムロール開始
        answerShow: 2500,     // 正解表示
        diffShow: 3300,       // 誤差表示
        end: 4400             // 閉じるまで
    };

    // DOM要素
    const els = {};
    function cacheElements() {
        els.titleScreen = $('title-screen');
        els.gameScreen = $('game-screen');
        els.resultScreen = $('result-screen');
        els.roundNum = $('round-num');
        els.balloonCount = $('balloon-count');
        els.questionCategory = $('question-category');
        els.questionText = $('question-text');
        els.questionSource = $('question-source');
        els.answerSlider = $('answer-slider');
        els.answerInput = $('answer-input');
        els.submitBtn = $('submit-btn');
        els.answerArea = $('answer-area');
        els.revealOverlay = $('reveal-overlay');
        els.revealStep1 = $('reveal-step1');
        els.revealStep2 = $('reveal-step2');
        els.revealStep3 = $('reveal-step3');
        els.revealGuess = $('reveal-guess');
        els.revealAnswer = $('reveal-answer');
        els.revealDiffLabel = $('reveal-diff-label');
        els.revealDiff = $('reveal-diff');
        els.perfectOverlay = $('perfect-overlay');
        els.gameoverOverlay = $('gameover-overlay');
        els.popOverlay = $('pop-overlay');
        els.popDiff = $('pop-diff');
        els.popMessage = $('pop-message');
        els.resultTitle = $('result-title');
        els.resultBalloonCount = $('result-balloon-count');
        els.resultDetails = $('result-details');
        els.startBtn = $('start-btn');
        els.retryBtn = $('retry-btn');
        els.soundToggleTitle = $('sound-toggle-title');
        els.soundToggleGame = $('sound-toggle-game');
        els.shareBtn = $('share-btn');
        els.sliderBubble = $('slider-bubble');
        els.highScoreDisplay = $('high-score-display');
    }

    function showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        $(screenId).classList.add('active');
    }

    function syncSlider() {
        const updateBubble = () => {
            const val = parseInt(els.answerSlider.value);
            els.answerInput.value = val;
            if (els.sliderBubble) {
                els.sliderBubble.textContent = val + '%';
                const pct = val / 100;
                els.sliderBubble.style.left = `calc(${pct * 100}% - ${pct * 32}px)`;
                els.sliderBubble.classList.add('visible');
            }
        };
        els.answerSlider.addEventListener('input', updateBubble);
        els.answerSlider.addEventListener('touchstart', () => {
            if (els.sliderBubble) els.sliderBubble.classList.add('visible');
        });
        els.answerSlider.addEventListener('touchend', () => {
            setTimeout(() => { if (els.sliderBubble) els.sliderBubble.classList.remove('visible'); }, 800);
        });
        els.answerSlider.addEventListener('mousedown', () => {
            if (els.sliderBubble) els.sliderBubble.classList.add('visible');
        });
        els.answerSlider.addEventListener('mouseup', () => {
            setTimeout(() => { if (els.sliderBubble) els.sliderBubble.classList.remove('visible'); }, 800);
        });
        els.answerInput.addEventListener('input', () => {
            let v = parseInt(els.answerInput.value) || 0;
            v = Math.max(0, Math.min(100, v));
            els.answerSlider.value = v;
        });
        els.answerInput.addEventListener('blur', () => {
            let v = parseInt(els.answerInput.value) || 0;
            v = Math.max(0, Math.min(100, v));
            els.answerInput.value = v;
            els.answerSlider.value = v;
        });
    }

    function setRound(n) { els.roundNum.textContent = n; }

    function setBalloonCount(n, animate = true) {
        els.balloonCount.textContent = n;
        if (animate && n <= 20) {
            els.balloonCount.classList.add('danger');
            setTimeout(() => els.balloonCount.classList.remove('danger'), 600);
        }
    }

    function showQuestion(q) {
        els.questionCategory.textContent = q.category;
        els.questionText.textContent = q.question;
        els.questionSource.textContent = '出典: ' + q.source;
        els.questionCategory.parentElement.style.animation = 'none';
        void els.questionCategory.parentElement.offsetHeight;
        els.questionCategory.parentElement.style.animation = '';
    }

    function getGuess() {
        let v = parseInt(els.answerInput.value) || 0;
        return Math.max(0, Math.min(100, v));
    }

    function resetInput() {
        els.answerSlider.value = 50;
        els.answerInput.value = 50;
        if (els.sliderBubble) els.sliderBubble.classList.remove('visible');
    }

    function setSubmitEnabled(enabled) {
        els.submitBtn.disabled = !enabled;
    }

    function showAnswerArea(show) {
        els.answerArea.style.display = show ? '' : 'none';
    }

    // 正解発表の段階的アニメーション（定数化済み）
    function revealSequence(guess, answer, diff) {
        return new Promise(resolve => {
            const T = REVEAL_TIMING;
            els.revealStep1.classList.add('hidden');
            els.revealStep2.classList.add('hidden');
            els.revealStep3.classList.add('hidden');
            els.revealOverlay.classList.remove('hidden');

            // Step 1: 予想表示
            setTimeout(() => {
                els.revealGuess.textContent = guess + '%';
                els.revealStep1.classList.remove('hidden');
                SoundManager.playTick();
            }, T.guessShow);

            // Step 2: ドラムロール → 正解
            setTimeout(() => {
                SoundManager.playDrumroll(1.0);
            }, T.drumrollStart);

            setTimeout(() => {
                els.revealAnswer.textContent = answer + '%';
                els.revealStep2.classList.remove('hidden');
                SoundManager.playCorrect();
            }, T.answerShow);

            // Step 3: 誤差表示
            setTimeout(() => {
                if (diff === 0) {
                    els.revealDiffLabel.textContent = '誤差';
                    els.revealDiff.textContent = 'ピッタリ！';
                    els.revealDiff.className = 'reveal-diff perfect';
                } else {
                    els.revealDiffLabel.textContent = '誤差';
                    els.revealDiff.textContent = diff + '個 割れる！';
                    els.revealDiff.className = 'reveal-diff ' + (diff <= 5 ? 'good' : 'bad');
                }
                els.revealStep3.classList.remove('hidden');
                if (diff > 0 && navigator.vibrate) {
                    navigator.vibrate(diff > 20 ? [100, 50, 100] : [50]);
                }
            }, T.diffShow);

            setTimeout(() => {
                els.revealOverlay.classList.add('hidden');
                resolve();
            }, T.end);
        });
    }

    function showPerfect() {
        return new Promise(resolve => {
            els.perfectOverlay.classList.remove('hidden');
            SoundManager.playPerfect();
            if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
            setTimeout(() => {
                els.perfectOverlay.classList.add('hidden');
                resolve();
            }, 2500);
        });
    }

    function showGameOver() {
        return new Promise(resolve => {
            els.gameoverOverlay.classList.remove('hidden');
            SoundManager.playGameOver();
            if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            setTimeout(() => {
                els.gameoverOverlay.classList.add('hidden');
                resolve();
            }, 3000);
        });
    }

    function showResult(cleared, remaining, rounds, avgError, highScores) {
        els.resultTitle.textContent = cleared ? 'CLEAR!' : 'GAME OVER';
        els.resultTitle.className = 'result-title ' + (cleared ? 'clear' : 'fail');
        els.resultBalloonCount.textContent = remaining;

        els.resultDetails.innerHTML = '';

        // 平均誤差
        const avgRow = document.createElement('div');
        avgRow.className = 'result-avg-error';
        avgRow.innerHTML = `<span>平均誤差</span><span class="avg-error-value">${avgError.toFixed(1)}%</span>`;
        els.resultDetails.appendChild(avgRow);

        // 各問題の結果（予想・正解も表示）
        rounds.forEach((r, i) => {
            const row = document.createElement('div');
            row.className = 'result-row';
            const diffClass = r.diff === 0 ? 'diff-perfect' : r.diff <= 5 ? 'diff-good' : 'diff-bad';
            const diffText = r.diff === 0 ? '★ 0' : '-' + r.diff;
            row.innerHTML = `
                <span class="result-row-num">Q${i + 1}</span>
                <span class="result-row-q">${r.question}</span>
                <span class="result-row-ga">予想:${r.guess}% 正解:${r.answer}%</span>
                <span class="result-row-diff ${diffClass}">${diffText}</span>
            `;
            els.resultDetails.appendChild(row);
        });

        // ハイスコア表示
        if (highScores) {
            const hsRow = document.createElement('div');
            hsRow.className = 'result-highscore';
            hsRow.innerHTML = `🏆 ベスト: 風船${highScores.bestRemaining}個 | 平均誤差${highScores.bestAvgError}% | ${highScores.gamesPlayed}回プレイ`;
            els.resultDetails.appendChild(hsRow);
        }

        if (cleared) SoundManager.playClear();
        else SoundManager.playGameOver();

        showScreen('result-screen');
    }

    function showHighScores(scores) {
        if (els.highScoreDisplay && scores.gamesPlayed > 0) {
            els.highScoreDisplay.textContent = `🏆 ベスト: ${scores.bestRemaining}個 | ${scores.gamesPlayed}回プレイ`;
            els.highScoreDisplay.style.display = 'block';
        }
    }

    function updateSoundIcons(muted) {
        const icon = muted ? '🔇' : '🔊';
        document.querySelectorAll('.sound-icon, .sound-icon-small').forEach(el => {
            el.textContent = icon;
        });
    }

    return {
        cacheElements, showScreen, syncSlider, setRound, setBalloonCount,
        showQuestion, getGuess, resetInput, setSubmitEnabled, showAnswerArea,
        revealSequence, showPerfect, showGameOver, showResult, showHighScores,
        updateSoundIcons, els
    };
})();
