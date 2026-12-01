import { useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import "./styles/Work.css";
import WorkImage from "./WorkImage";

const workItems = [
  {
    title: "AWS Cloud Practitioner Essentials",
    category: "AWS Training & Certification",
    tools: "Cloud Fundamentals, AWS Services, Security & Pricing",
    image: "/images/cert-aws.svg",
    link: "https://www.linkedin.com/in/sandeep-y-g",
  },
  {
    title: "Green Skills & AI",
    category: "Skills4Future · Edunet Foundation",
    tools: "Artificial Intelligence, Sustainability, Python",
    image: "/images/cert-ai.svg",
    link: "https://www.linkedin.com/in/sandeep-y-g",
  },
  {
    title: "NSS Volunteer Certificate",
    category: "Volunteering · National Service Scheme",
    tools: "Community Service & Campus Outreach",
    image: "/images/cert-nss.svg",
    link: "https://www.linkedin.com/in/sandeep-y-g",
  },
  {
    title: "SQL & Relational Databases 101",
    category: "Certification · Data & Backend",
    tools: "SQL, Relational Databases, Querying",
    image: "/images/cert-sql.svg",
    link: "https://www.linkedin.com/in/sandeep-y-g",
  },
  {
    title: "Git & GitHub with AI Bootcamp",
    category: "Bootcamp · Version Control",
    tools: "Git, GitHub, AI Workflows",
    image: "/images/cert-git.svg",
    link: "https://github.com/sandeep52003",
  },
  {
    title: "JavaScript Essentials 1",
    category: "Certification · Programming",
    tools: "JavaScript, Problem Solving",
    image: "/images/cert-js.svg",
    link: "https://www.linkedin.com/in/sandeep-y-g",
  },
  {
    title: "Satellite Workshop",
    category: "Workshop · Electronics & Communication",
    tools: "Electronics & Communication",
    image: "/images/cert-satellite.svg",
    link: "https://www.linkedin.com/in/sandeep-y-g",
  },
];

const Work = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slideTo = (index: number) => {
    const clamped = Math.max(0, Math.min(workItems.length - 1, index));
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement | undefined;
    if (card) {
      track.scrollTo({
        left: card.offsetLeft,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || !track.children.length) return;
    const firstCard = track.children[0] as HTMLElement;
    const step = firstCard.offsetWidth + 24;
    if (step > 0) {
      const idx = Math.round(track.scrollLeft / step);
      setActiveIndex(Math.max(0, Math.min(workItems.length - 1, idx)));
    }
  };

  return (
    <section className="work-section" id="work">
      <div className="work-container section-container">
        <div className="work-header-row">
          <h2>
            Certifications <span>&amp; Training</span>
          </h2>
          <div className="work-controls">
            <button
              type="button"
              className="work-nav-btn"
              aria-label="Previous certificate"
              onClick={() => slideTo(activeIndex - 1)}
              disabled={activeIndex === 0}
              data-cursor="disable"
            >
              <FaChevronLeft />
            </button>
            <span className="work-counter">
              0{activeIndex + 1} / 0{workItems.length}
            </span>
            <button
              type="button"
              className="work-nav-btn"
              aria-label="Next certificate"
              onClick={() => slideTo(activeIndex + 1)}
              disabled={activeIndex === workItems.length - 1}
              data-cursor="disable"
            >
              <FaChevronRight />
            </button>
          </div>
        </div>

        <div
          className="work-slider-track"
          ref={trackRef}
          onScroll={handleScroll}
        >
          {workItems.map((item, index) => (
            <div className="work-box" key={index}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.category}</p>
                  </div>
                </div>
                <h4>Focus &amp; Tools</h4>
                <p>{item.tools}</p>
              </div>
              <WorkImage
                image={item.image}
                alt={item.title}
                link={item.link}
              />
            </div>
          ))}
        </div>

        <div className="work-dots">
          {workItems.map((item, index) => (
            <button
              type="button"
              key={item.title}
              aria-label={`View ${item.title}`}
              className={`work-dot ${index === activeIndex ? "active" : ""}`}
              onClick={() => slideTo(index)}
              data-cursor="disable"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Work;
