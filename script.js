// Word counter has been removed from the page.

// Menu bar: toggle dropdowns on click
const menuTriggers = document.querySelectorAll(".menu-trigger");

function closeAllMenus() {
  menuTriggers.forEach((t) => t.setAttribute("aria-expanded", "false"));
}

menuTriggers.forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = trigger.getAttribute("aria-expanded") === "true";
    closeAllMenus();
    trigger.setAttribute("aria-expanded", isOpen ? "false" : "true");
  });
});

// Close menus when clicking anywhere else or pressing Escape
document.addEventListener("click", closeAllMenus);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAllMenus();
});

// About Us modal: open/close behaviour
const aboutLink = document.getElementById("about-link");
const aboutOverlay = document.getElementById("about-overlay");
const aboutClose = document.getElementById("about-close");

aboutLink.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  closeAllMenus();
  aboutOverlay.hidden = false;
});

aboutClose.addEventListener("click", () => {
  aboutOverlay.hidden = true;
});

aboutOverlay.addEventListener("click", (event) => {
  if (event.target === aboutOverlay) aboutOverlay.hidden = true;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") aboutOverlay.hidden = true;
});

// Contact modal: open/close behaviour
const contactLink = document.getElementById("contact-link");
const contactOverlay = document.getElementById("contact-overlay");
const contactClose = document.getElementById("contact-close");

contactLink.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  closeAllMenus();
  contactOverlay.hidden = false;
});

contactClose.addEventListener("click", () => {
  contactOverlay.hidden = true;
});

contactOverlay.addEventListener("click", (event) => {
  if (event.target === contactOverlay) contactOverlay.hidden = true;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") contactOverlay.hidden = true;
});

// Login modal: open/close behaviour
const loginLink = document.getElementById("login-link");
const loginOverlay = document.getElementById("login-overlay");
const loginClose = document.getElementById("login-close");
const loginForm = document.getElementById("login-form");

function openLogin(event) {
  event.preventDefault();
  event.stopPropagation();
  loginOverlay.hidden = false;
  document.getElementById("login-email").focus();
}

function closeLogin() {
  loginOverlay.hidden = true;
}

loginLink.addEventListener("click", openLogin);
loginClose.addEventListener("click", closeLogin);

// Close when clicking the dark backdrop (but not the modal itself)
loginOverlay.addEventListener("click", (event) => {
  if (event.target === loginOverlay) closeLogin();
});

// Close on Escape too
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLogin();
});

// Placeholder submit handler (no backend wired up yet)
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  alert("Login submitted (demo only — no authentication backend connected yet).");
});

// --- Google Sign-In (front-end only, via Google Identity Services) ---
// PASTE YOUR OAuth 2.0 Client ID from Google Cloud Console below:
const GOOGLE_CLIENT_ID = "PASTE_YOUR_GOOGLE_CLIENT_ID_HERE";

const googleBtn = document.getElementById("google-signin");
const loginProfile = document.getElementById("login-profile");
const profileAvatar = document.getElementById("profile-avatar");
const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profileSignout = document.getElementById("profile-signout");

let googleTokenClient = null;
let googleAccessToken = null;

// Lazily create the OAuth token client the first time it's needed
function getGoogleTokenClient() {
  if (googleTokenClient) return googleTokenClient;

  if (!window.google || !google.accounts || !google.accounts.oauth2) {
    alert("Google sign-in library hasn't loaded yet. Check your internet connection and try again.");
    return null;
  }

  if (GOOGLE_CLIENT_ID.startsWith("PASTE_")) {
    alert("Google sign-in isn't configured yet: add your OAuth Client ID to GOOGLE_CLIENT_ID in script.js.");
    return null;
  }

  googleTokenClient = google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: "openid email profile",
    callback: (response) => {
      if (response.error) {
        alert("Google sign-in was cancelled or failed: " + response.error);
        return;
      }
      googleAccessToken = response.access_token;
      fetchGoogleProfile(response.access_token);
    },
  });

  return googleTokenClient;
}

// Exchange the access token for the user's basic profile
function fetchGoogleProfile(accessToken) {
  fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: "Bearer " + accessToken },
  })
    .then((res) => {
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    })
    .then((profile) => showProfile(profile))
    .catch((err) => alert("Could not load your Google profile: " + err.message));
}

// Swap the login form/social buttons for the signed-in profile view
function showProfile(profile) {
  profileAvatar.src = profile.picture || "";
  profileName.textContent = profile.name || "";
  profileEmail.textContent = profile.email || "";

  loginForm.hidden = true;
  document.querySelector(".login-divider").hidden = true;
  document.querySelector(".login-social").hidden = true;
  loginProfile.hidden = false;
}

// Reset back to the logged-out view
function signOut() {
  if (googleAccessToken && window.google && google.accounts.oauth2) {
    google.accounts.oauth2.revoke(googleAccessToken, () => {});
  }
  googleAccessToken = null;

  loginProfile.hidden = true;
  loginForm.hidden = false;
  document.querySelector(".login-divider").hidden = false;
  document.querySelector(".login-social").hidden = false;
}

googleBtn.addEventListener("click", () => {
  const client = getGoogleTokenClient();
  if (client) client.requestAccessToken();
});

profileSignout.addEventListener("click", signOut);
