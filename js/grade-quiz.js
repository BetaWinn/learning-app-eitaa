
// دریافت نتیجه آزمون
let result = null;

const savedResult = localStorage.getItem("quizResult");

// عناصر اصلی صفحه
const titleElement = document.getElementById("grade-quiz-title");
const infoElement = document.getElementById("grade-quiz-info");
const statusElement = document.getElementById("grade-status");
const questionsContainer = document.getElementById("grade-questions");

const totalPointsElement = document.getElementById("grade-total-points");
const earnedPointsElement = document.getElementById("grade-earned-points");
const pendingCountElement = document.getElementById("grade-pending-count");

const finalizeButton = document.getElementById("finalize-grading");
const publishButton = document.getElementById("publish-result");
const messageElement = document.getElementById("grade-message");

// عناصر تنظیمات نمایش نتیجه
const displayModeSelect = document.getElementById("result-display-mode");

const passingEnabled = document.getElementById("passing-score-enabled");
const passingContainer = document.getElementById("passing-score-container");
const passingInput = document.getElementById("passing-score");

const visibilityButton = document.getElementById("toggle-result-visibility");
const visibilityStatus = document.getElementById("visibility-status");

// بررسی وجود نتیجه
if (savedResult) {
    try {
        result = JSON.parse(savedResult);

        if (
            !Array.isArray(result.questions) ||
            !Array.isArray(result.questionResults)
        ) {
            throw new Error("اطلاعات تصحیح آزمون کامل نیست.");
        }

        initializeGrading();

    } catch (error) {
        showError(error.message);
    }
} else {
    showError("هنوز هیچ پاسخ آزمونی برای تصحیح ثبت نشده است.");
}

// نمایش خطا
function showError(message) {
    titleElement.textContent = "امکان نمایش آزمون وجود ندارد";
    infoElement.textContent = message;

    questionsContainer.textContent = "";

    finalizeButton.hidden = true;
    publishButton.hidden = true;
    visibilityButton.hidden = true;
}

// آماده‌سازی صفحه تصحیح
function initializeGrading() {
    titleElement.textContent =
        `تصحیح آزمون: ${result.quizTitle || "بدون عنوان"}`;

    infoElement.textContent =
        `تعداد سؤال‌ها: ${result.questions.length}`;

    // تنظیمات پیش‌فرض نمایش نتیجه
    if (!result.displaySettings) {
        result.displaySettings = {
            mode: "score_only",
            passingEnabled: false,
            passingScore: null
        };
    }

    // بارگذاری تنظیمات ذخیره‌شده
    displayModeSelect.value = result.displaySettings.mode || "score_only";

    passingEnabled.checked =
        Boolean(result.displaySettings.passingEnabled);

    passingInput.value =
        result.displaySettings.passingScore ?? "";

    updatePassingVisibility();

    renderQuestions();
    updateSummary();
    updateButtons();
    updateVisibilityStatus();

    if (result.gradingCompleted) {
        statusElement.textContent =
            "تصحیح آزمون نهایی شده است.";
    } else {
        statusElement.textContent =
            "آزمون در انتظار تکمیل تصحیح است.";
    }

    if (result.resultPublished) {
        statusElement.textContent =
            "نتیجه این آزمون منتشر شده است.";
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

// نمایش پاسخ‌های سؤال‌ها
function renderQuestions() {
    questionsContainer.innerHTML = "";

    result.questions.forEach((question, index) => {
        const questionResult = result.questionResults[index];

        if (!questionResult) {
            return;
        }

        const card = document.createElement("div");
        card.className = "card-box mb-section";

        card.appendChild(
            createTextElement(
                "h3",
                `سؤال ${index + 1}: ${question.text}`,
                "card-title"
            )
        );

        card.appendChild(
            createTextElement(
                "p",
                `نوع سؤال: ${getQuestionType(question.type)}`
            )
        );

        card.appendChild(
            createTextElement(
                "p",
                `بارم سؤال: ${question.points} نمره`
            )
        );

        // سؤال چهارگزینه‌ای
        if (question.type === "multiple") {
            const answer = questionResult.answer;

            const selectedAnswer =
                answer === null || answer === undefined || answer === ""
                    ? "بدون پاسخ"
                    : question.options[Number(answer)] ?? "پاسخ نامعتبر";

            card.appendChild(
                createTextElement(
                    "p",
                    `پاسخ شرکت‌کننده: ${selectedAnswer}`
                )
            );

            const correctAnswer =
                question.options[Number(question.correctAnswer)] ??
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
                    questionResult.isCorrect
                        ? "وضعیت: پاسخ صحیح"
                        : "وضعیت: پاسخ نادرست یا بدون پاسخ"
                )
            );

            card.appendChild(
                createTextElement(
                    "p",
                    `نمره این سؤال: ${questionResult.score} از ${question.points}`
                )
            );
        }

        // سؤال جای‌خالی
        else if (question.type === "fill") {
            card.appendChild(
                createTextElement(
                    "p",
                    `پاسخ شرکت‌کننده: ${questionResult.answer || "بدون پاسخ"}`
                )
            );

            card.appendChild(
                createTextElement(
                    "p",
                    `پاسخ ثبت‌شده توسط آزمون‌ساز: ${question.correctAnswer}`
                )
            );

            card.appendChild(
                createTextElement(
                    "p",
                    questionResult.preliminaryCorrect
                        ? "بررسی اولیه سیستم: پاسخ مشابه است."
                        : "بررسی اولیه سیستم: پاسخ متفاوت است."
                )
            );

            addManualScoreField(card, question, questionResult);
        }

        // سؤال تشریحی
        else if (question.type === "essay") {
            card.appendChild(
                createTextElement(
                    "p",
                    `پاسخ شرکت‌کننده: ${questionResult.answer || "بدون پاسخ"}`
                )
            );

            if (question.sampleAnswer) {
                card.appendChild(
                    createTextElement(
                        "p",
                        `پاسخ پیشنهادی آزمون‌ساز: ${question.sampleAnswer}`
                    )
                );
            }

            addManualScoreField(card, question, questionResult);
        }

        questionsContainer.appendChild(card);
    });
}

