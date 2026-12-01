import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          Education <span>&amp;</span>
          <br /> Internships
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>AI Workshop &amp; Internship</h4>
                <h5>Edunet Foundation (Skills4Future) · MIT Mysuru</h5>
              </div>
              <h3>2024–25</h3>
            </div>
            <p>
              Completed the Advanced Course on Green Skills and Artificial
              Intelligence under the Skills4Future Program (Oct 2024 – Mar 2025),
              supported by Edunet Foundation, AICTE, and Shell India Markets Pvt.
              Ltd.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>B.E. in Electronics &amp; Communication</h4>
                <h5>Visvesvaraya Technological University · MIT Mysore</h5>
              </div>
              <h3>2021–25</h3>
            </div>
            <p>
              Completed a Bachelor of Engineering (B.E.) in Electronics and
              Communication Engineering at Maharaja Institute of Technology
              Mysore (Dec 2021 – Jul 2025).
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>12th Grade (PUC — PCMB)</h4>
                <h5>Daksha PU College · KSEEB Board</h5>
              </div>
              <h3>2021</h3>
            </div>
            <p>
              Completed Grade 11 and 12 Pre-University education in Physics,
              Chemistry, Mathematics, and Biology (PCMB) under the KSEEB Board.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
