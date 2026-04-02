// === Seder Steps Data ===
const steps = [
    {
        num: 1, emoji: '🍷', title: 'קדש', subtitle: 'Kadesh',
        text: 'מוזגים את הכוס הראשונה ומקדשים על היין.',
        prayer: 'בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא פְּרִי הַגָּפֶן.',
        wine: true,
        trivia: {
            q: 'כמה כוסות יין שותים בסדר?',
            options: ['3', '4', '5', '7'],
            correct: 1,
            explain: '4 כוסות כנגד 4 לשונות של גאולה: והוצאתי, והצלתי, וגאלתי, ולקחתי.'
        }
    },
    {
        num: 2, emoji: '🫧', title: 'ורחץ', subtitle: 'Urchatz',
        text: 'נוטלים ידיים בלי ברכה — הכנה לאכילת הכרפס.',
        funFact: 'זו הפעם היחידה בשנה שנוטלים ידיים לפני ירק בלי ברכה. הילדים אמורים לשאול "למה?" — וזה בדיוק הרעיון!'
    },
    {
        num: 3, emoji: '🥬', title: 'כרפס', subtitle: 'Karpas',
        text: 'טובלים ירק (בדרך כלל כרפס או תפוח אדמה) במי מלח.',
        prayer: 'בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא פְּרִי הָאֲדָמָה.',
        trivia: {
            q: 'מה מסמל מי המלח?',
            options: ['ים סוף', 'דמעות העבדות', 'מים מהנילוס', 'זיעת העבודה'],
            correct: 1,
            explain: 'מי המלח מסמלים את דמעות בני ישראל בעת השעבוד במצרים.'
        }
    },
    {
        num: 4, emoji: '✋', title: 'יחץ', subtitle: 'Yachatz',
        text: 'שוברים את המצה האמצעית לשניים. החצי הגדול — האפיקומן — מוחבא לילדים.',
        funFact: 'המנהג של הסתרת האפיקומן קיים כדי שהילדים יישארו ערים! מי שמוצא — מקבל פרס.',
        interactive: 'break_matza'
    },
    {
        num: 5, emoji: '📖', title: 'מגיד', subtitle: 'Maggid',
        text: 'הלב של ההגדה — מספרים את סיפור יציאת מצרים.',
        subContent: 'four_sons',
        trivia: {
            q: 'מי מארבעת הבנים שואל "מה העבודה הזאת לכם?"',
            options: ['החכם', 'הרשע', 'התם', 'שאינו יודע לשאול'],
            correct: 1,
            explain: 'הרשע אומר "לכם" — מוציא את עצמו מהכלל.'
        }
    },
    {
        num: 6, emoji: '🐸', title: 'עשר המכות', subtitle: 'Ten Plagues',
        text: 'מזכירים את עשר המכות שהביא הקב"ה על מצרים. בכל מכה — שופכים טיפת יין מהכוס.',
        interactive: 'plagues'
    },
    {
        num: 7, emoji: '🎵', title: 'דיינו', subtitle: 'Dayenu',
        text: 'שרים את "דיינו" — שיר ההודיה על כל הניסים!',
        interactive: 'dayenu'
    },
    {
        num: 8, emoji: '🍽️', title: 'קערת הסדר', subtitle: 'Seder Plate',
        text: 'ששת הפריטים בקערת הסדר — כל אחד מספר חלק מהסיפור.',
        interactive: 'seder_plate'
    },
    {
        num: 9, emoji: '🍷', title: 'כוס שנייה', subtitle: 'Second Cup',
        text: 'שותים את הכוס השנייה — כנגד "והצלתי".',
        prayer: 'בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא פְּרִי הַגָּפֶן.',
        wine: true,
        funFact: 'הכוס השנייה היא כנגד "והצלתי אתכם מעבודתם" — ההבטחה השנייה של הקב"ה.'
    },
    {
        num: 10, emoji: '🫓', title: 'מוציא מצה', subtitle: 'Motzi Matza',
        text: 'מברכים על המצה ואוכלים — לחם העוני, לחם החירות.',
        prayer: 'בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, הַמּוֹצִיא לֶחֶם מִן הָאָרֶץ.',
        trivia: {
            q: 'למה אוכלים מצה?',
            options: ['כי זה בריא', 'כי הבצק לא הספיק לתפוח', 'כי לא היה תנור', 'מנהג עתיק'],
            correct: 1,
            explain: 'בני ישראל יצאו בחיפזון ממצרים — הבצק לא הספיק לתפוח ונאפה כמצה.'
        }
    },
    {
        num: 11, emoji: '🌿', title: 'מרור', subtitle: 'Maror',
        text: 'אוכלים מרור (חזרת/חסה) — לזכר מרירות השעבוד.',
        prayer: 'בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, עַל אֲכִילַת מָרוֹר.',
        funFact: 'הלל הזקן היה כורך מצה ומרור ביחד — ומכאן המנהג של "כורך" בשלב הבא!'
    },
    {
        num: 12, emoji: '🥪', title: 'כורך', subtitle: 'Korech',
        text: 'עושים "סנדוויץ׳ של הלל" — מצה + מרור + חרוסת.',
        funFact: 'זה בעצם הסנדוויץ׳ הכי ותיק בעולם — הלל הזקן המציא אותו לפני יותר מ-2000 שנה!'
    },
    {
        num: 13, emoji: '🍗', title: 'שולחן עורך', subtitle: 'Shulchan Orech',
        text: 'סוף סוף! הארוחה! 🎉',
        funFact: 'בתימן נוהגים לאכול את ארוחת הסדר עם... בשר כבש צלוי, כזכר לקרבן פסח.',
        trivia: {
            q: 'איזה אוכל אסור לאכול בליל הסדר לפי מנהג אשכנז?',
            options: ['דגים', 'בשר צלוי', 'ביצים', 'ירקות'],
            correct: 1,
            explain: 'לא אוכלים בשר צלוי בליל הסדר — כדי שלא ייראה כאילו אוכלים קרבן פסח מחוץ לבית המקדש.'
        }
    },
    {
        num: 14, emoji: '🔍', title: 'צפון / אפיקומן', subtitle: 'Tzafun',
        text: 'מוצאים את האפיקומן ואוכלים אותו — הטעם האחרון של הערב.',
        wine: true,
        funFact: 'המילה "אפיקומן" מגיעה מיוונית — "epikomion" = קינוח/בידור. זה הקינוח שלנו!',
        trivia: {
            q: 'כמה היה שווה האפיקומן שנמכר במכירה פומבית ב-2019?',
            options: ['₪100', '₪1,000', 'פרס ענק מסבא', 'אין לזה מחיר'],
            correct: 2,
            explain: 'הפרס של האפיקומן תלוי בכישרון המשא ומתן של הילדים 😄'
        }
    },
    {
        num: 15, emoji: '🎶', title: 'הלל ונרצה', subtitle: 'Hallel & Nirtzah',
        text: 'שרים הלל, פותחים את הדלת לאליהו, שותים כוס רביעית, ומסיימים ב"לשנה הבאה בירושלים!"',
        wine: true,
        interactive: 'finale',
        song: {
            title: 'לשנה הבאה בירושלים!',
            lyrics: 'לְשָׁנָה הַבָּאָה בִּירוּשָׁלָיִם!\nלְשָׁנָה הַבָּאָה בִּירוּשָׁלָיִם הַבְּנוּיָה!'
        }
    }
];

