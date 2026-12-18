const {parse: parseHtml} = require("parse5");

module.exports = {fetch: fetchMetadata};

async function fetchMetadata(url) {
    const response = await fetch(url)
    const html = await response.text()
    return parse(html, url)
}

async function parse(html, url) {
    if (!html)
        return {
            url
        };

    const tags = openGraphTags(html);
    return {
        url: tags.get("og:url") || url,
        title: tags.get("og:title") || tags.get("title") || "",
        description: tags.get("og:description"),
        image: await ogImage(tags.get("og:image")),
    };
}

async function ogImage(url) {
    return await imageIsValid(url) ? url : null
}

async function imageIsValid(url) {
    try {
        const response = await fetch(url)
        return response.headers.get("content-type").startsWith("image/");
    } catch (e) {
        return false;
    }
}

function openGraphTags(html) {
    const tags = new Map();
    const pending = [parseHtml(html)];
    while (pending.length) {
        const node = pending.pop();
        if (node.tagName === "meta") {
            const property = node.attrs.find(({name}) => name === "property")?.value;
            if (property?.startsWith("og:") && !tags.has(property)) {
                tags.set(property, node.attrs.find(({name}) => name === "content")?.value);
            }
        }
        if (node.tagName === "title" && node.parentNode?.tagName === "head") {
            const title = node.childNodes.map(child => child.value).join("");
            tags.set("title", (tags.get("title") || "") + title);
        }
        for (let index = (node.childNodes?.length ?? 0) - 1; index >= 0; index--) {
            pending.push(node.childNodes[index]);
        }
    }
    return tags;
}
