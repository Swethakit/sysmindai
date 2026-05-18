let tabLastActive = {};

console.log("🚀 SysMind Extension Loaded");

// ---------------- SEND TABS ----------------
async function sendTabs() {

    const tabs = await chrome.tabs.query({});
    const now = Date.now();

    const tabData = tabs.map(tab => {

        if (!tabLastActive[tab.id]) {
            tabLastActive[tab.id] = now;
        }

        return {
            id: tab.id,
            title: tab.title,
            url: tab.url,
            active: tab.active,
            inactive_seconds: Math.floor((now - tabLastActive[tab.id]) / 1000)
        };
    });

    await fetch("http://127.0.0.1:8000/tabs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tabData)
    });
}


// ---------------- CHECK COMMANDS ----------------
async function checkCommands() {

    try {

        const res = await fetch("http://127.0.0.1:8000/tab-command");
        const cmd = await res.json();

        console.log("📩 Command received:", cmd);

        if (!cmd || !cmd.action) return;

        if (cmd.action === "close_tabs") {

            const tabIds = cmd.tab_ids || [];

            for (const id of tabIds) {

                try {
                    await chrome.tabs.remove(id);
                    console.log("❌ Closed tab:", id);
                } catch (err) {
                    console.log("Tab close error:", err);
                }
            }

            // clear command
            await fetch("http://127.0.0.1:8000/clear-command", {
                method: "POST"
            });

            console.log("🧹 Command cleared");
        }

    } catch (err) {
        console.log("❌ Command error:", err);
    }
}


// ---------------- START SCHEDULER ----------------
setInterval(sendTabs, 5000);
setInterval(checkCommands, 2000);


// ---------------- TRACK TAB ACTIVITY ----------------
chrome.tabs.onActivated.addListener((info) => {
    tabLastActive[info.tabId] = Date.now();
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === "complete") {
        tabLastActive[tabId] = Date.now();
    }
});