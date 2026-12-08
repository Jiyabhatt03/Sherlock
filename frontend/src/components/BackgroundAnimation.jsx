import { useEffect, useRef } from "react";

export default function BackgroundAnimation({ isDark }) {
    const canvasRef = useRef(null);
    const animRef = useRef(null);
    const stateRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        /* ── colour tokens per theme ───────────────────── */
        const theme = () => isDark
            ? { r: 45, g: 212, b: 191, r2: 16, g2: 185, b2: 129 }   // emerald teal dark
            : { r: 236, g: 72, b: 153, r2: 168, g2: 85, b2: 247 };  // pink purple light

        const rgb = (t) => `${t.r},${t.g},${t.b}`;
        const rgb2 = (t) => `${t.r2},${t.g2},${t.b2}`;

        /* ── initialise all layers ─────────────────────── */
        const init = () => {
            const W = canvas.width = canvas.offsetWidth;
            const H = canvas.height = canvas.offsetHeight;
            const t = theme();

            /* layer 1 — floating nodes */
            const nodes = Array.from({ length: 60 }, () => ({
                x: Math.random() * W,
                y: Math.random() * H,
                r: Math.random() * 1.8 + 0.4,
                dx: (Math.random() - 0.5) * 0.38,
                dy: (Math.random() - 0.5) * 0.38,
                a: Math.random() * 0.55 + 0.08,
                pulse: Math.random() * Math.PI * 2,   // phase offset for glow pulse
                pSpeed: 0.02 + Math.random() * 0.015,
            }));

            /* layer 2 — slow drifting orbs (large, very faint) */
            const orbs = Array.from({ length: 4 }, (_, i) => ({
                x: (W / 4) * i + W / 8 + (Math.random() - 0.5) * 60,
                y: H / 2 + (Math.random() - 0.5) * H * 0.4,
                r: 120 + Math.random() * 100,
                dx: (Math.random() - 0.5) * 0.12,
                dy: (Math.random() - 0.5) * 0.12,
                phase: Math.random() * Math.PI * 2,
                speed: 0.006 + Math.random() * 0.004,
                primary: i % 2 === 0,   // alternate between accent colours
            }));

            /* layer 3 — shooting particles (rare, fast, brief) */
            const makeShooter = (W, H) => {
                const angle = Math.random() * Math.PI * 2;
                return {
                    x: Math.random() * W,
                    y: Math.random() * H,
                    len: 40 + Math.random() * 60,
                    dx: Math.cos(angle) * (2 + Math.random() * 2.5),
                    dy: Math.sin(angle) * (2 + Math.random() * 2.5),
                    life: 0,
                    maxLife: 60 + Math.random() * 40,
                    dead: false,
                };
            };
            const shooters = Array.from({ length: 3 }, () => makeShooter(W, H));
            let shooterTimer = 0;

            /* layer 4 — hex grid ghost (very faint structural element) */
            const hexes = [];
            const hexR = 55;
            const cols = Math.ceil(W / (hexR * 1.73)) + 2;
            const rows = Math.ceil(H / (hexR * 1.5)) + 2;
            for (let row = 0; row < rows; row++) {
                for (let col = 0; col < cols; col++) {
                    const offset = row % 2 === 0 ? 0 : hexR * 0.87;
                    hexes.push({
                        cx: col * hexR * 1.73 - hexR + offset,
                        cy: row * hexR * 1.5 - hexR,
                        r: hexR,
                        alpha: 0.018 + Math.random() * 0.018,
                        phase: Math.random() * Math.PI * 2,
                        speed: 0.004 + Math.random() * 0.003,
                    });
                }
            }

            stateRef.current = { W, H, nodes, orbs, shooters, shooterTimer, hexes, makeShooter };
        };

        /* ── draw one frame ────────────────────────────── */
        const draw = () => {
            const s = stateRef.current;
            if (!s) { animRef.current = requestAnimationFrame(draw); return; }
            const { W, H, nodes, orbs, shooters, hexes } = s;
            const t = theme();

            ctx.clearRect(0, 0, W, H);

            /* ── layer 4: hex grid ── */
            hexes.forEach(h => {
                h.phase += h.speed;
                const a = h.alpha * (0.6 + 0.4 * Math.sin(h.phase));
                ctx.beginPath();
                for (let i = 0; i < 6; i++) {
                    const angle = (Math.PI / 3) * i - Math.PI / 6;
                    const px = h.cx + h.r * 0.92 * Math.cos(angle);
                    const py = h.cy + h.r * 0.92 * Math.sin(angle);
                    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.strokeStyle = `rgba(${rgb(t)},${a})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            });

            /* ── layer 2: drifting orbs ── */
            orbs.forEach(o => {
                o.phase += o.speed;
                o.x += o.dx;
                o.y += o.dy;
                if (o.x < -o.r) o.x = W + o.r;
                if (o.x > W + o.r) o.x = -o.r;
                if (o.y < -o.r) o.y = H + o.r;
                if (o.y > H + o.r) o.y = -o.r;

                const a = 0.028 + 0.012 * Math.sin(o.phase);
                const col = o.primary ? rgb(t) : rgb2(t);
                const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
                grad.addColorStop(0, `rgba(${col},${a})`);
                grad.addColorStop(0.5, `rgba(${col},${a * 0.4})`);
                grad.addColorStop(1, `rgba(${col},0)`);
                ctx.beginPath();
                ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
                ctx.fillStyle = grad;
                ctx.fill();
            });

            /* ── layer 3: shooting particles ── */
            s.shooterTimer++;
            if (s.shooterTimer > 180) {
                s.shooterTimer = 0;
                const dead = shooters.findIndex(s => s.dead);
                if (dead !== -1) shooters[dead] = s.makeShooter(W, H);
            }

            shooters.forEach(sh => {
                if (sh.dead) return;
                sh.life++;
                if (sh.life >= sh.maxLife) { sh.dead = true; return; }

                const prog = sh.life / sh.maxLife;
                const alpha = prog < 0.2
                    ? prog / 0.2
                    : prog > 0.7
                        ? 1 - (prog - 0.7) / 0.3
                        : 1;

                const tailX = sh.x - sh.dx * (sh.len / Math.hypot(sh.dx, sh.dy));
                const tailY = sh.y - sh.dy * (sh.len / Math.hypot(sh.dx, sh.dy));

                const grad = ctx.createLinearGradient(tailX, tailY, sh.x, sh.y);
                grad.addColorStop(0, `rgba(${rgb(t)},0)`);
                grad.addColorStop(1, `rgba(${rgb(t)},${alpha * 0.7})`);

                ctx.beginPath();
                ctx.moveTo(tailX, tailY);
                ctx.lineTo(sh.x, sh.y);
                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.2;
                ctx.stroke();

                // bright head
                ctx.beginPath();
                ctx.arc(sh.x, sh.y, 1.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb(t)},${alpha * 0.9})`;
                ctx.fill();

                sh.x += sh.dx;
                sh.y += sh.dy;
            });

            /* ── layer 1: nodes + connections ── */
            // connections first (drawn under nodes)
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 100) {
                        const a = 0.07 * (1 - dist / 100);
                        // gradient line — picks up accent colour at each end node
                        const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
                        grad.addColorStop(0, `rgba(${rgb(t)},${a})`);
                        grad.addColorStop(1, `rgba(${rgb2(t)},${a})`);
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.strokeStyle = grad;
                        ctx.lineWidth = 0.6;
                        ctx.stroke();
                    }
                }
            }

            // nodes
            nodes.forEach(p => {
                p.pulse += p.pSpeed;
                const pulseAlpha = p.a * (0.6 + 0.4 * Math.sin(p.pulse));

                // soft glow behind node
                const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
                glow.addColorStop(0, `rgba(${rgb(t)},${pulseAlpha * 0.4})`);
                glow.addColorStop(1, `rgba(${rgb(t)},0)`);
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();

                // core dot
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb(t)},${pulseAlpha})`;
                ctx.fill();

                p.x += p.dx;
                p.y += p.dy;
                if (p.x < 0 || p.x > W) p.dx *= -1;
                if (p.y < 0 || p.y > H) p.dy *= -1;
            });

            animRef.current = requestAnimationFrame(draw);
        };

        const onResize = () => { init(); };

        init();
        draw();
        window.addEventListener("resize", onResize);

        return () => {
            window.removeEventListener("resize", onResize);
            cancelAnimationFrame(animRef.current);
        };
    }, [isDark]);

    return <canvas ref={canvasRef} className="bg-canvas" />;
}