var coll = document.getElementsByClassName("collapsible");
var i;

const feedList = document.querySelector(".feed-list");
const sortLinks = document.querySelectorAll(".feed-sort a[data-sort]");

if (feedList && sortLinks.length) {
    const sortProjects = (sort) => {
        const projects = Array.from(feedList.children);

        projects.sort((a, b) => {
            const titleA = (a.dataset.title || "").toLocaleLowerCase();
            const titleB = (b.dataset.title || "").toLocaleLowerCase();
            const categoryA = (a.dataset.category || "").toLocaleLowerCase();
            const categoryB = (b.dataset.category || "").toLocaleLowerCase();

            if (sort === "title") {
                return titleA.localeCompare(titleB);
            }

            if (sort === "category") {
                return categoryA.localeCompare(categoryB) || titleA.localeCompare(titleB);
            }

            const dateA = a.dataset.date || "";
            const dateB = b.dataset.date || "";
            return dateB.localeCompare(dateA) || titleA.localeCompare(titleB);
        });

        feedList.append(...projects);
        sortLinks.forEach((link) => {
            const isActive = link.dataset.sort === sort;
            link.classList.toggle("active", isActive);
            link.setAttribute("aria-current", isActive ? "true" : "false");
        });
    };

    const applySortFromUrl = () => {
        const requestedSort = new URLSearchParams(window.location.search).get("sort");
        const sort = ["date", "title", "category"].includes(requestedSort) ? requestedSort : "date";
        sortProjects(sort);
    };

    sortLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            const sort = link.dataset.sort;
            history.pushState(null, "", link.href);
            sortProjects(sort);
        });
    });

    window.addEventListener("popstate", applySortFromUrl);
    applySortFromUrl();
}

const filterButtons = document.querySelectorAll(".feed-filter-option[data-filter-group]");
const cardFilterButtons = document.querySelectorAll(".piece-filter[data-filter-group]");
const allFilterButtons = [...filterButtons, ...cardFilterButtons];
const skillFilterButtons = document.querySelectorAll("[data-skill-filter]");
const categoryModeButtons = document.querySelectorAll("[data-category-mode]");
const tagModeButtons = document.querySelectorAll("[data-tag-mode]");
const skillModeButtons = document.querySelectorAll("[data-skill-mode]");
const tagToggle = document.querySelector("[data-tag-toggle]");
const tagOptions = document.querySelector("#feed-tag-options");
const tagToggleIndicator = document.querySelector("[data-tag-toggle-indicator]");
const skillToggle = document.querySelector("[data-skill-toggle]");
const skillOptions = document.querySelector("#feed-skill-options");
const skillToggleIndicator = document.querySelector("[data-skill-toggle-indicator]");
const filterResetLink = document.querySelector("[data-filter-reset-link]");
const filterReset = document.querySelector("[data-filter-reset]");
const visibleCount = document.querySelector("[data-feed-visible-count]");
const emptyState = document.querySelector(".feed-empty");

