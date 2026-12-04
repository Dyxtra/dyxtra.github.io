// =========================================
// SOUND SETTINGS
// =========================================

let customSounds = {
    xbox: null,
    ps: null,
    steam: null
};

// default sound files
const platformSoundFiles = {
    xbox: "s/XboxAchievement.mp3",
    ps: "s/PSTrophy.mp3",
    ps5: "s/PS5Trophy.mp3",
    ps5platinum: "s/PS5Platinum.mp3",
    steam: "s/SteamAchievement.mp3",
    mythic: "s/XboxMythic.mp3"
};

const platformAudio = Object.fromEntries(
    Object.entries(platformSoundFiles).map(([platform, file]) => {
        const audio = new Audio(file);
        audio.preload = "auto";
        return [platform, audio];
    })
);

// =========================================
// PLAY ACHIEVEMENT SOUND
// =========================================
function playAchievementSound(platform, tier)
{
    let soundKey;

    if(platform.startsWith("xbox")  || platform == "gfwl") {
         if(tier == "mythic")
            soundKey = "mythic";
        else 
            soundKey = "xbox";
    } else if (platform.startsWith("ps") && tier == "platinum") {
        soundKey = "ps5platinum";               
    } else if (platform.startsWith("ps5")) {
        soundKey = "ps5";            
    } else if (platform.startsWith("ps")) {
        soundKey = "ps";
    } else if (platform == "steam") {
        soundKey = "steam";
    } else {
        // PLAY GENERIC GENERATED SOUND
        playGeneratedAchievementSound(platform, tier);
        return;
    }

    // PLAY MP3
    const audio = platformAudio[soundKey];
    if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.play().catch(error => {
            console.warn(
                "Platform achievement sound could not be played. Check that " +
                platformSoundFiles[soundKey] + " is next to the HTML file.",
                error
            );
        });
    }

}

// =========================================
// CUSTOM ACHIEVEMENT NOTIFICATION SOUNDS
// =========================================

let audioContext = null;

function playGeneratedAchievementSound(platform, tier) {

    try {

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const ctx = audioContext;
        const now = ctx.currentTime;

        let notes;
        
        // unused
        // notes = [440, 554, 659];
        if(tier != null)
            notes = [523, 659, 784];
        else
            notes = [392, 494, 587];

        notes.forEach((frequency, index) => {

            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();

            oscillator.type = "sine";

            oscillator.frequency.setValueAtTime(
                frequency,
                now + index * 0.12
            );

            gain.gain.setValueAtTime(
                0,
                now + index * 0.12
            );

            gain.gain.linearRampToValueAtTime(
                0.13,
                now + index * 0.12 + 0.025
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                now + index * 0.12 + 0.35
            );

            oscillator.connect(gain);
            gain.connect(ctx.destination);

            oscillator.start(now + index * 0.12);
            oscillator.stop(now + index * 0.12 + 0.4);

        });

    } catch (error) {

        console.warn("Achievement sound unavailable:", error);

    }

}

// =========================================
// SHOW ACHIEVEMENT NOTIFICATION
// =========================================
let notificationTimer = null;

