const defaults = {
  step: 50,
  fast: 10,
};

// Saves options to chrome.storage
const saveOptions = () => {
  const step = document.getElementById("step").value || defaults.step;
  const fast = document.getElementById("fast").value || defaults.fast;

  chrome.storage.sync.set(
    {
      step: step,
      fast: fast,
    },
    () => {
      // Update status to let user know options were saved.
      const status = document.getElementById("status");
      status.textContent = "Options saved.";
      setTimeout(() => {
        status.textContent = "";
      }, 750);
    }
  );
};

// Restores the input state using the preferences stored in chrome.storage.
const restoreOptions = () => {
  chrome.storage.sync.get(defaults, (items) => {
    document.getElementById("step").value = items.step || defaults.step;
    document.getElementById("fast").value = items.fast || defaults.fast;
  });
};

document.addEventListener("DOMContentLoaded", restoreOptions);
document.getElementById("save").addEventListener("click", saveOptions);
