
const params = new URLSearchParams(window.location.search);

const collectionId = params.get("id");
const collectionName = params.get("name");

const flashcardsContainer = document.getElementById("flashcards-container");
const collectionTitle = document.getElementById("collection-title");
const flashcardForm = document.getElementById("flashcard-form");
const startReviewButton = document.getElementById("start-review");
const reviewContainer = document.getElementById("review-container");
const collectionSelect = document.getElementById("flashcard-collection");
const reviewCollectionSelect = document.getElementById("review-collection");

let collections = [];
let flashcards = [];
let currentCardIndex = 0;
let currentStorageKey = null;

// خواندن مجموعه‌ها
function loadCollections() {
    try {
        collections = JSON.parse(
            localStorage.getItem("collections")
        ) || [];
    } catch (error) {
        collections = [];
        alert("خطا در خواندن مجموعه‌ها.");
    }

    collectionSelect.innerHTML =
        '<option value="">یک مجموعه انتخاب کن</option>';

    collections.forEach(collection => {
        collectionSelect.innerHTML += `
            <option value="${collection.id}">
                ${collection.name}
            </option>
        `;
    });

    // انتخاب خودکار مجموعه فعلی
    if (collectionId) {
        collectionSelect.value = collectionId;
    }
    reviewCollectionSelect.innerHTML =
    '<option value="">یک مجموعه انتخاب کن</option>';

collections.forEach(collection => {
    reviewCollectionSelect.innerHTML += `
        <option value="${collection.id}">
            ${collection.name}
        </option>
    `;
});

if (collectionId) {
    reviewCollectionSelect.value = collectionId;
}
}

loadCollections();

// بررسی اینکه کاربر وارد صفحه یک مجموعه شده یا نه
const currentCollection = collections.find(
    collection => String(collection.id) === String(collectionId)
);

const isCollectionPage = Boolean(currentCollection);

// بارگذاری فلش‌کارت‌های مجموعه فعلی
if (isCollectionPage) {

    collectionTitle.textContent =
        currentCollection.name || collectionName || "فلش‌کارت‌ها";

    currentStorageKey = `flashcards_${collectionId}`;

    try {
        flashcards = JSON.parse(
            localStorage.getItem(currentStorageKey)
        ) || [];
    } catch (error) {
        flashcards = [];
        alert("خطا در خواندن فلش‌کارت‌های ذخیره‌شده.");
    }

    displayFlashcards();

} else {

    collectionTitle.textContent = "انتخاب مجموعه برای فلش‌کارت";

    displayCollections();
}


// نمایش مجموعه‌ها در حالت ورود مستقیم
function displayCollections() {

    flashcardsContainer.innerHTML = "";

    if (collections.length === 0) {
        flashcardsContainer.innerHTML = `
            <div class="empty-collections">
                <div class="empty-icon">📚</div>
                <h3>هنوز مجموعه‌ای نساختی!</h3>
                <p>ابتدا یک مجموعه بساز تا بتوانی فلش‌کارت ایجاد کنی.</p>
                <a href="collections.html" class="btn-primary-custom">
                    ساخت مجموعه جدید
                </a>
            </div>
        `;
        return;
    }

    collections.forEach(collection => {

        const cards = JSON.parse(
    localStorage.getItem(`flashcards_${collection.id}`)
) || [];

const cardCount = cards.length;

        flashcardsContainer.innerHTML += `
            <div class="card-box">
                <h3 class="card-title">${collection.name}</h3>

                <p class="card-description">
                    ${collection.description || "بدون توضیحات"}
                </p>

                <p class="card-description">
                  تعداد فلش‌کارت‌ها: ${cardCount}
                   </p>

                <a class="btn-primary-custom"
                   href="flashcards.html?id=${encodeURIComponent(collection.id)}&name=${encodeURIComponent(collection.name)}">
                    انتخاب مجموعه
                </a>
            </div>
        `;
    });
}


// نمایش فلش‌کارت‌ها
function displayFlashcards() {

    flashcardsContainer.innerHTML = "";

    if (flashcards.length === 0) {
        flashcardsContainer.innerHTML = `
            <div class="empty-flashcards">
                <div class="empty-icon">📝</div>
                <h3>هنوز فلش‌کارتی نساختی!</h3>
                <p>اولین فلش‌کارتت رو بساز و یادگیری رو شروع کن.</p>
            </div>
        `;
        return;
    }

    flashcards.forEach((card, index) => {

        flashcardsContainer.innerHTML += `
            <div class="card-box mb-3">
                <h3 class="card-title">${card.question}</h3>

                <p id="answer-${index}" style="display:none;">
                    ${card.answer}
                </p>

                <button class="btn-primary-custom"
                    onclick="toggleAnswer(${index})">
                    نمایش پاسخ
                </button>

                <button class="btn-primary-custom"
                    onclick="editFlashcard(${index})">
                    ویرایش
                </button>

                <button class="btn-accent"
                    onclick="deleteFlashcard(${index})">
                    حذف
                </button>
            </div>
        `;
    });
}


