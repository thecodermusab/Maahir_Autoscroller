let state = "off";
let scrollStep = 50;
let intervalId;
let tabId;
const overlayId = "maahir-scroll-overlay";

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({
    text: "OFF",
  });
});

function getNextState(current) {
  if (current === "off") {
    return "fast";
  }
  if (current === "fast") {
    return "off";
  }
}

function runInTab(func, args = []) {
  if (!tabId) {
    return Promise.resolve();
  }

  return chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: func,
    args: args,
  });
}

function startScrolling() {
  runInTab(doScroll, [scrollStep]).catch((e) => console.error(e));
}

function stopScrolling() {
  if (intervalId) {
    clearInterval(intervalId);
  }

  runInTab(removeOverlay, [overlayId]).catch((e) => console.error(e));
}

function doScroll(scrollStep) {
  if (
    document.documentElement.scrollTop <
    document.documentElement.scrollHeight + scrollStep
  ) {
    document.documentElement.scrollTop += +scrollStep;
  }
}

function showOverlay(label, overlayId) {
  let overlay = document.getElementById(overlayId);

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = overlayId;
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;display:flex;" +
      "align-items:center;justify-content:center;pointer-events:none;" +
      "font:700 120px/1.1 Arial, sans-serif;letter-spacing:4px;" +
      "color:rgba(255,255,255,0.3);text-shadow:0 2px 12px rgba(0,0,0,0.5);" +
      "transform:rotate(-18deg);";
    (document.body || document.documentElement).appendChild(overlay);
  }

  overlay.textContent = label;
}

function removeOverlay(overlayId) {
  const overlay = document.getElementById(overlayId);

  if (overlay) {
    overlay.remove();
  }
}

chrome.action.onClicked.addListener(async (tab) => {
  const nextState = getNextState(state);
  state = nextState;

  // Set the action badge to the next state
  await chrome.action.setBadgeText({
    tabId: tab.id,
    text: state,
  });

  tabId = tab.id;
  stopScrolling();

  if (state !== "off") {
    const settings = await Promise.all([
      chrome.storage.sync.get(["step"]),
      chrome.storage.sync.get([state]),
    ]);

    /*
    settings = [
      { "step": "10" },
      { "fast": "200" }
    ];
    */

    scrollStep = settings[0]["step"] || 50;
    let interval = settings[1][state] || 10;

    if (!interval || interval < 10) {
      interval = 10;
    }

    runInTab(showOverlay, ["Maahir", overlayId]).catch((e) => console.error(e));
    intervalId = setInterval(startScrolling, interval);
  }
});
