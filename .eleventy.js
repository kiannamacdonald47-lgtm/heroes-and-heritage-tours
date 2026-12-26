const markdownIt = require("markdown-it")({ html: false, breaks: false, linkify: true });

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("media");
  eleventyConfig.addPassthroughCopy("photos");
  eleventyConfig.addPassthroughCopy("admin");
  eleventyConfig.addPassthroughCopy("robots.txt");
  eleventyConfig.addPassthroughCopy("favicon.ico");

  eleventyConfig.addFilter("currency", (value) => {
    return Number(value).toLocaleString("en-US");
  });

  // The live site serves pages without .html, so canonicals and the sitemap use that form.
  eleventyConfig.addFilter("cleanUrl", (url) => (url || "/").replace(/\/index\.html$/, "/").replace(/\.html$/, ""));

  // JSON-LD helper: safe to print inside a <script> block.
  eleventyConfig.addFilter("jsonLd", (value) => JSON.stringify(value).replace(/</g, "\\u003c"));

  eleventyConfig.addFilter("md", (value) => {
    return markdownIt.renderInline(value || "");
  });

  eleventyConfig.addFilter("initials", (name) => {
    return (name || "")
      .replace(/\(.*?\)/g, "")
      .split(/\s+/)
      .filter((w) => w && /^[A-Z]/.test(w))
      .map((w) => w[0])
      .slice(-2)
      .join("");
  });

  eleventyConfig.addFilter("relatedTours", (tours, currentSlug, count) => {
    return (tours || []).filter((t) => t.slug !== currentSlug).slice(0, count);
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