function showAchievementNotification(game, achievement) {

    const platform = achievement.style;

    const isXbox = platform.startsWith("xbox") || platform == "gfwl";
    const isPS = platform.startsWith("ps");
    const isSteam = platform === "steam";
    const isStadia = platform === "stadia";
    const isRA = platform === "ra";

    const container = document.getElementById("toastNotification");

    // set location based on platform
    if(isPS) {
        Object.assign(container.style, {
            "justify-content": "right",
            top: "25px",
            bottom: "auto",
            "padding-right": "50px"
           });
    } else if(isSteam) {
        Object.assign(container.style, {
            "justify-content": "right",
            top: "auto",
            bottom: "0px",
            "padding-right": "0px"
           });        
    } else {
        Object.assign(container.style, {        
            "justify-content": "center",
            top: "auto",
            bottom: "25px",
            "padding-right": "0px"
           });            
    }

    // size based on platform
    if(isXbox) {
        Object.assign(container.style, {        
            "min-height": "65px"
           });  
    } else {
        Object.assign(container.style, {        
            "min-height": "100px"
           });          
    }

    // Create notification
    const popup = document.createElement("div");
    popup.className = "popup";

    // Carry the clicked achievement's platform/tier classes and visual theme
    // across to the notification, which lives outside the achievement stack.
    popup.dataset.style = achievement.style;
    if (achievement.tier) {
        popup.classList.add("tier-" + achievement.tier);
    }

    // POPUP ICON
    const icon = document.createElement("div");
    icon.className = "popup-icon";

    if (achievement.image) {
        const image = document.createElement("img");
        image.src = "i/a/" + achievement.image;
        image.alt = "";
        image.className = "achievement-image";
        icon.appendChild(image);
    }

    // CONTENT
    const content = document.createElement("div");
    content.className = "popup-content";

    // GAME NAME
    const gameName = document.createElement("div");
    gameName.className = "popup-game";
    gameName.textContent = game.name;

    // TITLE ROW
    const titleRow = document.createElement("div");
    titleRow.className = "popup-title-row";

    // PLAYSTATION TROPHY BADGE AND ICON
    if (isPS && achievement.tier != null) {
        const image = document.createElement("img");
        image.src = "i/ps-" + achievement.tier + ".png";
        image.alt = "";
        image.className = "trophy-image";
        titleRow.appendChild(image);

        /*
        const tier = document.createElement("span");
        tier.className = "trophy-tier " + achievement.tier;
        tier.textContent = achievement.tier.toUpperCase();
        titleRow.appendChild(tier);*/

        const image2 = document.createElement("img");
        image2.src = "i/ps-black.png";
        image2.alt = "";
        image2.className = "ps-image";
        titleRow.appendChild(image2);          

    }

    // XBOX GAMERSCORE
    if (isXbox && achievement.tier != "mythic") {
        const score = document.createElement("span");
        score.className = "achievement-score";
        score.textContent = achievement.score + "G";
        titleRow.appendChild(score);
    }

    // TITLE
    const title = document.createElement("div");
    title.className = "popup-title";
    title.textContent = achievement.title;
    titleRow.appendChild(title);

    // DESCRIPTION
    const description = document.createElement("div");
    description.className = "popup-description";
    description.textContent = achievement.description;

    // The popup is rendered outside the achievement stack, so copy the
    // clicked card's resolved appearance onto it. This preserves platform
    // themes, tier effects, mythic styling, and per-achievement custom CSS.
    const sourceToast = document.querySelector(
        `.achievement[data-game-id="${CSS.escape(String(game.id))}"]` +
        `[data-achievement-id="${CSS.escape(String(achievement.id))}"]`
    );

    if (sourceToast) {
        const toastStyle = getComputedStyle(sourceToast);

        // Transfer platform variables too (muted text, score colour, mythic
        // label colours, and other theme values used by nested popup elements).
        for (const property of toastStyle) {
            if (property.startsWith("--")) {
                popup.style.setProperty(
                    property,
                    toastStyle.getPropertyValue(property)
                );
            }
        }

        const sourceIcon = sourceToast.querySelector(".achievement-icon");
        const iconStyle = sourceIcon ? getComputedStyle(sourceIcon) : null;
        const sourceTitle = sourceToast.querySelector(".achievement-title");
        const sourceDescription = sourceToast.querySelector(".achievement-description");

        [
            "background", "backgroundColor", "backgroundImage",
            "color", "border", "borderRadius", "fontFamily"
        ].forEach(property => {
            popup.style[property] = toastStyle[property];
        });

        if (iconStyle) {
            [
                "background", "backgroundColor", "backgroundImage",
                "color", "border", "borderRadius", "box-shadow"
            ].forEach(property => {
                icon.style[property] = iconStyle[property];
            });
        }

        if (sourceTitle) {
            const style = getComputedStyle(sourceTitle);
            title.style.fontFamily = style.fontFamily;
            title.style.fontWeight = style.fontWeight;
            title.style.color = style.color;
        }

        if (sourceDescription) {
            const style = getComputedStyle(sourceDescription);
            description.style.fontFamily = style.fontFamily;
            description.style.color = style.color;
        }
    }

    // TOP RIGHT LABELS
    if(achievement.label != null) {
        let label = document.createElement("span");
        label.className = "achievement-label";
        label.textContent = achievement.label;
        titleRow.appendChild(label);
        popup.append(label);

    }

    // ASSEMBLE
    content.append(
        gameName,
        titleRow,
        description,

    );

    popup.append(icon, content);

    container.replaceChildren(popup);


    // PLAY SOUND
    playAchievementSound(
        platform,
        achievement.tier
    );


    // START ANIMATION
    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            popup.classList.add("show");

        });

    });


    // CLEAN UP
    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(() => {

        if (popup.parentNode === container) {
            popup.remove();
        }

    }, 6600);

}

