
// دریافت آزمون ذخیره‌شده
const savedQuiz = localStorage.getItem("currentQuiz");

const quizContainer = document.getElementById("quiz-container");
const emptyContainer = document.getElementById("quiz-empty");

const titleElement = document.getElementById("quiz-title");
const progressElement = document.getElementById("question-progress");
const questionContainer = document.getElementById("question-container");

const previousButton = document.getElementById("previous-question");
const nextButton = document.getElementById("next-question");
const submitButton = document.getElementById("submit-quiz");

let quiz = null;
let currentIndex = 0;
let answers = [];

// بررسی وجود آزمون
if (savedQuiz) {
    try {
        quiz = JSON.parse(savedQuiz);

        if (quiz.questions && quiz.questions.length > 0) {
            answers = new Array(quiz.questions.length).fill(null);

            titleElement.textContent = quiz.title;
            showQuestion();
        } else {
            showEmpty();
        }
    } catch (error) {
        showEmpty();
    }
} else {
    showEmpty();
}

// نمایش پیام نبود آزمون
function showEmpty() {
    quizContainer.hidden = true;
    emptyContainer.hidden = false;
}

// نمایش سؤال فعلی
function showQuestion() {
    const question = quiz.questions[currentIndex];

    progressElement.textContent =
        `سؤال ${currentIndex + 1} از ${quiz.questions.length}`;

    questionContainer.innerHTML = "";

    const questionTitle = document.createElement("h2");
    questionTitle.textContent = question.text;
    questionContainer.appendChild(questionTitle);

    // سؤال چهارگزینه‌ای
    if (question.type === "multiple") {
        question.options.forEach((option, index) => {
            const label = document.createElement("label");
            label.style.display = "block";
            label.style.margin = "15px 0";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "question-answer";
            radio.value = index;
            radio.checked = answers[currentIndex] === index;

            radio.addEventListener("change", () => {
                answers[currentIndex] = index;
            });

            label.append(radio, document.createTextNode(" " + option));
            questionContainer.appendChild(label);
        });
    }

    // سؤال جای‌خالی
    else if (question.type === "fill") {
        const input = document.createElement("input");

        input.type = "text";
        input.className = "form-control-custom";
        input.placeholder = "پاسخ خود را وارد کنید";

        input.value = answers[currentIndex] ?? "";

        input.addEventListener("input", () => {
            answers[currentIndex] = input.value;
        });

        questionContainer.appendChild(input);
    }

    // سؤال تشریحی
    else if (question.type === "essay") {
        const textarea = document.createElement("textarea");

        textarea.className = "form-control-custom";
        textarea.rows = 5;
        textarea.placeholder = "پاسخ تشریحی خود را بنویسید";

        textarea.value = answers[currentIndex] ?? "";

        textarea.addEventListener("input", () => {
            answers[currentIndex] = textarea.value;
        });

        questionContainer.appendChild(textarea);
    }

    // مدیریت دکمه‌های قبلی و بعدی
    previousButton.hidden = currentIndex === 0;

    nextButton.hidden =
        quiz.questions.length <= 1 ||
        currentIndex === quiz.questions.length - 1;
}

// رفتن به سؤال قبلی
previousButton.addEventListener("click", () => {
    if (currentIndex > 0) {
        currentIndex--;
        showQuestion();
    }
});

// رفتن به سؤال بعدی
nextButton.addEventListener("click", () => {
    if (currentIndex < quiz.questions.length - 1) {
        currentIndex++;
        showQuestion();
    }
});

// یکسان‌سازی پاسخ‌های متنی برای بررسی اولیه
function normalizeAnswer(answer) {
    return String(answer ?? "")
        .trim()
        .toLowerCase()
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/\s+/g, " ");
}

// ساخت اطلاعات اولیه تصحیح
function createQuestionResults() {
    const negativeMarking = quiz.negativeMarking || {
        enabled: false,
        value: 0
    };

    return quiz.questions.map((question, index) => {
        const answer = answers[index];
        const points = Number(question.points) || 0;

        // سؤال چهارگزینه‌ای: تصحیح خودکار
        if (question.type === "multiple") {
            const hasAnswer =
                answer !== null &&
                answer !== undefined &&
                answer !== "";

            const isCorrect =
                hasAnswer &&
                Number(answer) === Number(question.correctAnswer);

            let score = 0;

            if (isCorrect) {
                score = points;
            } else if (hasAnswer && negativeMarking.enabled) {
                score = -Math.abs(Number(negativeMarking.value) || 0);
            }

            return {
                answer: answer,
                isCorrect: isCorrect,
                score: score,
                gradingStatus: "auto_done"
            };
        }

        // سؤال جای‌خالی: نیازمند تأیید آزمون‌ساز
        if (question.type === "fill") {
            const preliminaryCorrect =
                normalizeAnswer(answer) !== "" &&
                normalizeAnswer(answer) ===
                normalizeAnswer(question.correctAnswer);

            return {
                answer: answer,
                preliminaryCorrect: preliminaryCorrect,
                score: null,
                gradingStatus: "pending_manual"
            };
        }

        // سؤال تشریحی: تصحیح دستی
        if (question.type === "essay") {
            return {
                answer: answer,
                score: null,
                gradingStatus: "pending_manual"
            };
        }

        return {
            answer: answer,
            score: null,
            gradingStatus: "pending_manual"
        };
    });
}

// ثبت پاسخ‌ها و رفتن به صفحه تصحیح
submitButton.addEventListener("click", () => {
    if (!quiz) return;

    const questionResults = createQuestionResults();

    const result = {
        quizTitle: quiz.title,
        questions: quiz.questions,
        answers: answers,
        questionResults: questionResults,

        totalPoints: Number(quiz.totalPoints) ||
            quiz.questions.reduce(
                (sum, question) => sum + (Number(question.points) || 0),
                0
            ),

        negativeMarking: quiz.negativeMarking || {
            enabled: false,
            value: 0
        },

        gradingCompleted: false,
        resultPublished: false,
        resultHidden: false
    };

    localStorage.setItem("quizResult", JSON.stringify(result));

    window.location.href = "grade-quiz.html";
});
