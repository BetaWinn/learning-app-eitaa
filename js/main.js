
const themeButton = document.getElementById("theme-toggle");

function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);

    if (themeButton) {
        themeButton.textContent = theme === "dark" ? "☀️" : "🌙";
        themeButton.setAttribute(
            "aria-label",
            theme === "dark" ? "تغییر به تم روشن" : "تغییر به تم تاریک"
        );
    }
}

const savedTheme = localStorage.getItem("theme") || "light";
setTheme(savedTheme);

if (themeButton) {
    themeButton.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");

        setTheme(currentTheme === "dark" ? "light" : "dark");
    });
}
