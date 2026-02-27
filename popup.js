function toMarkdown(nodes, depth = 0) {
  let lines = [];
  for (const node of nodes) {
    if (node.url) {
      lines.push(
        `${"  ".repeat(depth)}- [${node.title || node.url}](${node.url})`,
      );
    } else if (node.children) {
      lines.push(`${"#".repeat(Math.min(depth + 1, 6))} ${node.title}`);
      lines.push(...toMarkdown(node.children, depth + 1));
    }
  }
  return lines;
}

function toHtml(nodes, depth = 0) {
  let lines = [];
  const indent = "  ".repeat(depth);
  for (const node of nodes) {
    if (node.url) {
      lines.push(
        `${indent}<dt><a href="${node.url}">${node.title || node.url}</a></dt>`,
      );
    } else if (node.children) {
      lines.push(`${indent}<dt><h3>${node.title}</h3></dt>`);
      lines.push(`${indent}<dl>`);
      lines.push(...toHtml(node.children, depth + 1));
      lines.push(`${indent}</dl>`);
    }
  }
  return lines;
}

function download(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function setStatus(msg) {
  const el = document.getElementById("status");
  el.textContent = msg;
  el.classList.add("success");
  setTimeout(() => {
    el.textContent = "";
    el.classList.remove("success");
  }, 3000);
}

document.getElementById("exportMd").addEventListener("click", () => {
  chrome.bookmarks.getTree((tree) => {
    const md = toMarkdown(tree[0].children).join("\n");
    download("bookmarks.md", md, "text/markdown");
    setStatus("Exported bookmarks.md");
  });
});

document.getElementById("exportHtml").addEventListener("click", () => {
  chrome.bookmarks.getTree((tree) => {
    const body = toHtml(tree[0].children).join("\n");
    const html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL>
${body}
</DL>`;
    download("bookmarks.html", html, "text/html");
    setStatus("Exported bookmarks.html");
  });
});
