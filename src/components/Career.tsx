import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Motion Graphics Designer</h4>
                <h5>Freelance</h5>
              </div>
              <h3>2024</h3>
            </div>
            <p>
              Started with motion graphics, creating animated logos, promos and social media videos for local businesses and clients.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>API &amp; Backend Developer</h4>
                <h5>Freelance</h5>
              </div>
              <h3>2025</h3>
            </div>
            <p>
              Built REST APIs with Node.js, Express and MongoDB/MySQL, with authentication and clean documentation.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>App &amp; Full-Stack Developer</h4>
                <h5>Freelance</h5>
              </div>
              <h3>NOW</h3>
            </div>
            <p>
              Developing mobile and web apps end to end, from UI and animation to the backend and deployment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