// نام نوع سؤال
function getQuestionType(type) {
    const types = {
        multiple: "چهارگزینه‌ای",
        fill: "جای‌خالی",
        essay: "تشریحی"
    };

    return types[type] || "نامشخص";
}

// فیلد ثبت نمره دستی
function addManualScoreField(card, question, questionResult) {
    card.appendChild(
        createTextElement("p", "ثبت نمره توسط آزمون‌ساز:")
    );

    const scoreInput = document.createElement("input");

    scoreInput.type = "number";
    scoreInput.className = "form-control-custom";
    scoreInput.min = "0";
    scoreInput.max = String(question.points);
    scoreInput.step = "0.25";
    scoreInput.placeholder = `از 0 تا ${question.points}`;

    scoreInput.value =
        questionResult.score !== null &&
        questionResult.score !== undefined
            ? questionResult.score
            : "";

    scoreInput.disabled =
        Boolean(result.gradingCompleted) ||
        Boolean(result.resultPublished);

    scoreInput.addEventListener("change", () => {
        const value = scoreInput.value;

        if (value === "") {
            questionResult.score = null;
            questionResult.gradingStatus = "pending_manual";

            saveResult();
            updateSummary();
            return;
        }

        const score = Number(value);

        if (
            !Number.isFinite(score) ||
            score < 0 ||
            score > Number(question.points)
        ) {
            alert(
                `نمره باید بین صفر تا ${question.points} باشد.`
            );

            scoreInput.value = "";
            return;
        }

        questionResult.score = score;
        questionResult.gradingStatus = "manual_done";

        saveResult();
        updateSummary();
    });

    card.appendChild(scoreInput);
}

// محاسبه نمره و تعداد سؤال‌های باقی‌مانده
function updateSummary() {
    let earnedPoints = 0;
    let pendingCount = 0;

    result.questionResults.forEach(item => {
        if (item.score === null || item.score === undefined) {
            pendingCount++;
        } else {
            earnedPoints += Number(item.score);
        }
    });

    totalPointsElement.textContent =
        `نمره کل آزمون: ${result.totalPoints}`;

    earnedPointsElement.textContent =
        `نمره فعلی: ${earnedPoints.toFixed(2)}`;

    pendingCountElement.textContent =
        `سؤال‌های در انتظار تصحیح: ${pendingCount}`;

    return {
        earnedPoints,
        pendingCount
    };
}

// ذخیره نتیجه
function saveResult() {
    localStorage.setItem(
        "quizResult",
        JSON.stringify(result)
    );
}

// نمایش یا مخفی‌کردن فیلد حدنصاب
function updatePassingVisibility() {
    passingContainer.style.display =
        passingEnabled.checked ? "block" : "none";
}