if (feedList && filterButtons.length) {
    const projects = Array.from(feedList.children);
    const filterStorageKey = "emvy-feed-filters";
    const availableFilters = {
        category: new Set(Array.from(filterButtons).filter((button) => button.dataset.filterGroup === "category").map((button) => button.dataset.filterValue).filter(Boolean)),
        tag: new Set(Array.from(filterButtons).filter((button) => button.dataset.filterGroup === "tag").map((button) => button.dataset.filterValue).filter(Boolean)),
        skill: new Set(Array.from(filterButtons).filter((button) => button.dataset.filterGroup === "skill").map((button) => button.dataset.filterValue).filter(Boolean))
    };
    let savedFilters = {};

    try {
        savedFilters = JSON.parse(sessionStorage.getItem(filterStorageKey) || "{}");
    } catch (error) {
        savedFilters = {};
    }

    if (!savedFilters || typeof savedFilters !== "object") {
        savedFilters = {};
    }

    let categoryMode = savedFilters.categoryMode === "or" ? "or" : "and";
    let tagMode = savedFilters.tagMode === "or" ? "or" : "and";
    let skillMode = savedFilters.skillMode === "or" ? "or" : "and";
    const savedCategories = (Array.isArray(savedFilters.category) ? savedFilters.category : []).filter((value) => availableFilters.category.has(value));
    const savedTags = (Array.isArray(savedFilters.tag) ? savedFilters.tag : []).filter((value) => availableFilters.tag.has(value));
    const savedSkills = (Array.isArray(savedFilters.skills) ? savedFilters.skills : (typeof savedFilters.skill === "string" && savedFilters.skill ? [savedFilters.skill] : [])).filter((value) => availableFilters.skill.has(value));

    const selectedFilters = {
        category: new Set(categoryMode === "or" ? savedCategories.slice(-1) : savedCategories),
        tag: new Set(tagMode === "or" ? savedTags.slice(-1) : savedTags),
        skill: new Set(skillMode === "or" ? savedSkills.slice(-1) : savedSkills)
    };

    [[tagToggle, tagOptions, tagToggleIndicator], [skillToggle, skillOptions, skillToggleIndicator]].forEach(([toggle, options, indicator]) => {
        if (!toggle || !options) return;

        toggle.addEventListener("click", () => {
            const expanded = toggle.getAttribute("aria-expanded") !== "true";

            toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
            options.setAttribute("aria-hidden", expanded ? "false" : "true");
            options.inert = !expanded;
            toggle.closest(".feed-filter-group").dataset.expanded = expanded ? "true" : "false";
            if (indicator) indicator.textContent = expanded ? "−" : "+";
        });
    });

    const applyFilters = () => {
        const projectsInSelectedCategories = projects.filter((project) =>
            selectedFilters.category.size === 0 || selectedFilters.category.has(project.dataset.category)
        );
        const availableTags = new Set(projectsInSelectedCategories.flatMap((project) =>
            (project.dataset.tags || "").split(",").filter(Boolean)
        ));
        const availableSkills = new Set(projectsInSelectedCategories.flatMap((project) =>
            (project.dataset.skills || "").split(",").filter(Boolean)
        ));

        selectedFilters.tag.forEach((tag) => {
            if (!availableTags.has(tag)) selectedFilters.tag.delete(tag);
        });
        selectedFilters.skill.forEach((skill) => {
            if (!availableSkills.has(skill)) selectedFilters.skill.delete(skill);
        });

        let visibleProjects = 0;

        projects.forEach((project) => {
            const projectTags = new Set((project.dataset.tags || "").split(",").filter(Boolean));
            const projectSkills = new Set((project.dataset.skills || "").split(",").filter(Boolean));
            const matchesCategory = selectedFilters.category.size === 0 || selectedFilters.category.has(project.dataset.category);
            const matchesTag = selectedFilters.tag.size === 0 || Array.from(selectedFilters.tag).some((tag) => projectTags.has(tag));
            const matchesSkill = selectedFilters.skill.size === 0 || (skillMode === "and"
                ? Array.from(selectedFilters.skill).every((skill) => projectSkills.has(skill))
                : Array.from(selectedFilters.skill).some((skill) => projectSkills.has(skill)));
            const isVisible = matchesCategory && matchesTag && matchesSkill;

            project.hidden = !isVisible;
            if (isVisible) visibleProjects += 1;
        });

        allFilterButtons.forEach((button) => {
            const selected = selectedFilters[button.dataset.filterGroup];
            const isPressed = selected.has(button.dataset.filterValue);

            if (button.dataset.filterGroup === "tag" || button.dataset.filterGroup === "skill") {
                const available = button.dataset.filterGroup === "tag" ? availableTags : availableSkills;
                button.hidden = !available.has(button.dataset.filterValue);
            }

            button.setAttribute("aria-pressed", isPressed ? "true" : "false");
        });

        skillFilterButtons.forEach((button) => {
            button.setAttribute("aria-pressed", selectedFilters.skill.has(button.dataset.skillFilter) ? "true" : "false");
        });

        categoryModeButtons.forEach((button) => {
            button.setAttribute("aria-pressed", button.dataset.categoryMode === categoryMode ? "true" : "false");
        });

        tagModeButtons.forEach((button) => {
            button.setAttribute("aria-pressed", button.dataset.tagMode === tagMode ? "true" : "false");
        });

        skillModeButtons.forEach((button) => {
            button.setAttribute("aria-pressed", button.dataset.skillMode === skillMode ? "true" : "false");
        });

        if (filterResetLink) {
            filterResetLink.textContent = selectedFilters.category.size || selectedFilters.tag.size || selectedFilters.skill.size ? "CLEAR FILTERS" : "PORTFOLIO";
        }

        if (visibleCount) visibleCount.textContent = visibleProjects;
        if (emptyState) emptyState.hidden = visibleProjects > 0;

        try {
            sessionStorage.setItem(filterStorageKey, JSON.stringify({
                category: Array.from(selectedFilters.category),
                tag: Array.from(selectedFilters.tag),
                skills: Array.from(selectedFilters.skill),
                categoryMode,
                tagMode,
                skillMode
            }));
        } catch (error) {
            // Keep filtering functional when session storage is unavailable.
        }
    };

    const toggleFilter = (button) => {
            const selected = selectedFilters[button.dataset.filterGroup];
            const value = button.dataset.filterValue;

            if (button.dataset.filterGroup === "category" && categoryMode === "or") {
                if (selected.has(value)) {
                    selected.clear();
                } else {
                    selected.clear();
                    selected.add(value);
                }
            } else if (button.dataset.filterGroup === "tag" && tagMode === "or") {
                if (selected.has(value)) {
                    selected.clear();
                } else {
                    selected.clear();
                    selected.add(value);
                }
            } else if (button.dataset.filterGroup === "skill" && skillMode === "or") {
                if (selected.has(value)) {
                    selected.clear();
                } else {
                    selected.clear();
                    selected.add(value);
                }
            } else if (selected.has(value)) {
                selected.delete(value);
            } else {
                selected.add(value);
            }

            applyFilters();
    };

    allFilterButtons.forEach((button) => {
        button.addEventListener("click", () => toggleFilter(button));
    });

    skillFilterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            toggleFilter({
                dataset: {
                    filterGroup: "skill",
                    filterValue: button.dataset.skillFilter
                }
            });
        });
    });

    categoryModeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            categoryMode = button.dataset.categoryMode;

            if (categoryMode === "or" && selectedFilters.category.size > 1) {
                const mostRecentlySelected = Array.from(selectedFilters.category).pop();
                selectedFilters.category.clear();
                selectedFilters.category.add(mostRecentlySelected);
            }

            applyFilters();
        });
    });

    tagModeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            tagMode = button.dataset.tagMode;

            if (tagMode === "or" && selectedFilters.tag.size > 1) {
                const mostRecentlySelected = Array.from(selectedFilters.tag).pop();
                selectedFilters.tag.clear();
                selectedFilters.tag.add(mostRecentlySelected);
            }

            applyFilters();
        });
    });

    skillModeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            skillMode = button.dataset.skillMode;

            if (skillMode === "or" && selectedFilters.skill.size > 1) {
                const mostRecentlySelected = Array.from(selectedFilters.skill).pop();
                selectedFilters.skill.clear();
                selectedFilters.skill.add(mostRecentlySelected);
            }

            applyFilters();
        });
    });

    const resetFilters = () => {
        selectedFilters.category.clear();
        selectedFilters.tag.clear();
        selectedFilters.skill.clear();
        applyFilters();
    };

    if (filterResetLink) {
        filterResetLink.addEventListener("click", (event) => {
            if (selectedFilters.category.size || selectedFilters.tag.size || selectedFilters.skill.size) {
                event.preventDefault();
                resetFilters();
            }
        });
    }

    if (filterReset) {
        filterReset.addEventListener("click", resetFilters);
    }

    applyFilters();
}

