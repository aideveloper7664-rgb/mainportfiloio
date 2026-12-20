import FaceModel from "./FaceModel";
import "./styles/About.css";

const About = () => {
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
        <div className="photo-scene">
          <FaceModel />
          <span className="photo-badge">2 YRS EXP</span>
        </div>
      </div>
    </div>
  );
};

export default About;
