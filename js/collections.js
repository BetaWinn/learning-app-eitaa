
const collectionForm = document.getElementById("collection-form");
const collectionsList = document.getElementById("collections-list");

// دریافت مجموعه‌های ذخیره‌شده
let collections = JSON.parse(localStorage.getItem("collections")) || [];

// نمایش مجموعه‌ها
function displayCollections() {
    collectionsList.innerHTML = "";
    if (collections.length === 0) {
    collectionsList.innerHTML = `
        <div class="col-12">
            <div class="empty-collections">
                <div class="empty-icon">📚</div>
                <h3>هنوز مجموعه‌ای نساختی!</h3>
                <p>اولین مجموعه یادگیری خودت رو بساز و شروع کن.</p>
            </div>
        </div>
    `;
    return;
}

   collections.forEach((collection, index) => {
    collectionsList.innerHTML += `
        <div class="col-md-4">
            <div class="card-box feature-card">
                <h3 class="card-title">${collection.name}</h3>
                <p class="card-description">
                    ${collection.description || "بدون توضیحات"}
                </p>

                <button class="btn-primary-custom"
                        onclick="editCollection(${index})">
                       ویرایش
               </button>

                <button class="btn-accent"
                    onclick="deleteCollection(${index})">
                    حذف مجموعه
                </button>

                <button class="btn-primary-custom"
                    onclick="openCollection(${index})">
                    ورود به مجموعه
                      </button>
            </div>
        </div>
    `;
});
}

function deleteCollection(index) {
    const confirmDelete = confirm("آیا مطمئنی که می‌خوای این مجموعه رو حذف کنی؟");

    if (confirmDelete) {
        collections.splice(index, 1);

        localStorage.setItem("collections", JSON.stringify(collections));

        displayCollections();
    }
}


function editCollection(index) {
    const collection = collections[index];

    const newName = prompt("نام جدید مجموعه:", collection.name);

    if (newName === null) return;

    if (newName.trim() === "") {
        alert("نام مجموعه نمی‌تواند خالی باشد.");
        return;
    }

    const newDescription = prompt(
        "توضیحات جدید مجموعه:",
        collection.description
    );

    if (newDescription === null) return;

    collection.name = newName.trim();
    collection.description = newDescription.trim();

    localStorage.setItem("collections", JSON.stringify(collections));

    displayCollections();
}

function openCollection(index) {
    const collection = collections[index];

    const url = `flashcards.html?id=${collection.id}&name=${encodeURIComponent(collection.name)}`;

    window.location.href = url;
}
 

// ایجاد مجموعه جدید
collectionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("collection-name").value.trim();
    const description = document.getElementById("collection-description").value.trim();

    if (!name) return;

    const newCollection = {
        id: Date.now(),
        name: name,
        description: description
    };

    collections.push(newCollection);

    localStorage.setItem("collections", JSON.stringify(collections));

    collectionForm.reset();
    displayCollections();
});

// نمایش مجموعه‌ها هنگام باز شدن صفحه
displayCollections();
