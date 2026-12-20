import { useRef } from "react";
import "./styles/About.css";

const About = () => {
  const card = useRef<HTMLDivElement>(null);
  const move = (e: React.MouseEvent) => {
    const el = card.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 28}deg) rotateX(${-y * 28}deg) scale(1.04)`;
  };
  const leave = () => {
    if (card.current) card.current.style.transform = "rotateY(0) rotateX(0)";
  };
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          Hi, I&apos;m Sunny Pandit from Birgunj, Nepal, with 2 years of hands-on
          experience. I create motion graphics, build fast and secure APIs, and
          develop mobile and web apps, turning ideas into smooth digital
          products.
        </p>
        <div className="photo-scene" onMouseMove={move} onMouseLeave={leave}>
          <div className="photo-card" ref={card}>
            <img src="/images/sunny.png" alt="Sunny Pandit" />
            <span className="photo-badge">2 YRS EXP</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