// =================================
// ACHIEVEMENT HOLOGRAPHIC HOVER EFFECT
// =================================
function addAchievementHolographicEffect(toast) {

    toast.classList.add("holo-background-effect");

    const holoBackground = document.createElement("div");
    holoBackground.className = "achievement-holo-bg-image";
    toast.insertBefore(holoBackground, toast.firstChild);    
    const holoFoil = document.createElement("div");
    holoFoil.className = "achievement-holo-foil";
    toast.insertBefore(holoFoil, toast.firstChild);    

    // Cursor-tracked background-only depth and foil (content itself stays still).
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            
        toast.addEventListener("pointermove", (event) => {
            const rect = toast.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const px = (event.clientX - rect.left) / rect.width;
            const py = (event.clientY - rect.top) / rect.height;
            const tilt = 14; // Whole-toast tilt: content moves with the toast, foil stays background-only.

            toast.style.setProperty("--holo-x", `${(px * 100).toFixed(1)}%`);
            toast.style.setProperty("--holo-y", `${(py * 100).toFixed(1)}%`);
            toast.style.setProperty("--foil-x", `${((1 - px) * 100).toFixed(1)}%`);
            toast.style.setProperty("--foil-y", `${((1 - py) * 100).toFixed(1)}%`);
            toast.style.setProperty("--holo-toast-rotate-x", `${((0.5 - py) * tilt).toFixed(2)}deg`);
            toast.style.setProperty("--holo-toast-rotate-y", `${((px - 0.5) * tilt).toFixed(2)}deg`);

            toast.style.setProperty("--holo-toast-scale", `1.1`);
            toast.style.setProperty("--holo-toast-translate", `-15px`);

        });

        toast.addEventListener("pointerleave", () => {
            toast.style.removeProperty("--holo-x");
            toast.style.removeProperty("--holo-y");
            toast.style.removeProperty("--foil-x");
            toast.style.removeProperty("--foil-y");
            toast.style.removeProperty("--holo-toast-rotate-x");
            toast.style.removeProperty("--holo-toast-rotate-y");
            toast.style.removeProperty("--holo-toast-scale");
            toast.style.removeProperty("--holo-toast-translate");            
        });
    }
}

