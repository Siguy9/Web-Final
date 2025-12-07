window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("rain");
    const ctx = canvas.getContext("2d");

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    // Initial size
    resizeCanvas();

    // Update size dynamically
    window.addEventListener("resize", resizeCanvas);

    let particles = [];

    function spawn() {
        for (let i = 0; i < 2.25; i++) {
            particles.push({
                x: Math.random() * canvas.width, //location on wallpaper
                y: -20, //starting place
                speed: 14, //pixels per frame
                length: 16, // length of drop
                alpha: Math.random() * 0.4 + 0.3, //transparency
                width: Math.random() * 1.5 + 1.5 //thickness
            });
        }
    }

    function update() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        spawn();

        particles.forEach((p, index) => {
            p.y += p.speed;

            ctx.globalAlpha = p.alpha;
            ctx.strokeStyle = "#f1f7fdff";
            ctx.lineWidth = p.width;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x, p.y + p.length);
            ctx.stroke();

            if (p.y > canvas.height) particles.splice(index, 1);
        });

        requestAnimationFrame(update);
    }

    update();
});
