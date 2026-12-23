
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

        content.split(/\r?\n/).forEach(line => {
            const separator = line.indexOf("=");

            if (separator === -1) return;

            const key = line.slice(0, separator).trim();
            const value = line.slice(separator + 1).trim();

            data[key] = value;
        });

        const isLive = data.STATUS === "LIVE";

        document.getElementById("offline").hidden = isLive;
        document.getElementById("live-content").hidden = !isLive;

        if (!isLive) return;

        const mainAccount = data.USERNAME || "Not specified";
        const altAccount = data.ALT_USERNAME || "Not specified";

        const playingOn = data.PLAYING_ON === "ALT" ? "ALT" : "MAIN";

        const currentAccount =
            playingOn === "MAIN" ? mainAccount : altAccount;

        const otherAccount =
            playingOn === "MAIN" ? altAccount : mainAccount;

        document.getElementById("current-playing").textContent =
            currentAccount;

        document.getElementById("other-account").textContent =
            otherAccount;

        document.getElementById("how-to-join").textContent =
            data.HOW_TO_JOIN || "Joining information coming soon.";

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

updateStream();

setInterval(updateStream, 10000);