// =================================
// RENDER ACHIEVEMENTS
// =================================
function renderAchievements(loc) {

    const container = document.getElementById("achievement-content-"+loc);

    // LOOP GAMES
    games.forEach(game => {

        // only draw those belonging in the space
        if(loc == 0 && !(game.id >= 900) )
            return;        
        if(loc == 1 && !(game.id >= 100 && game.id < 200) )
            return;
        else if(loc == 2 && !(game.id >= 200 && game.id < 300) )        
            return;
        else if(loc == 3 && !(game.id >= 300 && game.id < 400) )        
            return;
        else if(loc == 4 && !(game.id >= 400 && game.id < 500) )        
            return;             

        // declare so it can be used outside stack scope
        let achievementStyle = "";

        // create game section
        const section = document.createElement("section");
        section.className = "game-section";
        section.id = "node" + game.id ;        
        section.dataset.gameId = game.id;

        // optional Y-offset
        if(game.y_offset != null)
        {
            section.style.setProperty("margin-top", `${game.y_offset}px`);
        }

        // ACHIEVEMENT STACK
        const stack = document.createElement("div");
        stack.className = "achievement-stack";

        // LOOP AND CREATE ACHIEVEMENTS
        game.achievements.forEach((achievement, index) => {
            
            // add header w/ striped background if nozombie
            if(achievement.nozombie != null)
            {
                const nzHeader = document.createElement("div");
                nzHeader.className = "nozombie";

                const nzText = document.createElement("span");
                nzText.className = "nozombie-content";
                nzText.textContent = achievement.nozombie;

                nzHeader.appendChild(nzText);
                stack.appendChild(nzHeader);
            }

            const toast = document.createElement("div");
            toast.className = "achievement";
            toast.dataset.gameId = game.id;
            toast.dataset.achievementId = achievement.id;

            achievementStyle = achievement.style;
            toast.dataset.style = achievementStyle;
            toast.style.zIndex = index + 1;

            // get types
            const isXbox = achievementStyle.startsWith("xbox") || achievementStyle == "gfwl";
            const isPlayStation = achievementStyle.startsWith("ps");
            const isStadia = achievementStyle == "stadia";
            const isRA = achievementStyle == "ra";

            // add custom style if provided
            if(achievement.customstyle != null)
            {
                toast.style.cssText += achievement.customstyle;
            }

            // TIER EMBELLISHMENT
            if (achievement.tier != null)
            {
                toast.classList.add("tier-" + achievement.tier);
            }         

            // ICON
            const icon = document.createElement("div");
            icon.className = "achievement-icon";

            if (achievement.image) {
                const image = document.createElement("img");
                image.src = "i/a/" + achievement.image;
                image.alt = "";
                image.className = "achievement-image";
                image.loading = "lazy";
                image.decoding = "async";
                image.addEventListener("error", () => image.remove(), { once: true });
                icon.appendChild(image);
            }


            // CONTENT
            const content = document.createElement("div");
            content.className = "achievement-content";
            const titleRow = document.createElement("div");
            titleRow.className = "achievement-title-row";

            // add node ID
            titleRow.id = "node" + game.id + achievement.id;

            // XBOX GAMERSCORE
            if (isXbox && achievement.tier != "mythic") {
                const score = document.createElement("span");
                score.className = "achievement-score";
                score.textContent = achievement.score + "G";
                titleRow.appendChild(score);
            }

            // PLAYSTATION TROPHY BADGE
            if (isPlayStation && achievement.tier != null) {
                /*
                let trophyBadge = null;                
                trophyBadge = document.createElement("span");
                trophyBadge.className = "trophy-tier " + achievement.tier;

                const tierNames = {
                    bronze: "BRONZE",
                    silver: "SILVER",
                    gold: "GOLD",
                    platinum: "PLATINUM"
                };

                trophyBadge.textContent = tierNames[achievement.tier] || "TROPHY";
                titleRow.appendChild(trophyBadge);
                */
                const image = document.createElement("img");
                image.src = "i/ps-" + achievement.tier + ".png";
                image.alt = "";
                image.className = "trophy-image";
                titleRow.appendChild(image);

                const image2 = document.createElement("img");
                image2.src = "i/ps-black.png";
                image2.alt = "";
                image2.className = "ps-image";
                titleRow.appendChild(image2);                
            }

            // ACHIEVEMENT TITLE
            const title = document.createElement("div");
            title.className = "achievement-title";
            title.textContent = achievement.title;
            titleRow.appendChild(title);

            // ACHIEVEMENT DESCRIPTION
            const description = document.createElement("div");
            description.className = "achievement-description";
            description.textContent = achievement.description;

            // TOP RIGHT LABELS
            if(achievement.label != null) {
                let label = document.createElement("span");
                label.className = "achievement-label";
                label.textContent = achievement.label;
                titleRow.appendChild(label);
            }

            // TOOLTIP
            /*
            if(achievement.tooltip != null) {
                const tooltip = document.createElement("div");
                tooltip.className = "achievement-tooltip";
                tooltip.textContent = achievement.tooltip ;
                toast.append(tooltip);
            }*/
            
            // assemble content
            content.append(titleRow, description);

            // assemble achievement toast
            toast.append(icon, content);

            // FIGCAPTION
            if(achievement.figure != null) {

                // 0 = L or R for left/right side
                // 1 = thumbbail image name
                // 2 = full image name (optional)
                let data = achievement.figure.split("|");
                const data_side = data[0];
                const data_img_th = data[1];
                const data_img_full = data[2];

                const figure = document.createElement("figure");
                const mTop = ((achievement.id - 1) * 65) - 30;
                figure.style.setProperty("margin-top", `${mTop}px`);

                // tilt and side
                if(data_side == "L")
                    figure.className = "tilt-left";
                else
                    figure.className = "tilt-right";

                // img
                const img = document.createElement("img");
                img.src = "i/" + data_img_th;
                
                if(achievement.nozombie != null)
                    img.className = "nz";
        
                // full img available
                if(data_img_full != null)
                {
                    img.className = "thumbnail";
                    img.setAttribute('data-full', "i/"+ data_img_full);
                }

                figure.append(img);

                // caption
                if(achievement.caption != null)
                {
                    const cap  = document.createElement("figcaption");
                    cap.className = "ach-fig-cap";
                    cap.innerHTML = achievement.caption;
                    figure.append(cap);
                }
                
               stack.appendChild(figure)
            }            

            // ADD HOLOGRAPHIC/FOIL/SHINE TO MYTHIC/PLATINUM ETC
            if(achievement.tier == "mythic" || achievement.tier == "platinum" || achievement.tier == "mastery")
            {
                toast.classList.add("achievement-shine");            
                addAchievementHolographicEffect(toast);
            }

            //  make toast area clickable to show popup
            toast.addEventListener("click", () => {
                showAchievementNotification(game, achievement);
            });

            // add this achievement toast to stack
            stack.appendChild(toast);
        });

        // add achievement stack to game section
        section.appendChild(stack);

        // GAME HEADER
        const heading = document.createElement("div");
        heading.className = "game-heading";

        // NEW icon if applicable
        /*
        if (0) {
            const slot = document.createElement("span");
            slot.className = "image-slot";   

            const image = document.createElement("img");
            image.src = "i/new.png";
            image.alt = "";
            //image.className = "game-new";            
            image.loading = "lazy";
            image.decoding = "async";
            slot.append(image);
            heading.append(slot);
        } 
        */
       
        // platform/system abbreviation
        const gamePlatform = document.createElement("span");
        gamePlatform.className = "platform";
        let platformAbbreviation = "";
        
        if(game.system != null){
            platformAbbreviation = game.system;
        } else {
            switch(achievementStyle) {
                case "xbox360": platformAbbreviation = "X360"; break;
                case "xboxone": platformAbbreviation = "XONE"; break;
                case "xboxseries": platformAbbreviation = "XSX"; break;
                case "steam": platformAbbreviation = "PC"; break;
                case "gfwl": platformAbbreviation = "PC"; break;
              default:
                platformAbbreviation = achievementStyle;
            }
        }
        gamePlatform.textContent = platformAbbreviation;
        heading.append(gamePlatform);        

        // game title
        const gameTitle = document.createElement("span");
        gameTitle.className = "title";
        gameTitle.textContent = game.name;

        // completion
        if(game.completion != null) {

            const gameCompleted = document.createElement("span");
            gameCompleted.className = "completion";
            gameCompleted.textContent = " 🔥 " + game.completion;
            gameTitle.append(gameCompleted);
        }

        heading.append(gameTitle);

        // assemble
        section.appendChild(heading);        
        container.appendChild(section);

    });
}