for (i = 0; i < coll.length; i++) {
    coll[i].addEventListener("click", function() {
        this.classList.toggle("active");
        var content = this.nextElementSibling;
        if (content.style.maxHeight){
            content.style.maxHeight = null;
        } else {
            content.style.maxHeight = content.scrollHeight + "px";
        }
    });
}

//piece background roller
document.querySelectorAll('.piece').forEach(piece => {
    if (!piece.dataset.images) return; // skip if no images defined

    const images = piece.dataset.images.split(',');
    let index = 0;
    let interval;

    piece.addEventListener('mouseenter', () => {
        index = 0;

        startTimeout = setTimeout(() => {
            piece.style.backgroundImage = `url(${images[index]})`;

            interval = setInterval(() => {
                index = (index + 1) % images.length;
                piece.style.backgroundImage = `url(${images[index]})`;
            }, 333); // cycle speed
        }, 00); // delay before slideshow starts
    });

    piece.addEventListener('mouseleave', () => {
        clearInterval(interval);
        clearTimeout(startTimeout);
        piece.style.backgroundImage = "none";
    });

//trying to add a program that slides the white of the background  to grey as the user scrolls
    window.addEventListener("scroll", () => {
        let scrollPosition = window.scrollY / (document.body.scrollHeight - window.innerHeight);
        document.documentElement.style.setProperty("--background-color", `rgba(${0}, ${0}, ${0}, ${scrollPosition * .01})`);
    });
        // Restore scroll position after reload
        const savedScroll = sessionStorage.getItem("feedScroll");
        if (savedScroll !== null) {
        window.scrollTo(0, parseInt(savedScroll, 10));
        sessionStorage.removeItem("feedScroll");
    }

        // Save scroll position before leaving
        document.addEventListener("click", (e) => {
        const link = e.target.closest("a[href*='?sort=']");
        if (link) {
        sessionStorage.setItem("feedScroll", window.scrollY);
    }
    });
});
