// Example only: add this to your existing portfolio frontend after the public API Worker is deployed.
// Replace the URL with your actual portfolio-public-api Worker URL.
const PORTFOLIO_API = "https://portfolio-public-api.YOUR-SUBDOMAIN.workers.dev";

async function loadPublishedPortfolioProjects(type = "") {
  const url = new URL(`${PORTFOLIO_API}/api/projects`);
  if (type) url.searchParams.set("type", type);
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to load portfolio projects");
  const { projects } = await response.json();
  return projects.map(project => ({
    ...project,
    images: (project.media || []).map(media => `${PORTFOLIO_API}/media/${media.id}`)
  }));
}

// Example:
// const projects = await loadPublishedPortfolioProjects("ads-design");
// Render projects into your existing gallery component.
// Do not replace your current portfolio rendering until this has been tested.