// ذخیره فلش‌کارت‌های مجموعه فعلی
function saveFlashcards() {

    if (!currentStorageKey) return;

    localStorage.setItem(
        currentStorageKey,
        JSON.stringify(flashcards)
    );
}


// نمایش یا مخفی کردن پاسخ
function toggleAnswer(index) {

    const answer = document.getElementById(`answer-${index}`);
    const button = answer.nextElementSibling;

    if (answer.style.display === "none") {
        answer.style.display = "block";
        button.textContent = "پنهان کردن پاسخ";
    } else {
        answer.style.display = "none";
        button.textContent = "نمایش پاسخ";
    }
}


// ویرایش فلش‌کارت
function editFlashcard(index) {

    const card = flashcards[index];

    const newQuestion = prompt("سؤال جدید:", card.question);
    if (newQuestion === null || !newQuestion.trim()) return;

    const newAnswer = prompt("پاسخ جدید:", card.answer);
    if (newAnswer === null || !newAnswer.trim()) return;

    card.question = newQuestion.trim();
    card.answer = newAnswer.trim();

    saveFlashcards();
    displayFlashcards();
}


// حذف فلش‌کارت
function deleteFlashcard(index) {

    if (!confirm("از حذف این فلش‌کارت مطمئنی؟")) return;

    flashcards.splice(index, 1);

    saveFlashcards();
    displayFlashcards();
}


// در دسترس قرار دادن توابع برای دکمه‌های HTML
window.toggleAnswer = toggleAnswer;
window.editFlashcard = editFlashcard;
window.deleteFlashcard = deleteFlashcard;


// افزودن فلش‌کارت
flashcardForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const question = document.getElementById("flashcard-question").value.trim();
    const answer = document.getElementById("flashcard-answer").value.trim();
    const selectedCollectionId = collectionSelect.value;

    if (!selectedCollectionId) {
        alert("لطفاً یک مجموعه انتخاب کن.");
        return;
    }

    if (!question || !answer) return;

    const storageKey = `flashcards_${selectedCollectionId}`;

    let selectedFlashcards = [];

    try {
        selectedFlashcards = JSON.parse(
            localStorage.getItem(storageKey)
        ) || [];
    } catch (error) {
        alert("خطا در خواندن فلش‌کارت‌های مجموعه.");
        return;
    }

    selectedFlashcards.push({
        question: question,
        answer: answer
    });

    localStorage.setItem(
        storageKey,
        JSON.stringify(selectedFlashcards)
    );

    // پاک کردن فیلدهای سؤال و پاسخ
    document.getElementById("flashcard-question").value = "";
    document.getElementById("flashcard-answer").value = "";

    // حفظ مجموعه انتخاب‌شده
    collectionSelect.value = selectedCollectionId;

    // اگر کارت به مجموعه فعلی اضافه شده، فهرست را به‌روز کن
    if (
        isCollectionPage &&
        String(selectedCollectionId) === String(collectionId)
    ) {
        flashcards = selectedFlashcards;
        displayFlashcards();
    }

    alert("فلش‌کارت با موفقیت اضافه شد!");
});


// نمایش کارت در حالت مرور
function showReviewCard() {

    if (flashcards.length === 0) {
        reviewContainer.innerHTML =
            "<p>هنوز فلش‌کارتی برای مرور وجود ندارد.</p>";
        return;
    }

    const card = flashcards[currentCardIndex];

    reviewContainer.innerHTML = `
        <div class="card-box mt-3">
            <p>کارت ${currentCardIndex + 1} از ${flashcards.length}</p>

            <h3 class="card-title">${card.question}</h3>

            <button id="show-review-answer" class="btn-primary-custom">
                نمایش پاسخ
            </button>

            <p id="review-answer" style="display:none;">
                ${card.answer}
            </p>

            <div class="mt-3">
                <button id="previous-card" class="btn-primary-custom">
                    قبلی
                </button>

                <button id="next-card" class="btn-primary-custom">
                    بعدی
                </button>
            </div>
        </div>
    `;

    document.getElementById("show-review-answer")
        .addEventListener("click", function () {

            const answer = document.getElementById("review-answer");

            if (answer.style.display === "none") {
                answer.style.display = "block";
                this.textContent = "پنهان کردن پاسخ";
            } else {
                answer.style.display = "none";
                this.textContent = "نمایش پاسخ";
            }
        });

    document.getElementById("previous-card")
        .addEventListener("click", function () {

            if (currentCardIndex > 0) {
                currentCardIndex--;
                showReviewCard();
            }
        });

    document.getElementById("next-card")
        .addEventListener("click", function () {

            if (currentCardIndex < flashcards.length - 1) {
                currentCardIndex++;
                showReviewCard();
            }
        });
}


// شروع مرور
startReviewButton.addEventListener("click", function () {

    const selectedId = reviewCollectionSelect.value;

    if (!selectedId) {
        alert("لطفاً یک مجموعه برای مرور انتخاب کن.");
        return;
    }

    try {
        flashcards = JSON.parse(
            localStorage.getItem(`flashcards_${selectedId}`)
        ) || [];
    } catch (error) {
        alert("خطا در خواندن فلش‌کارت‌ها.");
        return;
    }

    currentCardIndex = 0;
    showReviewCard();
});