// اعتبارسنجی و ذخیره تنظیمات
function saveDisplaySettings() {
    const mode = displayModeSelect.value;

    let passingScore = null;

    if (passingEnabled.checked) {
        passingScore = Number(passingInput.value);

        if (
            passingInput.value === "" ||
            !Number.isFinite(passingScore) ||
            passingScore < 0 ||
            passingScore > Number(result.totalPoints)
        ) {
            messageElement.textContent =
                `حدنصاب باید بین صفر تا ${result.totalPoints} باشد.`;

            return false;
        }
    }

    result.displaySettings = {
        mode: mode,
        passingEnabled: passingEnabled.checked,
        passingScore: passingScore
    };

    // محاسبه وضعیت قبولی پس از نهایی‌شدن نمره
    if (result.gradingCompleted && passingEnabled.checked) {
        result.passed =
            result.finalScore >= passingScore;
    } else {
        result.passed = null;
    }

    saveResult();

    messageElement.textContent =
        "تنظیمات نمایش نتیجه ذخیره شد.";

    return true;
}

// تغییر نوع نمایش نتیجه
displayModeSelect.addEventListener("change", () => {
    saveDisplaySettings();
});

// فعال یا غیرفعال‌کردن حدنصاب
passingEnabled.addEventListener("change", () => {
    updatePassingVisibility();
    saveDisplaySettings();
});

// تغییر مقدار حدنصاب
passingInput.addEventListener("change", () => {
    saveDisplaySettings();
});

// وضعیت دکمه‌ها
function updateButtons() {
    finalizeButton.hidden =
        Boolean(result.gradingCompleted);

    publishButton.hidden =
        !result.gradingCompleted ||
        Boolean(result.resultPublished);

    visibilityButton.hidden =
        !result.resultPublished;
}

// وضعیت انتشار و مخفی‌بودن نتیجه
function updateVisibilityStatus() {
    if (result.resultHidden) {
        visibilityStatus.textContent =
            "نتیجه در حال حاضر موقتاً مخفی است.";

        visibilityButton.textContent =
            "نمایش دوباره نتیجه";

    } else if (result.resultPublished) {
        visibilityStatus.textContent =
            "نتیجه برای شرکت‌کننده قابل مشاهده است.";

        visibilityButton.textContent =
            "مخفی‌کردن موقت نتیجه";

    } else {
        visibilityStatus.textContent =
            "هنوز نتیجه‌ای منتشر نشده است.";
    }
}

// نهایی‌کردن تصحیح
finalizeButton.addEventListener("click", () => {
    const summary = updateSummary();

    if (summary.pendingCount > 0) {
        messageElement.textContent =
            "ابتدا باید نمره تمام سؤال‌های نیازمند تصحیح دستی را ثبت کنید.";

        return;
    }

    if (!saveDisplaySettings()) {
        return;
    }

    const confirmed = confirm(
        "آیا از نهایی‌کردن تصحیح آزمون مطمئن هستید؟"
    );

    if (!confirmed) {
        return;
    }

    result.finalScore = Number(
        summary.earnedPoints.toFixed(2)
    );

    result.gradingCompleted = true;
    result.gradingStatus = "graded_unpublished";

    // محاسبه وضعیت قبولی
    if (result.displaySettings.passingEnabled) {
        result.passed =
            result.finalScore >=
            result.displaySettings.passingScore;
    } else {
        result.passed = null;
    }

    saveResult();

    updateButtons();

    statusElement.textContent =
        "تصحیح آزمون نهایی شده و نتیجه هنوز منتشر نشده است.";

    messageElement.textContent =
        "تصحیح با موفقیت نهایی شد. برای نمایش نتیجه، دکمه انتشار را بزنید.";
});

// انتشار نتیجه
publishButton.addEventListener("click", () => {
    if (!result.gradingCompleted) {
        messageElement.textContent =
            "ابتدا باید تصحیح آزمون نهایی شود.";

        return;
    }

    if (!saveDisplaySettings()) {
        return;
    }

    const confirmed = confirm(
        "آیا می‌خواهید نتیجه این آزمون برای شرکت‌کننده منتشر شود؟"
    );

    if (!confirmed) {
        return;
    }

    result.resultPublished = true;
    result.resultHidden = false;
    result.gradingStatus = "published";

    result.publishedAt = new Date().toISOString();

    saveResult();

    updateButtons();
    updateVisibilityStatus();

    statusElement.textContent =
        "نتیجه آزمون منتشر شد.";

    messageElement.textContent =
        "نتیجه با موفقیت منتشر شد.";
});

// مخفی‌کردن یا نمایش دوباره نتیجه
visibilityButton.addEventListener("click", () => {
    if (!result.resultPublished) {
        return;
    }

    result.resultHidden = !result.resultHidden;

    saveResult();

    updateVisibilityStatus();

    messageElement.textContent = result.resultHidden
        ? "نتیجه موقتاً مخفی شد."
        : "نتیجه دوباره برای شرکت‌کننده قابل مشاهده است.";
});