// =========================================
// NEW! IMAGE PLACEMENT
// =========================================

// freeform
window.addNewBlood = function (x, y) {
    const img  = document.createElement("img");
    img.src = "i/new.png";
    img.alt = "";
    img.style["position"] = "absolute";
    img.style["left"] = "50%";
    img.style["width"] = "78px";
    img.style["height"] = "96px";
    img.style["z-index"] = "999";
    img.style["margin-left"] = `${x}px`;
    img.style["top"] = `${y}px`;
    document.body.appendChild(img);
}

// tied to parent
window.addNewBlood = function (x, y, parent) {

    const img  = document.createElement("img");
    img.className = "new-splatter";
    img.src = "i/new.png";
    img.alt = "";
    //img.style["left"] = `${x-100}px`;
    parent.appendChild(img);
}

// =================================
// ADD NEW ADDITION EFFECTS (SPLATTERS, TICKER)
// =================================
function addNewest() {

    const container = document.getElementById("tickerContent");
    container.innerHTML = "";
    let content = "";

    // loop new entries
    newest.forEach((element) => {

        let title = "";
        // find title
        games.forEach(game => {
            if(game.id == element)
            {
                title = game.name.toUpperCase();
                return;
            }
        });

        content = content + "· <a href='#node" + element + "'>" + title + "</a> &nbsp";

        // add NEW! blood splatters
        // find game heading to position img next to it
        const parent = document.getElementById("node" + element).querySelector(".game-heading")
        const anchor = document.getElementById("node" + element).querySelector(".platform")
        const posp = parent.getBoundingClientRect();
        const posa = anchor.getBoundingClientRect();
        const x = (posa.left - posp.left )+ window.scrollX;
        const y = posa.top + window.scrollY;
        addNewBlood(x.toFixed(0), y.toFixed(0), parent);
    });

    container.innerHTML = content;
}

