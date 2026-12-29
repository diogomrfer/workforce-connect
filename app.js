(() => {
  const root = document.getElementById("app");
  if (!root) {
    return;
  }

  function clear() {
    while (root.firstChild) {
      root.removeChild(root.firstChild);
    }
  }

  function el(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function showMessage(title, body) {
    clear();
    root.appendChild(el("h1", title));
    root.appendChild(el("p", body));
  }

  function fallbackCopy(input, button) {
    input.select();
    input.setSelectionRange(0, input.value.length);
    try {
      if (document.execCommand("copy")) {
        button.textContent = "Copied";
      }
    } catch (_) {
    }
  }

  const query = new URLSearchParams(location.search);
  if (query.has("code") || query.has("state")) {
    const code = query.get("code") || "";
    const state = query.get("state") || "";
    history.replaceState(null, "", location.pathname);

    if (!/^[0-9a-f]{32}$/.test(state) || !/^[A-Za-z0-9_-]+$/.test(code)) {
      showMessage(
        "Invalid callback",
        "GitHub callback parameters are missing or invalid. Run the setup command again for a new link."
      );
      return;
    }

    const token = state + ":" + code;
    clear();
    root.appendChild(el("h1", "GitHub App created"));
    root.appendChild(el("p", "Copy this one-time code and paste it into your terminal:"));

    const row = el("div");
    row.className = "row";

    const input = el("input");
    input.type = "text";
    input.readOnly = true;
    input.value = token;
    input.setAttribute("aria-label", "One-time setup code");
    input.addEventListener("click", () => input.select());
    input.addEventListener("focus", () => input.select());

    const button = el("button", "Copy code");
    button.type = "button";
    button.addEventListener("click", () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(token).then(
          () => {
            button.textContent = "Copied";
          },
          () => fallbackCopy(input, button)
        );
      } else {
        fallbackCopy(input, button);
      }
    });

    row.appendChild(input);
    row.appendChild(button);
    root.appendChild(row);
    root.appendChild(
      el("p", "The terminal will verify the App and print the link to install it on your repository.")
    );
    return;
  }

  if (location.hash.length > 1) {
    const hash = new URLSearchParams(location.hash.slice(1));
    const s = hash.get("s") || "";
    const n = hash.get("n") || "";
    const o = hash.get("o") || "";
    const p = hash.get("p") || "";

    const validState = /^[0-9a-f]{32}$/.test(s);
    const validName = /^[A-Za-z0-9._-]{1,34}$/.test(n) && n !== "." && n !== "..";
    const validOrg = o === "" || (/^[A-Za-z0-9._-]{1,100}$/.test(o) && o !== "." && o !== "..");
    const validPool = p === "" || p === "0" || p === "1";

    if (!validState || !validName || !validOrg || !validPool) {
      showMessage("Invalid setup link", "Open the full URL printed in your terminal.");
      return;
    }

    const action = o
      ? "https://github.com/organizations/" + encodeURIComponent(o) + "/settings/apps/new?state=" + s
      : "https://github.com/settings/apps/new?state=" + s;
    const redirectUrl = new URL("./", location.href).href;
    const perms =
      p === "1"
        ? { actions: "read", administration: "write", metadata: "read" }
        : { administration: "write", metadata: "read" };
    const manifest = {
      name: n,
      url: "https://example.com",
      hook_attributes: { url: "https://example.com/webhook", active: false },
      redirect_url: redirectUrl,
      public: false,
      default_permissions: perms,
    };

    clear();
    root.appendChild(el("p", "Redirecting to GitHub to create private App " + n + "…"));

    const form = el("form");
    form.method = "post";
    form.action = action;

    const field = el("input");
    field.type = "hidden";
    field.name = "manifest";
    field.value = JSON.stringify(manifest);

    const submit = el("button", "Create GitHub App");
    submit.type = "submit";

    form.appendChild(field);
    form.appendChild(submit);
    root.appendChild(form);
    form.submit();
    return;
  }

  showMessage("Workforce GitHub App setup", "Open the full setup link printed in your terminal.");
})();