const plagues = [
    { emoji: '🩸', name: 'דם' },
    { emoji: '🐸', name: 'צפרדע' },
    { emoji: '🦟', name: 'כינים' },
    { emoji: '🐝', name: 'ערוב' },
    { emoji: '🐄', name: 'דבר' },
    { emoji: '🔴', name: 'שחין' },
    { emoji: '🧊', name: 'ברד' },
    { emoji: '🦗', name: 'ארבה' },
    { emoji: '🌑', name: 'חושך' },
    { emoji: '💀', name: 'בכורות' }
];

const fourSons = [
    { emoji: '🧒🏻', name: 'חכם', desc: 'שואל שאלות מעמיקות — רוצה להבין את כל הפרטים.' },
    { emoji: '😈', name: 'רשע', desc: 'שואל "מה זה לכם?" — מוציא עצמו מהכלל.' },
    { emoji: '😊', name: 'תם', desc: 'שואל בתמימות: "מה זאת?"' },
    { emoji: '👶', name: 'שאינו יודע לשאול', desc: 'לא יודע מה לשאול — את פותח לו.' }
];

const dayenuLines = [
    'אִלּוּ הוֹצִיאָנוּ מִמִּצְרַיִם — דַּיֵּנוּ!',
    'אִלּוּ נָתַן לָנוּ אֶת הַשַּׁבָּת — דַּיֵּנוּ!',
    'אִלּוּ נָתַן לָנוּ אֶת הַתּוֹרָה — דַּיֵּנוּ!',
    'אִלּוּ הִכְנִיסָנוּ לְאֶרֶץ יִשְׂרָאֵל — דַּיֵּנוּ!',
    'אִלּוּ בָּנָה לָנוּ אֶת בֵּית הַבְּחִירָה — דַּיֵּנוּ!'
];

