let githubToken = null;
let parsedURL = null;

const urlInput = document.getElementById("githubUrl");
const tokenInput = document.getElementById("tokenInput");
const clearTokenBtn = document.getElementById("clearTokenBtn");
const fetchBtn = document.getElementById("fetchBtn");
const downloadBtn = document.getElementById("downloadBtn");
const fileTree = document.getElementById("fileTree");
const status = document.getElementById("status");
const progress = document.getElementById("progress");
const progressBar = document.getElementById("progressBar");
const selectAllBtn = document.getElementById("selectAllBtn");
const selectNoneBtn = document.getElementById("selectNoneBtn");
const rateLimitBox = document.getElementById("rateLimit");

/* ================= TOKEN ================= */

tokenInput.addEventListener("input", () => {
    githubToken = tokenInput.value.trim() || null;
    updateRateLimitLabel(null);
});

clearTokenBtn.onclick = () => {
    tokenInput.value = "";
    githubToken = null;
    updateRateLimitLabel(null);
};

/* ================= STATUS ================= */

function showStatus(msg, type) {
    status.textContent = msg;
    status.className = `status ${type}`;
    status.style.display = "block";
}

/* ================= RATE LIMIT UI ================= */

function updateRateLimitLabel(info) {
    if (!rateLimitBox) return;

    if (!info) {
        rateLimitBox.textContent = "Rate limit: unknown";
        rateLimitBox.className = "rate-limit";
        return;
    }

    const { remaining, limit, reset, authed } = info;
    const percent = remaining / limit;

    rateLimitBox.textContent = `Rate limit: ${remaining} / ${limit} remaining (${
        authed ? "Token" : "IP"
    })`;

    if (remaining === 0) {
        rateLimitBox.className = "rate-limit error";
    } else if (percent < 0.2) {
        rateLimitBox.className = "rate-limit warn";
    } else {
        rateLimitBox.className = "rate-limit ok";
    }
}

/* ================= URL ================= */

function parseGitHubUrl(url) {
    const m = url.match(/github\.com\/([^\/]+)\/([^\/]+)\/tree\/([^\/]+)\/(.+)/);
    if (!m) return null;
    return { owner: m[1], repo: m[2], branch: m[3], path: m[4] };
}

/* ================= FETCH TREE ================= */

async function fetchTree({ owner, repo, branch }) {
    const headers = githubToken ? { Authorization: `Bearer ${githubToken}` } : {};
    const res = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
        { headers }
    );

    // Read rate limit headers
    const limitInfo = {
        limit: Number(res.headers.get("X-RateLimit-Limit")),
        remaining: Number(res.headers.get("X-RateLimit-Remaining")),
        reset: Number(res.headers.get("X-RateLimit-Reset")),
        authed: !!githubToken
    };

    updateRateLimitLabel(limitInfo);

    if (res.status === 403 && limitInfo.remaining === 0) {
        throw new Error("Rate limit exceeded");
    }

    if (!res.ok) {
        throw new Error("Failed to fetch tree");
    }

    return (await res.json()).tree;
}

/* ================= TREE BUILD ================= */

function buildTree(paths) {
    const root = {};
    for (const p of paths) {
        let node = root;
        p.split("/").forEach((part) => {
            node[part] ??= {};
            node = node[part];
        });
    }
    return root;
}

/* ================= CHECKBOX HELPERS ================= */

function setChildrenChecked(container, checked) {
    container.querySelectorAll("input[type=checkbox]").forEach((cb) => {
        cb.checked = checked;
        cb.indeterminate = false;
    });
}

function updateParentState(folderEl) {
    if (!folderEl) return;

    const parent = folderEl.closest(".folder-content")?.parentElement;
    if (!parent) return;

    const parentCheckbox = parent.querySelector(":scope > .folder-header input");
    const children = folderEl.querySelectorAll("input[data-type='file']");

    let checked = 0;
    children.forEach((cb) => cb.checked && checked++);

    if (checked === 0) {
        parentCheckbox.checked = false;
        parentCheckbox.indeterminate = false;
    } else if (checked === children.length) {
        parentCheckbox.checked = true;
        parentCheckbox.indeterminate = false;
    } else {
        parentCheckbox.indeterminate = true;
    }

    updateParentState(parent);
}

