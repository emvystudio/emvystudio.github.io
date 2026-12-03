import { readdirSync } from "node:fs";
import { basename, extname } from "node:path";

function normalizeSkill(skill) {
    if (!skill || typeof skill !== "string") return "";

    return skill
        .toLowerCase()
        .replace(/#/g, "sharp")
        .replace(/\+/g, "plus")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

function isVisibleProject(project) {
    const data = project.data ?? project;
    const inputPath = project.inputPath ?? data.page?.inputPath ?? "";
    const visibility = data.projectVisibility ?? {};
    const hiddenCategories = new Set(visibility.hiddenCategories ?? []);
    const hiddenProjects = new Set((visibility.hiddenProjects ?? []).map((project) => project.toLowerCase()));
    const pathSegments = inputPath.replaceAll("\\", "/").split("/").filter(Boolean);

    if (!pathSegments.includes("pieces")) return true;

    const projectName = basename(inputPath, extname(inputPath)).toLowerCase();
    return !hiddenCategories.has(data.category) && !hiddenProjects.has(projectName);
}

function getVisibleProjects(collection) {
    return collection.getFilteredByGlob("./pieces/**/*.{njk,md}").filter(isVisibleProject);
}

export default function (eleventyConfig) {

    const supportedBannerExtensions = new Set([".gif", ".jpeg", ".jpg", ".png", ".webp"]);
    const availableImages = readdirSync(new URL("./images/", import.meta.url));

    // ✅ PASSTHROUGH — must be at top-level
    eleventyConfig.addPassthroughCopy({
        "assets": "assets",
        "images": "images"
    });

    // ✅ sanity log (important)
    console.log("Eleventy config loaded: passthrough enabled");

    eleventyConfig.addGlobalData("eleventyComputed.permalink", () => (data) => {
        return isVisibleProject(data) ? undefined : false;
    });

    eleventyConfig.addCollection("categories", (collection) => {
        const items = getVisibleProjects(collection);
        const categories = {};

        for (const item of items) {
            const { category, heroImage } = item.data;
            if (!category) continue;

            if (!categories[category]) {
                categories[category] = {
                    items: [],
                    heroImage: []
                };
            }
            categories[category].items.push(item);
            
            if (heroImage) {
                categories[category].heroImage.push(heroImage);
            }
        }

        return categories;
    });

    eleventyConfig.addCollection("projects", (collection) => {
        return getVisibleProjects(collection);
    });

    // Sort by date (newest first)
    eleventyConfig.addCollection("projectsByDate", (collection) => {
        return collection
            .getFilteredByGlob("./pieces/**/*.{njk,md}")
            .filter(isVisibleProject)
            .sort((a, b) => {
                const dateA = Date.parse(a.data.date) || 0;
                const dateB = Date.parse(b.data.date) || 0;
                return dateB - dateA;
            });
    });

// Sort alphabetically by title
    eleventyConfig.addCollection("projectsByTitle", (collection) => {
        return collection
            .getFilteredByGlob("./pieces/**/*.{njk,md}")
            .filter(isVisibleProject)
            .sort((a, b) => {
                const titleA = (a.data.title || "").toLowerCase();
                const titleB = (b.data.title || "").toLowerCase();
                return titleA.localeCompare(titleB);
            });
    });

// Sort by category, then title
    eleventyConfig.addCollection("projectsByCategory", (collection) => {
        return collection
            .getFilteredByGlob("./pieces/**/*.{njk,md}")
            .filter(isVisibleProject)
            .sort((a, b) => {
                const catA = (a.data.category || "").toLowerCase();
                const catB = (b.data.category || "").toLowerCase();
                if (catA === catB) {
                    return (a.data.title || "").localeCompare(b.data.title || "");
                }
                return catA.localeCompare(catB);
            });
    });
    eleventyConfig.addFilter("allTags", (collections) => {
        const tagSet = new Set();

        collections.projects.forEach(item => {
            if (Array.isArray(item.data.tags)) {
                item.data.tags.forEach(tag => tagSet.add(tag));
            }
        });

        return [...tagSet];
    });

    eleventyConfig.addFilter("allProjectTags", (projects) => {
        if (!Array.isArray(projects)) {
            return [];
        }

        const set = new Set();

        projects.forEach(p => {
            if (Array.isArray(p.data?.tags)) {
                p.data.tags.forEach(tag => set.add(tag));
            }
        });

        return [...set];
    });
    
    eleventyConfig.addFilter("allRoles", (projects) => {
        if (!Array.isArray(projects)) {
            return [];
        }

        const set = new Set();

        projects.forEach(p => {
            if (Array.isArray(p.data?.roles)) {
                p.data.roles.forEach(role => set.add(role));
            }
        });

        return [...set];
    });
    
    eleventyConfig.addFilter("normalizeSkill", normalizeSkill);

    eleventyConfig.addFilter("allSkills", (projects) => {
        if (!Array.isArray(projects)) return [];

        const skills = new Map();

        projects.forEach((project) => {
            if (!Array.isArray(project.data?.skills)) return;

            project.data.skills.forEach((skill) => {
                const key = normalizeSkill(skill);
                if (key && !skills.has(key)) skills.set(key, { key, label: skill });
            });
        });

        return [...skills.values()].sort((a, b) => a.label.localeCompare(b.label));
    });

    eleventyConfig.addFilter("normalizeRole", (role) => {
        if (!role || typeof role !== "string") return "";

        return role
            .toLowerCase()
            .replace(/#/g, "sharp")
            .replace(/\+/g, "plus")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
    });
    
    eleventyConfig.addFilter("projectBanner", (project) => {
        const inputPath = project?.inputPath;
        if (!inputPath) return project?.data?.heroImage || "";

        const projectName = basename(inputPath, extname(inputPath)).toLowerCase();
        const expectedName = `${projectName}1`;
        const banner = availableImages.find((image) => {
            const extension = extname(image).toLowerCase();
            const imageName = basename(image, extname(image)).toLowerCase();
            return supportedBannerExtensions.has(extension) && imageName === expectedName;
        });

        return banner ? `/images/${banner}` : project.data.heroImage || "";
    });

    return {
        dir: {
            input: ".",
            includes: "_includes",
            data: "_data",
            output: "_site"
        }
    };
}