const sederPlateItems = [
    { emoji: '🥚', name: 'ביצה', angle: 0, desc: 'ביצה קשה — סמל לקרבן חגיגה ולמעגל החיים.' },
    { emoji: '🦴', name: 'זרוע', angle: 60, desc: 'עצם עם בשר צלוי — זכר לקרבן פסח.' },
    { emoji: '🌿', name: 'מרור', angle: 120, desc: 'ירק מר — זכר למרירות השעבוד.' },
    { emoji: '🟤', name: 'חרוסת', angle: 180, desc: 'תערובת מתוקה — סמל לטיט שבנו בו העבדים.' },
    { emoji: '🥬', name: 'כרפס', angle: 240, desc: 'ירק ירוק שטובלים במי מלח — דמעות ואביב.' },
    { emoji: '🥗', name: 'חזרת', angle: 300, desc: 'עוד מרור — לכורך (סנדוויץ׳ הלל).' }
];

// === State ===
let currentStep = 0;
let wineCount = 0;
let plaguesRevealed = 0;

// === Functions ===
function startSeder() {
    document.getElementById('landing').classList.remove('active');
    document.getElementById('sederSteps').classList.add('active');
    document.getElementById('wineCounter').classList.add('visible');
    renderStep(0);
}

function renderStep(index) {
    currentStep = index;
    const step = steps[index];
    const container = document.getElementById('stepContent');
    
    // Update progress
    document.getElementById('progressFill').style.width = `${((index + 1) / steps.length) * 100}%`;
    
    let html = `<div class="step-card">`;
    html += `<div class="step-number">${step.num}</div>`;
    html += `<div class="step-emoji">${step.emoji}</div>`;
    html += `<h2 class="step-title">${step.title}</h2>`;
    html += `<div class="step-subtitle">${step.subtitle}</div>`;
    html += `<p class="step-text">${step.text}</p>`;
    
    // Prayer
    if (step.prayer) {
        html += `<p class="step-text hebrew-prayer">${step.prayer}</p>`;
    }
    
    // Wine button
    if (step.wine) {
        html += `<button class="btn-sing" onclick="drinkWine()">🍷 לחיים! שותים</button>`;
    }
    
    // Fun fact
    if (step.funFact) {
        html += `<div class="fun-fact">${step.funFact}</div>`;
    }
    
    // Interactive: Four Sons
    if (step.subContent === 'four_sons') {
        html += `<div style="margin: 20px 0;">`;
        html += `<h3 style="color: var(--wine); margin-bottom: 15px;">ארבעת הבנים</h3>`;
        fourSons.forEach(son => {
            html += `<div style="background: var(--gold-light); border-radius: 12px; padding: 15px; margin: 10px 0; text-align: right;">`;
            html += `<span style="font-size: 2rem;">${son.emoji}</span> `;
            html += `<strong>${son.name}</strong> — ${son.desc}`;
            html += `</div>`;
        });
        html += `</div>`;
    }
    
    // Interactive: Plagues
    if (step.interactive === 'plagues') {
        plaguesRevealed = 0;
        html += `<p style="color: var(--gold); margin-bottom: 10px;">👆 לחצו על כל מכה כדי לגלות</p>`;
        html += `<div class="plagues-grid">`;
        plagues.forEach((p, i) => {
            html += `<div class="plague-item" onclick="revealPlague(this, ${i})">`;
            html += `<div class="plague-emoji" style="visibility:hidden;">${p.emoji}</div>`;
            html += `<div class="plague-name" style="visibility:hidden;">${p.name}</div>`;
            html += `</div>`;
        });
        html += `</div>`;
        html += `<div id="plagueStatus" style="margin-top:10px; font-size:0.9rem; color: var(--gold);"></div>`;
    }
    
    // Interactive: Dayenu
    if (step.interactive === 'dayenu') {
        html += `<div style="margin: 20px 0;">`;
        dayenuLines.forEach((line, i) => {
            html += `<div class="dayenu-line" onclick="bounceDayenu(this)">${line}</div>`;
        });
        html += `</div>`;
        html += `<button class="btn-sing" onclick="singAll()">🎤 שרים ביחד!</button>`;
    }
    
    // Interactive: Seder Plate
    if (step.interactive === 'seder_plate') {
        html += `<div class="seder-plate">`;
        html += `<div class="plate-circle">`;
        const r = 105;
        sederPlateItems.forEach((item, i) => {
            const angle = (item.angle - 90) * (Math.PI / 180);
            const x = 140 + r * Math.cos(angle) - 35;
            const y = 140 + r * Math.sin(angle) - 35;
            html += `<div class="plate-item" style="left:${x}px;top:${y}px;" onclick="showPlateInfo(${i})">`;
            html += `<div class="item-emoji">${item.emoji}</div>`;
            html += `<div class="item-name">${item.name}</div>`;
            html += `</div>`;
        });
        html += `</div></div>`;
        html += `<div class="plate-tooltip" id="plateTooltip"></div>`;
    }
    
    // Interactive: Break Matza
    if (step.interactive === 'break_matza') {
        html += `<div style="margin: 20px 0;">`;
        html += `<div id="matzaWhole" style="font-size: 5rem; cursor: pointer; transition: all 0.3s;" onclick="breakMatza()">🫓</div>`;
        html += `<div id="matzaBroken" style="display: none; font-size: 3rem;">🫓  💫  🫓</div>`;
        html += `<p id="matzaHint" style="color: var(--gold); margin-top: 10px;">👆 לחצו לשבור!</p>`;
        html += `</div>`;
    }
    
    // Interactive: Finale
    if (step.interactive === 'finale') {
        html += `<div style="margin: 20px 0;">`;
        html += `<button class="btn-sing" onclick="openDoor()">🚪 פותחים את הדלת לאליהו</button>`;
        html += `<div id="elijahMsg" style="display: none; margin-top: 15px; font-size: 1.3rem; color: var(--wine);">`;
        html += `אליהו הנביא, אליהו התשבי...<br>🕊️ שלום עליכם!</div>`;
        html += `</div>`;
    }
    
    // Song
    if (step.song) {
        html += `<div class="song-box">`;
        html += `<button class="btn-sing" onclick="toggleSong(this)">🎶 ${step.song.title}</button>`;
        html += `<div class="song-lyrics">${step.song.lyrics}</div>`;
        html += `</div>`;
    }
    
    // Trivia
    if (step.trivia) {
        const t = step.trivia;
        html += `<div class="trivia-box">`;
        html += `<h3>🧠 חידה</h3>`;
        html += `<p>${t.q}</p>`;
        html += `<div class="trivia-options">`;
        t.options.forEach((opt, i) => {
            html += `<button class="btn-small" onclick="checkAnswer(this, ${i}, ${t.correct})">${opt}</button>`;
        });
        html += `</div>`;
        html += `<div class="trivia-result" id="triviaResult"></div>`;
        html += `</div>`;
    }
    
    // Navigation
    html += `<div class="nav-buttons">`;
    if (index > 0) {
        html += `<button class="btn-nav" onclick="renderStep(${index - 1})">→ הקודם</button>`;
    }
    if (index < steps.length - 1) {
        html += `<button class="btn-nav" onclick="renderStep(${index + 1})">הבא ←</button>`;
    }
    if (index === steps.length - 1) {
        html += `<button class="btn-primary" onclick="finish()">🎉 חג שמח!</button>`;
    }
    html += `</div>`;
    
    html += `</div>`; // close step-card
    container.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function drinkWine() {
    if (wineCount < 4) {
        wineCount++;
        document.getElementById('wineCount').textContent = wineCount;
        document.getElementById('wineCounter').style.transform = 'scale(1.2)';
        setTimeout(() => {
            document.getElementById('wineCounter').style.transform = 'scale(1)';
        }, 300);
        if (wineCount === 4) {
            launchConfetti();
        }
    }
}

function checkAnswer(btn, selected, correct) {
    const result = document.getElementById('triviaResult');
    const buttons = btn.parentElement.querySelectorAll('.btn-small');
    buttons.forEach((b, i) => {
        b.disabled = true;
        if (i === correct) b.classList.add('selected');
    });
    if (selected === correct) {
        result.innerHTML = `<span class="correct">✅ נכון! ${steps[currentStep].trivia.explain}</span>`;
    } else {
        result.innerHTML = `<span class="wrong">❌ לא... ${steps[currentStep].trivia.explain}</span>`;
    }
}

function revealPlague(el, index) {
    if (el.classList.contains('revealed')) return;
    el.classList.add('revealed');
    el.querySelector('.plague-emoji').style.visibility = 'visible';
    el.querySelector('.plague-name').style.visibility = 'visible';
    plaguesRevealed++;
    document.getElementById('plagueStatus').textContent = `${plaguesRevealed}/10 מכות`;
    if (plaguesRevealed === 10) {
        document.getElementById('plagueStatus').textContent = '🎉 כל עשר המכות!';
    }
}

function bounceDayenu(el) {
    el.classList.add('bounce');
    setTimeout(() => el.classList.remove('bounce'), 500);
}

function singAll() {
    const lines = document.querySelectorAll('.dayenu-line');
    lines.forEach((line, i) => {
        setTimeout(() => {
            line.classList.add('bounce');
            setTimeout(() => line.classList.remove('bounce'), 500);
        }, i * 400);
    });
}

function showPlateInfo(index) {
    const tooltip = document.getElementById('plateTooltip');
    const item = sederPlateItems[index];
    tooltip.innerHTML = `<strong>${item.emoji} ${item.name}</strong><br>${item.desc}`;
    tooltip.classList.add('visible');
}

function breakMatza() {
    document.getElementById('matzaWhole').style.display = 'none';
    document.getElementById('matzaBroken').style.display = 'block';
    document.getElementById('matzaHint').textContent = '💫 חצי אחד לאפיקומן, חצי אחד לסדר!';
}

function openDoor() {
    document.getElementById('elijahMsg').style.display = 'block';
    launchConfetti();
}

function toggleSong(btn) {
    const lyrics = btn.parentElement.querySelector('.song-lyrics');
    lyrics.classList.toggle('visible');
}

function finish() {
    launchConfetti();
    const container = document.getElementById('stepContent');
    container.innerHTML = `
        <div class="step-card" style="background: linear-gradient(135deg, var(--wine-dark), var(--wine));">
            <div style="font-size: 5rem; margin-bottom: 20px;">🎉</div>
            <h2 style="color: white; font-size: 2.5rem; margin-bottom: 15px;">חג פסח שמח!</h2>
            <p style="color: var(--gold-light); font-size: 1.3rem; line-height: 1.8; margin-bottom: 10px;">
                לְשָׁנָה הַבָּאָה בִּירוּשָׁלָיִם!
            </p>
            <p style="color: rgba(255,255,255,0.6); font-size: 1rem;">
                שהחג הזה יביא חירות, שמחה ושלום לכולם 🕊️
            </p>
            <div style="margin-top: 30px;">
                <button class="btn-primary" onclick="location.reload()">🔄 שוב מההתחלה</button>
            </div>
            <p style="color: rgba(255,255,255,0.3); font-size: 0.8rem; margin-top: 25px;">
                נבנה עם ❤️ על ידי Bobby 🐾
            </p>
        </div>
    `;
}

// === Confetti ===
function launchConfetti() {
    const canvas = document.getElementById('confetti');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const pieces = [];
    const colors = ['#c8a84e', '#722f37', '#4a7c59', '#f5e6b8', '#fff', '#e8d44d'];
    
    for (let i = 0; i < 120; i++) {
        pieces.push({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * 200,
            w: 6 + Math.random() * 8,
            h: 4 + Math.random() * 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            vy: 2 + Math.random() * 3,
            vx: -1 + Math.random() * 2,
            rot: Math.random() * 360,
            rotSpeed: -3 + Math.random() * 6
        });
    }
    
    let frames = 0;
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
            p.y += p.vy;
            p.x += p.vx;
            p.rot += p.rotSpeed;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });
        frames++;
        if (frames < 150) requestAnimationFrame(draw);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    draw();
}
