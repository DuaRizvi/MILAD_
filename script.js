
document.addEventListener("DOMContentLoaded", () => {

    // SCREEN ELEMENTS
    const welcomeScreen = document.getElementById("welcomeScreen");
    const invitationScreen = document.getElementById("invitationScreen");
    const coverCard = document.getElementById("coverCard");
    const openEnvelope = document.getElementById("openEnvelope");

    // MUSIC ELEMENTS
    const backgroundAudio = document.getElementById("backgroundAudio");
    const soundToggle = document.getElementById("soundToggle");
    const soundLabel = document.getElementById("soundLabel");
    const soundIcon = document.getElementById("soundIcon");

    // SHARE ELEMENT
    const shareButton = document.getElementById("shareButton");

    let isTransitioning = false;
    let fadeFrame = null;

    // INITIAL MUSIC SETTINGS
    if (backgroundAudio) {
        backgroundAudio.loop = true;
        backgroundAudio.volume = 0;
    }

    // MUSIC FADE EFFECT
    function fadeVolume(targetVolume, durationMs = 900) {
        if (!backgroundAudio) return;

        cancelAnimationFrame(fadeFrame);

        const startVolume = backgroundAudio.volume;
        const startTime = performance.now();

        function step(now) {
            const progress = Math.min(
                (now - startTime) / durationMs,
                1
            );

            backgroundAudio.volume =
                startVolume + (targetVolume - startVolume) * progress;

            if (progress < 1) {
                fadeFrame = requestAnimationFrame(step);
            }
        }

        fadeFrame = requestAnimationFrame(step);
    }

    // START BACKGROUND MUSIC
    async function startMusic() {
        if (!backgroundAudio) return;

        try {
            await backgroundAudio.play();

            fadeVolume(0.4, 1000);

            if (soundIcon) soundIcon.textContent = "♫";
            if (soundLabel) soundLabel.textContent = "Mute Music";

        } catch (error) {
            console.warn("Music could not be played:", error);
        }
    }

    // OPEN COVER
    function handleOpenCover() {
        if (isTransitioning || !welcomeScreen || !invitationScreen) {
            return;
        }

        isTransitioning = true;

        if (coverCard) {
            coverCard.classList.add("opening");
        }

        if (backgroundAudio && backgroundAudio.paused) {
            startMusic();
        }

        setTimeout(() => {
            welcomeScreen.style.opacity = "0";
            welcomeScreen.style.transform = "scale(1.02)";
        }, 100);

        setTimeout(() => {
            welcomeScreen.classList.add("hidden");
            invitationScreen.classList.remove("hidden");

            window.scrollTo({
                top: 0,
                behavior: "instant"
            });
        }, 850);
    }

    if (openEnvelope) {
        openEnvelope.addEventListener("click", handleOpenCover);
    }

    // MUSIC TOGGLE
    if (soundToggle && backgroundAudio) {
        soundToggle.addEventListener("click", async () => {

            if (backgroundAudio.paused) {
                try {
                    await backgroundAudio.play();

                    fadeVolume(0.4, 700);

                    if (soundIcon) soundIcon.textContent = "♫";
                    if (soundLabel) soundLabel.textContent = "Mute Music";

                } catch (error) {
                    console.error("Audio error:", error);
                }

            } else {
                fadeVolume(0, 350);

                setTimeout(() => {
                    if (backgroundAudio.volume <= 0.05) {
                        backgroundAudio.pause();
                    }
                }, 360);

                if (soundIcon) soundIcon.textContent = "♪";
                if (soundLabel) soundLabel.textContent = "Play Music";
            }
        });
    }

    // SHARE INVITATION
    if (shareButton) {
        shareButton.addEventListener("click", async () => {

            const invitationText =
                "You are warmly invited to join us for a beautiful Milad gathering. We look forward to your presence and duas.";

            const invitationUrl = window.location.href;

            const shareData = {
                title: "Milad Invitation",
                text: invitationText,
                url: invitationUrl
            };

            try {
                if (navigator.share) {
                    await navigator.share(shareData);

                } else if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(
                        `${invitationText}\n${invitationUrl}`
                    );

                    const originalText = shareButton.textContent;
                    shareButton.textContent = "Link Copied";

                    setTimeout(() => {
                        shareButton.textContent = originalText;
                    }, 2000);

                } else {
                    const whatsappUrl =
                        "https://wa.me/?text=" +
                        encodeURIComponent(
                            `${invitationText}\n${invitationUrl}`
                        );

                    window.open(
                        whatsappUrl,
                        "_blank",
                        "noopener,noreferrer"
                    );
                }

            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Sharing failed:", error);
                }
            }
        });
    }

    // MILAD COUNTDOWN
    const eventDate = new Date(
        "2027-01-15T20:00:00+05:00"
    ).getTime();

    function updateCountdown() {
        const daysElement = document.getElementById("days");
        const hoursElement = document.getElementById("hours");
        const minutesElement = document.getElementById("minutes");
        const secondsElement = document.getElementById("seconds");

        if (!daysElement || !hoursElement || !minutesElement || !secondsElement) {
            return;
        }

        const difference = eventDate - Date.now();

        if (difference <= 0) {
            daysElement.textContent = "00";
            hoursElement.textContent = "00";
            minutesElement.textContent = "00";
            secondsElement.textContent = "00";
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / (1000 * 60)) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        daysElement.textContent = String(days).padStart(2, "0");
        hoursElement.textContent = String(hours).padStart(2, "0");
        minutesElement.textContent = String(minutes).padStart(2, "0");
        secondsElement.textContent = String(seconds).padStart(2, "0");
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // SCROLL SECTION ANIMATIONS
    const eventSections = document.querySelectorAll(".event-section");

    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                }
            });
        },
        {
            threshold: 0.15
        }
    );

    eventSections.forEach((section) => {
        sectionObserver.observe(section);
    });

// LIVE KARACHI CLOCK

function updateLiveClock() {

    const clockElement = document.getElementById("liveClock");
    const dateElement = document.getElementById("clockDate");

    if (!clockElement || !dateElement) return;

    const now = new Date();

    const time = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Karachi",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    }).format(now);

    const date = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Karachi",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(now);

    clockElement.textContent = time;
    dateElement.textContent = date + " | Karachi, Pakistan";
}

updateLiveClock();
setInterval(updateLiveClock, 1000);


});
