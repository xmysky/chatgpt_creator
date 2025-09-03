function generateRandomEmail() {
    var random = Math.floor(Math.random() * 1000000);
    return "user" + random + "@example.com";
}

document.getElementById("createAccount").addEventListener("click", async function() {
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const email = generateRandomEmail();
    const password = "Chatgpt@2025";

    await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (emailArg, passwordArg) => {
            // Helper to set input value React-style
            function setInputValue(el, val) {
                var nativeSetter = Object.getOwnPropertyDescriptor(
                    window.HTMLInputElement.prototype,
                    "value"
                ).set;
                nativeSetter.call(el, val);
                el.dispatchEvent(new Event("input", { bubbles: true }));
                el.dispatchEvent(new Event("change", { bubbles: true }));
            }

            // STEP 1: Fill email
            var emailInput = document.querySelector('input[id$="-email"], input[type="email"]');
            if (emailInput) {
                setInputValue(emailInput, emailArg);
            }

            // STEP 2: Click Continue
            var btn = document.querySelector('button[type="submit"][value="email"], button[data-dd-action-name="Continue"]');
            if (btn) {
                btn.click();
            }

            // STEP 3: Wait until password field appears
            var tries = 0;
            var checkPwd = setInterval(function() {
                var pwdInput = document.querySelector('input[name="new-password"], input[id$="-new-password"], input[type="password"]');
                if (pwdInput) {
                    setInputValue(pwdInput, passwordArg);
                    clearInterval(checkPwd);

                    // (Optional) auto-click next submit button
                    var nextBtn = document.querySelector('button[type="submit"], button[data-dd-action-name="Continue"]');
                    if (nextBtn) {
                        nextBtn.click();
                    }
                }

                tries++;
                if (tries > 20) { // stop after ~10s
                    clearInterval(checkPwd);
                }
            }, 500);
        },
        args: [email, password]
    });

    document.getElementById("status").textContent =
        "⏳ Running automation: email, continue, password...";
});