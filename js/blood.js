
(() => {
    const activeSplatters = new Set();

    const DEFAULTS = {
        size: 350,
        scale: 1,
        dropletCount: 22,

        impactDuration: 400,
        holdDuration: 2200,
        fadeDuration: 800,

        color: null,
        zIndex: 9999,
        permanent: false,

        text: null,
        textColor: "#ffffff",
        textSize: "32px",
        textFont: "Arial, sans-serif",
        textWeight: "bold",
        textShadow: "2px 2px 3px rgba(0,0,0,0.7)",
        textStroke: "0px transparent",
        textMaxWidth: "250px",
        textLineHeight: "1.2"
    };

    const BLOOD_COLORS = [
        "#a00012",
        "#b00018",
        "#8f0010",
        "#c00020"
    ];

    function random(min, max) {
        return Math.random() * (max - min) + min;
    }

    function generateSplatterPath() {
        const points = [];
        const pointCount = 32;
        const center = 100;

        for (let i = 0; i < pointCount; i++) {
            const angle = (Math.PI * 2 * i) / pointCount;
            const radius = random(45, 95);

            const x = center + Math.cos(angle) * radius;
            const y = center + Math.sin(angle) * radius;

            points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        }

        return `M ${points.join(" L ")} Z`;
    }

    function createSVGElement(tag) {
        return document.createElementNS(
            "http://www.w3.org/2000/svg",
            tag
        );
    }

    function createMainSplatter(size, color) {
        const svg = createSVGElement("svg");

        svg.setAttribute("viewBox", "0 0 200 200");
        svg.setAttribute("width", size);
        svg.setAttribute("height", size);

        svg.style.position = "absolute";
        svg.style.left = "50%";
        svg.style.top = "50%";
        svg.style.transform = "translate(-50%, -50%)";
        svg.style.overflow = "visible";

        // Main irregular splatter shape
        const mainShape = createSVGElement("path");

        mainShape.setAttribute("d", generateSplatterPath());
        mainShape.setAttribute("fill", color);

        svg.appendChild(mainShape);

        // Additional rounded splatter blobs
        for (let i = 0; i < 7; i++) {
            const blob = createSVGElement("circle");

            const angle = random(0, Math.PI * 2);
            const distance = random(25, 65);

            const x = 100 + Math.cos(angle) * distance;
            const y = 100 + Math.sin(angle) * distance;

            blob.setAttribute("cx", x);
            blob.setAttribute("cy", y);
            blob.setAttribute("r", random(8, 22));
            blob.setAttribute("fill", color);

            svg.appendChild(blob);
        }

        return svg;
    }

    function createDroplet(container, color, size) {
        const droplet = document.createElement("div");

        const angle = random(0, Math.PI * 2);
        const distance = random(size * 0.2, size * 0.65);
        const dropletSize = random(4, 14);

        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        droplet.style.position = "absolute";
        droplet.style.left = "50%";
        droplet.style.top = "50%";
        droplet.style.width = `${dropletSize}px`;
        droplet.style.height = `${dropletSize * random(1, 1.8)}px`;
        droplet.style.background = color;
        droplet.style.borderRadius = "50%";
        droplet.style.transform = "translate(-50%, -50%)";
        droplet.style.pointerEvents = "none";

        container.appendChild(droplet);

        const endX = x + Math.cos(angle) * random(10, 35);
        const endY = y + Math.sin(angle) * random(10, 35);

        droplet.animate(
            [
                {
                    transform: "translate(-50%, -50%) scale(0)",
                    opacity: 0
                },
                {
                    transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1)`,
                    opacity: 1,
                    offset: 0.4
                },
                {
                    transform: `translate(calc(-50% + ${endX}px), calc(-50% + ${endY}px)) scale(1)`,
                    opacity: 1
                }
            ],
            {
                duration: 350,
                easing: "ease-out",
                fill: "forwards"
            }
        );
    }

    function createSplatterText(size, settings) {
        if (!settings.text) return null;

        const text = document.createElement("div");

        text.textContent = settings.text;

        text.style.position = "absolute";
        text.style.left = "50%";
        text.style.top = "50%";
        text.style.transform = "translate(-50%, -50%)";
        text.style.width = settings.textMaxWidth;
        text.style.maxWidth = "90%";
        text.style.color = settings.textColor;
        text.style.fontSize = settings.textSize;
        text.style.fontFamily = settings.textFont;
        text.style.fontWeight = settings.textWeight;
        text.style.textShadow = settings.textShadow;
        text.style.webkitTextStroke = settings.textStroke;
        text.style.lineHeight = settings.textLineHeight;
        text.style.textAlign = "center";
        text.style.overflowWrap = "break-word";
        text.style.pointerEvents = "none";
        text.style.userSelect = "none";

        return text;
    }

    window.showBloodSplatter = function (x, y, options = {}) {
        const settings = {
            ...DEFAULTS,
            ...options
        };

        // Calculate the final size using the scale option
        const effectiveSize = settings.size * settings.scale;

        const color =
            settings.color ||
            BLOOD_COLORS[
                Math.floor(Math.random() * BLOOD_COLORS.length)
            ];

        // Use a random screen position if coordinates aren't supplied
        if (typeof x !== "number" || typeof y !== "number") {
            x = random(0, window.innerWidth);
            y = random(0, window.innerHeight);
        }

        // Permanent splatters use document coordinates.
        // Temporary splatters use viewport coordinates.
        if (settings.permanent) {
            x += window.scrollX;
            y += window.scrollY;
        }

        const container = document.createElement("div");

        container.style.position = settings.permanent ? "absolute" : "fixed";
        container.style.left = `${x}px`;
        container.style.top = `${y}px`;
        container.style.width = `${effectiveSize}px`;
        container.style.height = `${effectiveSize}px`;
        container.style.transform = "translate(-50%, -50%) scale(0)";
        container.style.opacity = "1";
        container.style.pointerEvents = "none";
        container.style.zIndex = settings.zIndex;
        container.style.overflow = "visible";

        const splatter = createMainSplatter(
            effectiveSize,
            color
        );

        container.appendChild(splatter);

        // Add droplets
        for (let i = 0; i < settings.dropletCount; i++) {
            createDroplet(container, color, effectiveSize);
        }

        // Add optional text
        const text = createSplatterText(
            effectiveSize,
            settings
        );

        if (text) {
            container.appendChild(text);
        }

        document.body.appendChild(container);

        let removed = false;
        let fadeTimer = null;

        function remove() {
            if (removed) return;

            removed = true;

            if (fadeTimer !== null) {
                clearTimeout(fadeTimer);
            }

            container.remove();
            activeSplatters.delete(handle);
        }

        const handle = {
            element: container,
            remove
        };

        activeSplatters.add(handle);

        // Animate the splatter appearing
        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (prefersReducedMotion) {
            container.style.transform =
                "translate(-50%, -50%) scale(1)";
        } else {
            container.animate(
                [
                    {
                        transform: "translate(-50%, -50%) scale(0)",
                        opacity: 0
                    },
                    {
                        transform: "translate(-50%, -50%) scale(1.15)",
                        opacity: 1,
                        offset: 0.7
                    },
                    {
                        transform: "translate(-50%, -50%) scale(1)",
                        opacity: 1
                    }
                ],
                {
                    duration: settings.impactDuration,
                    easing: "ease-out",
                    fill: "forwards"
                }
            );
        }

        // Automatically fade and remove unless permanent is enabled
        if (!settings.permanent) {
            fadeTimer = setTimeout(() => {
                if (removed) return;

                if (settings.fadeDuration <= 0) {
                    remove();
                    return;
                }

                const fadeAnimation = container.animate(
                    [
                        { opacity: 1 },
                        { opacity: 0 }
                    ],
                    {
                        duration: settings.fadeDuration,
                        easing: "ease-in",
                        fill: "forwards"
                    }
                );

                fadeAnimation.onfinish = remove;
            }, settings.impactDuration + settings.holdDuration);
        }

        return handle;
    };

    // Remove every active splatter, including permanent ones
    window.clearBloodSplatters = function () {
        for (const handle of [...activeSplatters]) {
            handle.remove();
        }
    };
})();

document.addEventListener("click", (event) => {
    if (event.target.closest(".no-click-effect")) {
        return;
    }    
    showBloodSplatter(event.clientX, event.clientY, { scale: 0.1, });
});