/* ================= RENDER ================= */

function renderNode(node, basePath = "") {
    const container = document.createElement("div");

    for (const name in node) {
        const fullPath = basePath ? `${basePath}/${name}` : name;

        // FILE
        if (Object.keys(node[name]).length === 0) {
            const label = document.createElement("label");
            label.innerHTML = `
            <input type="checkbox" data-type="file" value="${fullPath}" checked>
            ${name}
            `;
            const cb = label.querySelector("input");
            cb.onchange = () => updateParentState(label.closest(".folder-content"));
            container.appendChild(label);
        }

        // FOLDER
        else {
            const folder = document.createElement("div");
            folder.className = "folder";

            const header = document.createElement("div");
            header.className = "folder-header";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.dataset.type = "folder";
            checkbox.checked = true;

            const arrow = document.createElement("span");
            arrow.textContent = "▾ ";

            const nameSpan = document.createElement("span");
            nameSpan.textContent = name;

            header.appendChild(checkbox);
            header.appendChild(arrow);
            header.appendChild(nameSpan);

            const content = renderNode(node[name], fullPath);
            content.className = "folder-content";

            checkbox.onchange = () => {
                setChildrenChecked(content, checkbox.checked);
                updateParentState(folder);
            };

            header.onclick = (e) => {
                if (e.target === checkbox) return;
                const open = content.style.display !== "none";
                content.style.display = open ? "none" : "block";
                arrow.textContent = open ? "▸ " : "▾ ";
            };

            folder.appendChild(header);
            folder.appendChild(content);
            container.appendChild(folder);
        }
    }

    return container;
}

/* ================= FETCH CLICK ================= */

fetchBtn.onclick = async () => {
    parsedURL = parseGitHubUrl(urlInput.value.trim());
    if (!parsedURL) return showStatus("Invalid GitHub folder URL", "error");

    showStatus("Fetching file list…", "info");
    downloadBtn.disabled = true;

    try {
        const tree = await fetchTree(parsedURL);
        const files = tree
        .filter(
            (i) => i.type === "blob" && i.path.startsWith(parsedURL.path + "/")
        )
        .map((i) => i.path.replace(parsedURL.path + "/", ""));

        fileTree.innerHTML = "";
        fileTree.appendChild(renderNode(buildTree(files)));
        fileTree.style.display = "block";

        downloadBtn.disabled = false;
        showStatus("Select files or folders to download", "success");
    } catch (err) {
        showStatus(err.message, "error");
    }
};

/* ================= SELECT ================= */

selectAllBtn.onclick = () =>
fileTree.querySelectorAll("input[type=checkbox]").forEach((cb) => {
    cb.checked = true;
    cb.indeterminate = false;
});

selectNoneBtn.onclick = () =>
fileTree.querySelectorAll("input[type=checkbox]").forEach((cb) => {
    cb.checked = false;
    cb.indeterminate = false;
});

/* ================= DOWNLOAD ================= */

downloadBtn.onclick = async () => {
    const selectedFiles = [
        ...fileTree.querySelectorAll("input[data-type='file']:checked")
    ].map((cb) => cb.value);

    if (!selectedFiles.length) return showStatus("No files selected", "error");

    progress.style.display = "block";
    progressBar.style.width = "0%";

    const writer = new zip.ZipWriter(new zip.BlobWriter("application/zip"));

    let done = 0;
    for (const file of selectedFiles) {
        await writer.add(
            file,
            new zip.HttpReader(
                `https://raw.githubusercontent.com/${parsedURL.owner}/${parsedURL.repo}/${parsedURL.branch}/${parsedURL.path}/${file}`
            )
        );
        done++;
        progressBar.style.width = `${(done / selectedFiles.length) * 100}%`;
    }

    const blob = await writer.close();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "selected-files.zip";
    a.click();
    URL.revokeObjectURL(a.href);

    progress.style.display = "none";
    showStatus("Download complete!", "success");
};
