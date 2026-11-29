import { useRef, useEffect, useCallback } from "react";

interface GravityGridProps {
  className?: string;
}

const GravityGrid = ({ className = "" }: GravityGridProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const animFrameRef = useRef<number>(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);

    const spacing = 60;
    const cols = Math.ceil(w / spacing) + 2;
    const rows = Math.ceil(h / spacing) + 2;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    const gravityRadius = 180;
    const gravityStrength = 35;

    const getWarped = (px: number, py: number) => {
      const dx = px - mx;
      const dy = py - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > gravityRadius || dist < 1) return { x: px, y: py };
      const factor = 1 - dist / gravityRadius;
      const pull = factor * factor * gravityStrength;
      // Pull toward cursor (gravity well effect)
      return {
        x: px - (dx / dist) * pull * 0.3,
        y: py + pull * factor * 1.2,
      };
    };

    // Compute style-aware color
    const style = getComputedStyle(canvas);
    const fg = style.getPropertyValue("color") || "rgba(0,0,0,0.08)";

    // Draw horizontal lines
    for (let row = 0; row <= rows; row++) {
      const baseY = row * spacing;
      ctx.beginPath();
      for (let col = 0; col <= cols * 2; col++) {
        const baseX = col * (spacing / 2);
        const { x, y } = getWarped(baseX, baseY);
        if (col === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = fg;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Draw vertical lines
    for (let col = 0; col <= cols; col++) {
      const baseX = col * spacing;
      ctx.beginPath();
      for (let row = 0; row <= rows * 2; row++) {
        const baseY = row * (spacing / 2);
        const { x, y } = getWarped(baseX, baseY);
        if (row === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = fg;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    ctx.restore();
    animFrameRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };

    const handleMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("mousemove", handleMouse);
    canvas.addEventListener("mouseleave", handleLeave);
    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouse);
      canvas.removeEventListener("mouseleave", handleLeave);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full ${className}`}
      style={{
        color: "rgba(0, 0, 0, 0.09)",
        maskImage:
          "radial-gradient(ellipse 70% 60% at 50% 50%, black 10%, transparent 70%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 70% 60% at 50% 50%, black 10%, transparent 70%)",
      }}
    />
  );
};

export default GravityGrid;
