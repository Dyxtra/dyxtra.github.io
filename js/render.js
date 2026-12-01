// =================================
// RENDER ACHIEVEMENTS
// =================================
function renderAchievements() {

    const container = document.getElementById("gameContainer");

    // clear
    container.innerHTML = "";

    let gameY = 0;
    const GAME_VERTICAL_GAP = 0; // Space between games, in pixels.
    const GAME_COLUMN1_X = 0;
    const GAME_COLUMN2_X = 460;
    const GAME_COLUMN3_X = 930;
    const GAME_Y = 680;
    const GAME_Y_NZ = 0;

    // LOOP GAMES
    games.forEach(game => {

        // declare so it can be used outside stack scope
        let achievementStyle = "";

        const section = document.createElement("section");
        section.className = "game-section";

        // X positioning
        let gameX = 0;        
        if(game.id < 200){
            gameX = GAME_COLUMN1_X;
        } else if(game.id < 300){
            gameX = GAME_COLUMN2_X;
        } else if(game.id < 400){
            gameX = GAME_COLUMN3_X;
        } else if(game.id >= 900){
            gameX = GAME_COLUMN3_X;
        }

        // Reset the Y position for each first game in a column
        // Every following game is placed below the previous game's rendered height,
        if(game.id == 100 || game.id == 200 || game.id == 300){
            gameY = GAME_Y;
        } else if(game.id == 900){
            gameY = GAME_Y_NZ;
        }
        // optional Y-offset
        if(game.y_offset != null)
        {
            gameY += game.y_offset;
        }

        section.style.setProperty("--game-x", `${gameX}px`);
        section.style.setProperty("--game-y", `${gameY}px`);
        section.dataset.x = gameX;
        section.dataset.y = gameY;
        section.dataset.gameId = game.id;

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

            // add node ID for drawing lines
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

            // MYTHIC LABEL
            if (achievement.tier == "mythic") {

                const mythicLabel = document.createElement("span");
                mythicLabel.className = "mythic-label";
                mythicLabel.textContent = "MYTHIC";
                titleRow.appendChild(mythicLabel);
            }

            // ADD SHINE TO MYTHIC/PLATINUM ETC
            if(achievement.tier == "mythic" || achievement.tier == "platinum" || achievement.tier == "mastery")
                toast.classList.add("shine");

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
            if(achievement.tooltip != null) {
                const tooltip = document.createElement("div");
                tooltip.className = "tooltip";
                tooltip.textContent = achievement.tooltip ;

                toast.append(tooltip);
            }

            // assemble content
            content.append(titleRow, description);

            // assemble achievement toast
            toast.append(icon, content);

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

        // Measure the rendered game section and position the next game below it.
        // scrollHeight also accounts for content extending beyond the section's box.
        const sectionHeight = Math.max(section.offsetHeight, section.scrollHeight);
        gameY = gameY + sectionHeight + GAME_VERTICAL_GAP;
    });
}