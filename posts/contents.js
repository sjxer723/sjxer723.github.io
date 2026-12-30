// Kramdown supplies the section IDs, including IDs chosen by the author.
const headings = document.querySelectorAll(".post-body h2[id]");
if (headings.length > 1) {
  const contents = document.querySelector(".post-contents");
  const list = contents.querySelector("ul");
  for (const heading of headings) {
    const link = document.createElement("a");
    link.href = "#" + encodeURIComponent(heading.id);
    link.textContent = heading.textContent;
    const item = document.createElement("li");
    item.append(link);
    list.append(item);
  }
  contents.hidden = false;
}
