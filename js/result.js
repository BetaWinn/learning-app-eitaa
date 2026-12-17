
// دریافت نتیجه آزمون
const savedResult = localStorage.getItem("quizResult");

// عناصر صفحه
const titleElement = document.getElementById("result-title");
const scoreElement = document.getElementById("result-score");
const statusElement = document.getElementById("result-status");
const answersReview = document.getElementById("answers-review");

const reviewSection = answersReview.closest("section");

// مخفی‌کردن اولیه نمره و بررسی پاسخ‌ها
scoreElement.hidden = true;
reviewSection.hidden = true;

// بررسی وجود نتیجه
if (!savedResult) {
    showMessage(
        "نتیجه‌ای پیدا نشد",
        "اطلاعاتی از آزمون برای نمایش وجود ندارد."
    );
} else {
    try {
        const result = JSON.parse(savedResult);
        displayResult(result);

    } catch (error) {
        showMessage(
            "خطا در نمایش نتیجه",
            "اطلاعات نتیجه قابل خواندن نیست."
        );

        console.error("Result error:", error);
    }
}

// نمایش پیام
function showMessage(title, message) {
    titleElement.textContent = title;
    scoreElement.hidden = true;
    reviewSection.hidden = true;
    statusElement.textContent = message;
}

// نمایش نتیجه بر اساس تنظیمات آزمون‌ساز
function displayResult(result) {
    titleElement.textContent =
        `نتیجه آزمون: ${result.quizTitle || "بدون عنوان"}`;

    // هنوز تصحیح کامل نشده
    if (!result.gradingCompleted) {
        showMessage(
            titleElement.textContent,
            "پاسخ‌های شما با موفقیت ثبت شد و در انتظار تصحیح است."
        );
        return;
    }

    // نتیجه هنوز منتشر نشده
    if (!result.resultPublished) {
        showMessage(
            titleElement.textContent,
            "تصحیح آزمون انجام شده، اما نتیجه هنوز توسط آزمون‌ساز منتشر نشده است."
        );
        return;
    }

    // نتیجه موقتاً مخفی شده
    if (result.resultHidden) {
        showMessage(
            titleElement.textContent,
            "نتیجه آزمون موقتاً توسط آزمون‌ساز مخفی شده است."
        );
        return;
    }

    const settings = result.displaySettings || {
        mode: "score_only",
        passingEnabled: false,
        passingScore: null
    };

    // آزمون‌ساز نمایش نتیجه را غیرفعال کرده
    if (settings.mode === "hidden") {
        showMessage(
            titleElement.textContent,
            "تصحیح آزمون انجام شده است، اما آزمون‌ساز نمایش نتیجه را انتخاب نکرده است."
        );
        return;
    }

    // نمایش نمره نهایی
    if (settings.mode === "score_only" ||
        settings.mode === "score_and_review") {

        scoreElement.hidden = false;

        scoreElement.textContent =
            `نمره نهایی شما: ${Number(result.finalScore).toFixed(2)} از ${Number(result.totalPoints).toFixed(2)}`;
    }

    // نمایش وضعیت قبولی
    if (settings.passingEnabled) {
        if (result.passed) {
            statusElement.textContent =
                `وضعیت: قبول شده‌اید. حدنصاب قبولی ${settings.passingScore} بوده است.`;
        } else {
            statusElement.textContent =
                `وضعیت: مردود. حدنصاب قبولی ${settings.passingScore} بوده است.`;
        }
    } else {
        statusElement.textContent =
            "نتیجه آزمون شما منتشر شده است.";
    }

    // نمایش بررسی پاسخ‌ها در صورت اجازه آزمون‌ساز
    if (settings.mode === "score_and_review") {
        renderAnswersReview(result);
        reviewSection.hidden = false;
    } else {
        reviewSection.hidden = true;
    }
}

// ساخت عنصر متنی
function createTextElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}

// نمایش بررسی پاسخ‌ها
function renderAnswersReview(result) {
    answersReview.innerHTML = "";

    result.questions.forEach((question, index) => {
        const questionResult =
            result.questionResults?.[index];

        const card = document.createElement("div");
        card.className = "card-box mb-section";

        card.appendChild(
            createTextElement(
                "h3",
                `سؤال ${index + 1}: ${question.text}`,
                "card-title"
            )
        );

        const answer = questionResult?.answer;

        // پاسخ انتخابی شرکت‌کننده
        let userAnswer = "بدون پاسخ";

        if (
            answer !== null &&
            answer !== undefined &&
            answer !== ""
        ) {
            if (question.type === "multiple") {
                userAnswer =
                    question.options?.[Number(answer)] ??
                    "پاسخ نامعتبر";
            } else {
                userAnswer = String(answer);
            }
        }

        card.appendChild(
            createTextElement(
                "p",
                `پاسخ شما: ${userAnswer}`
            )
        );

        // پاسخ صحیح و وضعیت سؤال
        if (question.type === "multiple") {
            const correctAnswer =
                question.options?.[Number(question.correctAnswer)] ??
                "نامشخص";

            card.appendChild(
                createTextElement(
                    "p",
                    `پاسخ صحیح: ${correctAnswer}`
                )
            );

            card.appendChild(
                createTextElement(
                    "p",
                    questionResult?.isCorrect
                        ? "وضعیت: صحیح"
                        : "وضعیت: نادرست"
                )
            );
        }

        else if (question.type === "fill") {
            card.appendChild(
                createTextElement(
                    "p",
                    `پاسخ صحیح ثبت‌شده: ${question.correctAnswer}`
                )
            );

            card.appendChild(
                createTextElement(
                    "p",
                    "این سؤال توسط آزمون‌ساز بررسی شده است."
                )
            );
        }

        else if (question.type === "essay") {
            if (question.sampleAnswer) {
                card.appendChild(
                    createTextElement(
                        "p",
                        `پاسخ پیشنهادی: ${question.sampleAnswer}`
                    )
                );
            }

            card.appendChild(
                createTextElement(
                    "p",
                    "این سؤال به‌صورت دستی تصحیح شده است."
                )
            );
        }

        // نمره کسب‌شده در سؤال
        if (
            questionResult &&
            questionResult.score !== null &&
            questionResult.score !== undefined
        ) {
            card.appendChild(
                createTextElement(
                    "p",
                    `نمره این سؤال: ${questionResult.score} از ${question.points}`
                )
            );
        }

        answersReview.appendChild(card);
    });
}
