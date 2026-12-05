const files = ["CrowdTesting_UX_Mironov.pptx", "Тестовое_задание_СrowdTesting_Миронова_Никиты.pptx", "Кейс_UX_проблем_Ярмарка_Мастеров_Никита_Миронов.pptx", "Кейс_UX_исследования_VK_Шаги_Миронов_Никита.pptx"];
document.querySelectorAll("[data-file]").forEach(a => { const name = files.find(f => f.includes(a.dataset.file)); if (name) a.href = "files/" + encodeURIComponent(name); else { a.removeAttribute("href"); a.textContent = "Презентация недоступна"; } });



const topButton = document.querySelector(".back-to-top");
if (topButton) { const header = document.querySelector("body > header"); const updateTopButton = () => { topButton.hidden = !header || window.scrollY < header.offsetHeight; }; window.addEventListener("scroll", updateTopButton, { passive: true }); window.addEventListener("resize", updateTopButton); topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" })); updateTopButton(); }
document.querySelectorAll('a[data-scroll]:not(.site-header a)').forEach(function(a){a.addEventListener('click',function(e){var target=document.getElementById(a.dataset.scroll);if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth'});}})});
