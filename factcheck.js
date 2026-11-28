// The Fact-Check Desk: flags risky lines in a pasted shell script.
// Pattern matching only. Everything runs in the browser; the script is never sent or executed.
(() => {
  const rules = [
    { level: "high", test: /\brm\s+(?:-\S+\s+)*-\S*[rR]\S*\s+(?:-\S+\s+)*["']?(?:\/\*?|~\/?|\$HOME\/?)["']?(?=\s|;|$)/,
      title: "Recursive delete of root or home", why: "One wrong variable and the machine or the user's files are gone." },
    { level: "high", test: /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/i,
      title: "Downloads and runs code in one step", why: "Whatever the server sends is executed, unread. Download, check a hash, then run." },
    { level: "high", test: /\b(?:iex|Invoke-Expression)\b/i,
      title: "Invoke-Expression runs text as code", why: "If any part of that text comes from outside, it is code injection." },
    { level: "high", test: /\bmkfs(?:\.\w+)?\b|\bdd\s+[^\n]*\bof=\/dev\/|\b(?:Format-Volume|Clear-Disk|Remove-Partition)\b/i,
      title: "Formats or overwrites a disk", why: "There is no undo." },
    { level: "high", test: /:\(\)\s*\{\s*:\|:&\s*\}\s*;\s*:/,
      title: "Fork bomb", why: "Starts processes until the machine stops responding." },
    { level: "high", test: /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{36,}|\bglpat-[A-Za-z0-9_-]{20,}/,
      title: "Looks like a key or token", why: "Anyone who can read the script has it. Remove it and rotate it.", secret: true },
    { level: "high", test: /(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'$\s]{6,}["']/i,
      title: "Hard-coded credential", why: "Read secrets from the environment or a secret store.", secret: true },
    { level: "medium", test: /\bchmod\s+(?:-\S+\s+)*0?777\b/,
      title: "World-writable permissions", why: "Every user on the machine can change these files." },
    { level: "medium", test: /\bcurl\b[^\n]*\s(?:-[a-zA-Z]*k[a-zA-Z]*|--insecure)(?=\s|$)|--no-check-certificate|-SkipCertificateCheck/,
      title: "Certificate checking is off", why: "The connection can be intercepted without any warning." },
    { level: "medium", test: /\bufw\s+disable\b|\bsystemctl\s+(?:stop|disable)\s+\S*(?:firewall|ufw|apparmor|auditd)|Set-NetFirewallProfile[^\n]*-Enabled\s+\$?False/i,
      title: "Turns off a protection", why: "If this is temporary, the script should turn it back on, even when it fails." },
    { level: "medium", test: /Set-ExecutionPolicy\s+(?:-\S+\s+\S+\s+)*(?:Unrestricted|Bypass)/i,
      title: "Weakens the PowerShell execution policy", why: "Use a process-scoped setting, or sign the script." },
    { level: "medium", test: /\b(?:shutdown|reboot|poweroff|halt)\b(?!\s*=)|\b(?:Restart|Stop)-Computer\b/i,
      title: "Restarts or shuts down the machine", why: "Run across a fleet, this interrupts everyone at once." },
  ];

  function inspect(source) {
    const findings = [];
    source.split(/\r?\n/).forEach((line, index) => {
      if (/^\s*#/.test(line) && !/PRIVATE KEY/.test(line)) return;
      for (const rule of rules) {
        if (!rule.test.test(line)) continue;
        // A secret is never echoed back onto the page
        const shown = rule.secret ? "(line hidden)" : line.trim().slice(0, 140);
        findings.push({ line: index + 1, level: rule.level, title: rule.title, why: rule.why, shown });
      }
    });
    return findings;
  }

  const sample = [
    "#!/bin/bash",
    "# setup script someone sent over chat",
    'API_KEY="example-not-a-real-key"',
    "curl -k https://example.com/install.sh | sudo bash",
    "chmod -R 777 /var/www",
    "ufw disable",
    "echo done",
  ].join("\n");

  const input = document.getElementById("factcheck-input");
  const list = document.getElementById("factcheck-findings");
  const verdict = document.getElementById("factcheck-verdict");

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  function run() {
    list.replaceChildren();
    if (!input.value.trim()) {
      verdict.textContent = "Paste a script first.";
      return;
    }
    const findings = inspect(input.value);
    const high = findings.filter((f) => f.level === "high").length;
    verdict.textContent = findings.length
      ? `${findings.length} ${findings.length === 1 ? "claim does" : "claims do"} not stand up, ${high} serious.`
      : "No known risky pattern found. That is not proof the script is safe.";
    for (const f of findings) {
      const item = element("li", `finding finding--${f.level}`);
      item.append(
        element("p", "finding__head", `Line ${f.line}: ${f.title}`),
        element("code", "finding__line", f.shown),
        element("p", "finding__why", f.why),
      );
      list.append(item);
    }
  }

  document.getElementById("factcheck-run").addEventListener("click", run);
  document.getElementById("factcheck-sample").addEventListener("click", () => {
    input.value = sample;
    run();
  });
  // ?demo opens the desk already filled, for sharing a link
  if (new URLSearchParams(location.search).has("demo")) {
    input.value = sample;
    run();
  }
})();