// =========================================
// IMAGE VIEWER
// =========================================
function addImageViewer() {

    const viewer = document.getElementById("imageViewer");
    const viewerImage = document.getElementById("viewerImage");

    let imageLoadID = 0;

    // Open fullscreen viewer when clicking a thumbnail
    document.querySelectorAll(".thumbnail").forEach(thumbnail => {
        thumbnail.addEventListener("click", () => {

            const fullImageURL = thumbnail.dataset.full || thumbnail.src;

            // Reset viewer state
            viewer.classList.remove("loaded", "error");
            viewerImage.classList.remove("loaded");
            viewerImage.src = "";
            viewerImage.alt = thumbnail.alt;

            // Unique ID prevents an older image request from
            // interfering if another thumbnail is clicked
            const currentID = ++imageLoadID;

            // Open viewer immediately (spinner is visible)
            viewer.showModal();

            // Preload full-size image
            const preloadImage = new Image();

            preloadImage.onload = () => {
                // Ignore outdated requests
                if (currentID !== imageLoadID || !viewer.open) return;

                // Image is now loaded; display it
                viewerImage.src = fullImageURL;

                // Remove loader and fade in image
                viewer.classList.add("loaded");
                viewerImage.classList.add("loaded");
            };

            preloadImage.onerror = () => {
                // Ignore outdated requests
                if (currentID !== imageLoadID || !viewer.open) return;

                // Display error message
                viewer.classList.add("error");
            };

            // Start loading the full image
            preloadImage.src = fullImageURL;
        });
    });

    // Close button
    document.querySelector(".viewer-close").addEventListener("click", () => {
        viewer.close();
    });

    // Clicking the image closes it
    viewerImage.addEventListener("click", () => {
        viewer.close();
    });

    // Clicking the dark backdrop closes it
    viewer.addEventListener("click", event => {
        if (event.target === viewer) {
            viewer.close();
        }
    });

    // Invalidate any ongoing loading requests when closed
    viewer.addEventListener("close", () => {
        imageLoadID++;
    });

}