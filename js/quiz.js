
// آرایه نگهداری سؤال‌های آزمون
let questions = [];

// دریافت عناصر صفحه
const questionType = document.getElementById("question-type");
const questionText = document.getElementById("question-text");
const questionsList = document.getElementById("questions-list");
const multipleFields = document.getElementById("multiple-fields");
const fillFields = document.getElementById("fill-fields");
const essayFields = document.getElementById("essay-fields");
const addQuestionButton = document.getElementById("add-question");

const questionPointsInput = document.getElementById("question-points");
const totalPointsElement = document.getElementById("quiz-total-points");

const negativeEnabledInput = document.getElementById("negative-marking-enabled");
const negativeFields = document.getElementById("negative-marking-fields");
const negativeValueInput = document.getElementById("negative-marking-value");

// نمایش فرم متناسب با نوع سؤال
function showQuestionFields() {
    const type = questionType.value;

    multipleFields.hidden = type !== "multiple";
    fillFields.hidden = type !== "fill";
    essayFields.hidden = type !== "essay";
}

questionType.addEventListener("change", showQuestionFields);
showQuestionFields();

// نمایش تنظیمات نمره منفی در صورت فعال بودن
negativeEnabledInput.addEventListener("change", () => {
    negativeFields.hidden = !negativeEnabledInput.checked;
});

// پاک کردن فرم سؤال پس از ثبت
function clearQuestionForm() {
    questionText.value = "";
    questionPointsInput.value = "1";

    document.querySelectorAll(
        "#multiple-fields input[type='text'], #multiple-fields input:not([type])"
    ).forEach(input => input.value = "");

    document.querySelectorAll("input[name='correct-option']")
        .forEach(radio => radio.checked = false);

    document.getElementById("fill-answer").value = "";
    document.getElementById("essay-answer").value = "";
}

// بررسی معتبر بودن بارم
function getQuestionPoints() {
    const points = Number(questionPointsInput.value);

    if (!Number.isFinite(points) || points < 0.5 || points > 100) {
        alert("بارم هر سؤال باید بین ۰٫۵ تا ۱۰۰ باشد.");
        return null;
    }

    return points;
}

// افزودن سؤال جدید
function addQuestion() {
    const type = questionType.value;
    const text = questionText.value.trim();

    if (!text) {
        alert("لطفاً متن سؤال را وارد کنید.");
        return;
    }

    const points = getQuestionPoints();
    if (points === null) return;

    const question = {
        id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
        type,
        text,
        points
    };

    // سؤال چهارگزینه‌ای
    if (type === "multiple") {
        const options = [0, 1, 2, 3].map(index =>
            document.getElementById(`option-${index}`).value.trim()
        );

        const correctOption = document.querySelector(
            "input[name='correct-option']:checked"
        );

        if (options.some(option => !option)) {
            alert("لطفاً هر چهار گزینه را وارد کنید.");
            return;
        }

        if (!correctOption) {
            alert("لطفاً پاسخ صحیح را انتخاب کنید.");
            return;
        }

        question.options = options;
        question.correctAnswer = Number(correctOption.value);
    }

    // سؤال جای‌خالی
    else if (type === "fill") {
        const answer = document.getElementById("fill-answer").value.trim();

        if (!text.includes("........")) {
            alert("محل جای‌خالی را با ........ مشخص کنید.");
            return;
        }

        if (!answer) {
            alert("لطفاً پاسخ صحیح جای‌خالی را وارد کنید.");
            return;
        }

        question.correctAnswer = answer;
    }

    // سؤال تشریحی
    else if (type === "essay") {
        question.sampleAnswer = document.getElementById("essay-answer").value.trim();
    }

    questions.push(question);

    displayQuestions();
    clearQuestionForm();
}

// نمایش سؤال‌ها و محاسبه مجموع بارم
function displayQuestions() {
    questionsList.innerHTML = "";

    if (questions.length === 0) {
        questionsList.textContent = "هنوز سؤالی اضافه نشده است.";
        totalPointsElement.textContent = "نمره کل آزمون: ۰";
        return;
    }

    questions.forEach((question, index) => {
        const card = document.createElement("div");
        card.className = "card-box mb-section";

        const title = document.createElement("h3");
        title.className = "card-title";
        title.textContent = `سؤال ${index + 1}`;

        const type = document.createElement("p");
        type.className = "text-muted-custom";
        type.textContent = question.type === "multiple" ? "چهارگزینه‌ای" :
            question.type === "fill" ? "جای‌خالی" : "تشریحی";

        const text = document.createElement("p");
        text.textContent = question.text;

        const points = document.createElement("p");
        points.className = "text-primary-custom";
        points.textContent = `بارم: ${question.points} نمره`;

        card.append(title, type, text, points);

        if (question.type === "multiple") {
            question.options.forEach((option, optionIndex) => {
                const p = document.createElement("p");

                p.textContent = `${optionIndex + 1}. ${option}` +
                    (optionIndex === question.correctAnswer ? " (پاسخ صحیح)" : "");

                card.appendChild(p);
            });
        } else if (question.type === "fill") {
            const answer = document.createElement("p");
            answer.textContent = "پاسخ صحیح: " + question.correctAnswer;
            card.appendChild(answer);
        } else if (question.type === "essay") {
            const sample = document.createElement("p");

            sample.textContent = question.sampleAnswer
                ? "پاسخ پیشنهادی: " + question.sampleAnswer
                : "پاسخ پیشنهادی ثبت نشده است.";

            card.appendChild(sample);
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "btn-accent";
        deleteButton.textContent = "حذف سؤال";

        deleteButton.addEventListener("click", () => {
            questions.splice(index, 1);
            displayQuestions();
        });

        card.appendChild(deleteButton);
        questionsList.appendChild(card);
    });

    const totalPoints = questions.reduce(
        (sum, question) => sum + question.points, 0
    );

    totalPointsElement.textContent =
        `نمره کل آزمون: ${Number(totalPoints.toFixed(2))}`;
}

addQuestionButton.addEventListener("click", addQuestion);

// ذخیره آزمون
const saveQuizButton = document.getElementById("save-quiz");

saveQuizButton.addEventListener("click", () => {
    const quizTitle = document.getElementById("quiz-title").value.trim();

    if (!quizTitle) {
        alert("لطفاً عنوان آزمون را وارد کنید.");
        return;
    }

    if (questions.length === 0) {
        alert("لطفاً حداقل یک سؤال به آزمون اضافه کنید.");
        return;
    }

    let negativeMarking = {
        enabled: false,
        value: 0
    };

    if (negativeEnabledInput.checked) {
        const penalty = Number(negativeValueInput.value);

        if (!Number.isFinite(penalty) || penalty <= 0 || penalty > 100) {
            alert("مقدار نمره منفی باید عددی بیشتر از صفر و حداکثر ۱۰۰ باشد.");
            return;
        }

        negativeMarking = {
            enabled: true,
            value: penalty
        };
    }

    const totalPoints = questions.reduce(
        (sum, question) => sum + question.points, 0
    );

    const quiz = {
        title: quizTitle,
        questions,
        totalPoints: Number(totalPoints.toFixed(2)),
        negativeMarking,
        createdAt: new Date().toISOString()
    };

    localStorage.setItem("currentQuiz", JSON.stringify(quiz));

    alert("آزمون با موفقیت ذخیره شد.");
    window.location.href = "quiz.html";
});
