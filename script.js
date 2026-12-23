
async function updateStream() {
    try {
        const response = await fetch(
            "stream.txt?t=" + Date.now(),
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Could not load stream.txt");
        }

        const content = await response.text();
        const data = {};

        // Read the settings from stream.txt
        content.split(/\r?\n/).forEach(line => {
            const separator = line.indexOf("=");

            if (separator === -1) return;

            const key = line.slice(0, separator).trim();
            const value = line.slice(separator + 1).trim();

            data[key] = value;
        });

        // Check stream status
        const isLive = data.STATUS === "LIVE";

        document.getElementById("offline").hidden = isLive;
        document.getElementById("live-content").hidden = !isLive;

        if (!isLive) return;

        // Account information
        const mainAccount = data.USERNAME || "Not specified";
        const altAccount = data.ALT_USERNAME || "Not specified";

        const playingOn = data.PLAYING_ON === "ALT" ? "ALT" : "MAIN";

        const currentAccount =
            playingOn === "MAIN" ? mainAccount : altAccount;

        // Display currently selected account
        document.getElementById("current-playing").textContent =
            currentAccount;

        // Always show both accounts with their correct labels
        document.getElementById("main-account").textContent =
            mainAccount;

        document.getElementById("alt-account").textContent =
            altAccount;

        // How to join
        document.getElementById("how-to-join").textContent =
            data.HOW_TO_JOIN || "Joining information coming soon.";

        // Next games
        const gamesList = document.getElementById("next-games");

        gamesList.replaceChildren();

        (data.NEXT_GAMES || "")
            .split(",")
            .map(game => game.trim())
            .filter(Boolean)
            .forEach(game => {
                const item = document.createElement("li");
                item.textContent = game;
                gamesList.appendChild(item);
            });

    } catch (error) {
        console.error("Vertex Live:", error);

        document.getElementById("live-content").hidden = true;
        document.getElementById("offline").hidden = false;

        document.querySelector("#offline h2").textContent =
            "Unable to load stream information";

        document.querySelector("#offline p").textContent =
            "Please try again in a moment.";
    }
}

// Load stream information immediately
updateStream();

// Refresh every 10 seconds
setInterval(updateStream, 10000);
