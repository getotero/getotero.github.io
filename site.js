/* Filters, local time, and GA4 event names. No inline script: CSP script-src is 'self'. */
(function () {
  "use strict";

  var TYPE_LABEL = {
    tool_added: "Tool added",
    tool_removed: "Tool removed",
    schema_change: "Schema change",
    description_change: "Description change",
    downtime: "Downtime",
    recovered: "Recovered",
    auth_now_required: "Sign-in now required"
  };
  var SEV_LABEL = {
    breaking: "Breaking",
    non_breaking: "Non-breaking",
    notice: "Notice",
    info: "Info"
  };

  function track(name) {
    var w = window;
    w.dataLayer = w.dataLayer || [];
    if (typeof w.gtag === "function") w.gtag("event", name);
    else w.dataLayer.push({ event: name });
  }

  var path = location.pathname || "/";
  if (path.length > 1 && path.charAt(path.length - 1) === "/") path = path.slice(0, -1);

  if (path === "/feed" || path.indexOf("/feed/") === 0) track("feed_view");
  else if (/^\/servers\/[^/]+$/.test(path)) track("server_view");
  else if (/^\/events\/[^/]+$/.test(path)) track("event_view");

  document.addEventListener("click", function (ev) {
    var node = ev.target;
    if (!node || !node.closest) return;
    var el = node.closest("[data-ga]");
    if (!el) return;
    var name = el.getAttribute("data-ga");
    if (name) track(name);
  });

  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short"
    });
  } catch (e) {
    fmt = null;
  }
  if (fmt) {
    var times = document.querySelectorAll("time[datetime]");
    for (var i = 0; i < times.length; i++) {
      if (times[i].hasAttribute("data-exact-utc")) continue;
      var raw = times[i].getAttribute("datetime");
      if (!raw) continue;
      var d = new Date(raw);
      if (isNaN(d.getTime())) continue;
      times[i].textContent = fmt.format(d);
    }
  }

  var navLinks = document.querySelectorAll('nav[aria-label="Primary"] a');
  for (var n = 0; n < navLinks.length; n++) {
    var href = navLinks[n].getAttribute("href") || "";
    var current = false;
    if (href === "/feed/security/") current = path === "/feed/security" || path.indexOf("/feed/security/") === 0;
    else if (href === "/feed/") current = path === "/feed" || (path.indexOf("/feed/") === 0 && path.indexOf("/feed/security") !== 0);
    else if (href === "/servers/") current = path === "/servers" || path.indexOf("/servers/") === 0;
    else if (href === "/methodology/") current = path === "/methodology";
    else if (href === "/") current = path === "";
    if (current) navLinks[n].setAttribute("aria-current", "page");
  }

  var root = document.querySelector("[data-filters]");
  if (!root) return;
  var items = document.querySelectorAll(".events .event");
  var typeSel = root.querySelector("[data-filter='type']");
  var sevSel = root.querySelector("[data-filter='severity']");
  if (!typeSel || !sevSel) return;

  function fill(sel, attr, labels) {
    var seen = Object.create(null);
    var values = [];
    for (var i = 0; i < items.length; i++) {
      var v = items[i].getAttribute(attr) || "";
      if (!v || seen[v]) continue;
      seen[v] = true;
      values.push(v);
    }
    values.sort();
    for (var j = 0; j < values.length; j++) {
      var opt = document.createElement("option");
      opt.value = values[j];
      opt.textContent = labels[values[j]] || values[j];
      sel.appendChild(opt);
    }
  }
  fill(typeSel, "data-type", TYPE_LABEL);
  fill(sevSel, "data-severity", SEV_LABEL);

  var status = root.querySelector("[data-filter-status]");
  function apply() {
    var type = typeSel.value;
    var sev = sevSel.value;
    var shown = 0;
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var ok = (type === "" || el.getAttribute("data-type") === type) && (sev === "" || el.getAttribute("data-severity") === sev);
      el.hidden = !ok;
      if (ok) shown += 1;
    }
    if (status) status.textContent = "Showing " + shown + " of " + items.length + " on this page.";
  }
  typeSel.addEventListener("change", apply);
  sevSel.addEventListener("change", apply);
})();
