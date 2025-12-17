// -------------------------------------------------------------
// REJECTION KEYWORDS
// -------------------------------------------------------------

const TRASH_KEYWORDS = [
  "after careful consideration",
  "after further consideration",
  "we regret to inform you",
  "unfortunately,",
  "unfortunately ",
  "not to move forward",
  "not move forward",
  "not to proceed",
  "pursue other candidates"
];

// GIFs (used ONLY outside Gmail, because Gmail blocks iframes)
const GIFS = [
  { postid: "11561460", alt: "Khabib" },
  { postid: "22806651", alt: "Gattuso" },
  { postid: "6142726653922245520", alt: "I Love You Binh" },
  { postid: "14318384540422820315", alt: "Brother Ew" },
  { postid: "12731225944704155190", alt: "Islam" }
];

const BANNER_TEXT = "We don’t read rejections today 😎";

function pickGif() {
  return GIFS[Math.floor(Math.random() * GIFS.length)];
}

const IS_GMAIL =
  typeof location !== "undefined" &&
  location.hostname.includes("mail.google.com");

function makeCardHTML(text, gif) {
  // Gmail: NO iframe (Gmail blocks it), just a funny text card
  if (IS_GMAIL) {
    return `
      <div class="trash-card">
        <div class="trash-banner">
          <span class="trash-emoji">🚫</span>
          <span class="trash-text">${text}</span>
        </div>
        <div class="trash-subtitle">
          Gmail won't let us play the GIFs here, but we still don't read rejections.
          Click anywhere to see the email anyway.
        </div>
      </div>
    `;
  }

  // Outlook / others: full card with Tenor iframe
  const src = `https://tenor.com/embed/${gif.postid}`;
  return `
    <div class="trash-card">
      <div class="trash-banner">
        <span class="trash-emoji">🚫</span>
        <span class="trash-text">${text}</span>
      </div>
      <div class="trash-subtitle">Click anywhere to read the email anyway.</div>
      <div class="trash-gif-wrapper">
        <iframe class="trash-gif-embed" src="${src}" frameborder="0" loading="lazy"></iframe>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// GET EMAIL BODY ROOTS (Gmail / Outlook only)
// -------------------------------------------------------------

function getMessageBodies() {
  const host = location.hostname;

  // Gmail
  if (host.includes("mail.google.com")) {
    return Array.from(document.querySelectorAll("div.a3s"));
  }

  // Outlook web
  if (host.includes("outlook.office.com") || host.includes("outlook.live.com")) {
    return Array.from(
      document.querySelectorAll('div[aria-label="Message body"], div[role="document"]')
    );
  }

  return [];
}

// -------------------------------------------------------------
// DETECTION & REPLACEMENT
// -------------------------------------------------------------

function containsRejection(text) {
  if (!text) return false;
  if (text.trim().length < 80) return false; // ignore small bits
  const lower = text.toLowerCase();
  return TRASH_KEYWORDS.some(k => lower.includes(k));
}

function replaceElement(el) {
  if (!el || el.dataset.trashProcessed === "1") return;

  const text = el.innerText || el.textContent;
  if (!containsRejection(text)) return;

  // Only replace the smallest block containing the rejection
  for (const child of el.children) {
    if (containsRejection(child.innerText || child.textContent)) return;
  }

  const originalHtml = el.innerHTML;
  if (!originalHtml) return;

  el.dataset.trashProcessed = "1";
  el.dataset.originalHtml = originalHtml;
  el.dataset.showingOriginal = "0";

  const gif = pickGif();
  el.dataset.gifPostid = gif.postid;

  el.innerHTML = makeCardHTML(BANNER_TEXT, gif);
  el.classList.add("trash-filtered");

  el.onclick = () => {
    const showing = el.dataset.showingOriginal === "1";
    if (showing) {
      const g =
        GIFS.find(x => x.postid === el.dataset.gifPostid) || pickGif();
      el.innerHTML = makeCardHTML(BANNER_TEXT, g);
      el.dataset.showingOriginal = "0";
    } else {
      el.innerHTML = el.dataset.originalHtml;
      el.dataset.showingOriginal = "1";
    }
  };
}

function scanBodies() {
  const bodies = getMessageBodies();
  if (!bodies.length) return;
  const selectors = "p, div, span, li, td, blockquote";
  bodies.forEach(body => {
    const nodes = body.querySelectorAll(selectors);
    nodes.forEach(replaceElement);
  });
}

// -------------------------------------------------------------
// MUTATION OBSERVER
// -------------------------------------------------------------

let observerInitialized = false;

function initObserver() {
  if (observerInitialized || !document.body) return;
  observerInitialized = true;

  const obs = new MutationObserver(() => {
    scanBodies();
  });

  obs.observe(document.body, { childList: true, subtree: true });
}

// -------------------------------------------------------------
// INITIALIZE
// -------------------------------------------------------------

setTimeout(scanBodies, 500);
initObserver();

document.addEventListener("DOMContentLoaded", () => {
  scanBodies();
  initObserver();
});
