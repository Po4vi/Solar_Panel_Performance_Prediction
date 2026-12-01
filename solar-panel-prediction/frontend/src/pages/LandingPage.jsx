import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Database, Gauge, LineChart, SunMedium } from 'lucide-react';
import { Link } from 'react-router-dom';

const capabilities = [
  {
    icon: Database,
    title: 'Start with your data',
    description: 'Explore the solar dataset, check data quality, and prepare a clean export.',
    to: '/dataset',
    link: 'Explore the dataset',
  },
  {
    icon: Gauge,
    title: 'Build a better forecast',
    description: 'Train and compare regression models using solar and environmental inputs.',
    to: '/train',
    link: 'Compare models',
  },
  {
    icon: LineChart,
    title: 'Understand every result',
    description: 'Review predictions, model performance, and the factors behind output.',
    to: '/performance',
    link: 'View analytics',
  },
];

export default function LandingPage() {
  const heroVideoRef = useRef(null);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return undefined;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPlayback = () => {
      if (motionPreference.matches) {
        video.pause();
        return;
      }

      video.play().catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Unable to play the solar hero video.', error);
        }
      });
    };

    syncPlayback();
    motionPreference.addEventListener('change', syncPlayback);
    return () => {
      motionPreference.removeEventListener('change', syncPlayback);
      video.pause();
    };
  }, []);

  return (
    <div className="landing-page">
      <section className="landing-hero">
        <video
          ref={heroVideoRef}
          className="landing-hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source src={`${import.meta.env.BASE_URL}solar-hero.mp4`} type="video/mp4" />
        </video>
        <div className="landing-hero-shade" />
        <div className="landing-hero-content">
          <div className="landing-eyebrow"><SunMedium size={15} /> Solar performance intelligence</div>
          <h1>Predict Solar. Optimize Energy.</h1>
          <p>
            An intelligent machine learning platform designed to analyze environmental
            conditions and predict solar panel power performance.
          </p>
          <div className="landing-actions">
            <Link to="/predict" className="landing-button landing-button-primary">
              Make a prediction <ArrowUpRight size={17} />
            </Link>
            <Link to="/dashboard" className="landing-button landing-button-quiet">
              Explore dashboard <ArrowRight size={16} />
            </Link>
          </div>
          <div className="landing-hero-note">
            <span className="landing-status-dot" />
            Data-informed insights for solar energy
          </div>
        </div>
      </section>

      <section className="landing-proof" aria-label="Platform capabilities">
        <div className="landing-proof-item">
          <span className="landing-proof-value">3</span>
          <span><strong>Models to compare</strong><small>Linear, tree &amp; forest methods</small></span>
        </div>
        <div className="landing-proof-item">
          <span className="landing-proof-value"><SunMedium size={25} /></span>
          <span><strong>Solar-focused inputs</strong><small>Environmental &amp; operating data</small></span>
        </div>
        <div className="landing-proof-item">
          <span className="landing-proof-value"><LineChart size={23} /></span>
          <span><strong>Insightful analytics</strong><small>From model metrics to prediction history</small></span>
        </div>
      </section>

      <section className="landing-capabilities">
        <div className="landing-section-heading">
          <div>
            <span className="landing-kicker">A clearer energy picture</span>
            <h2>From sunlight to a sharper forecast.</h2>
          </div>
          <p>Everything you need to explore solar performance and make informed predictions.</p>
        </div>
        <div className="landing-capability-grid">
          {capabilities.map(({ icon: Icon, title, description, to, link }, index) => (
            <article className="landing-capability" key={title}>
              <div className="landing-capability-top">
                <span className="landing-capability-icon"><Icon size={20} /></span>
                <span className="landing-capability-index">0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <Link to={to} className="landing-text-link">{link}<ArrowRight size={15} /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-workflow">
        <div className="landing-workflow-image">
          <img
            src={`${import.meta.env.BASE_URL}solar-home-daily-use.jpeg`}
            alt="A solar-powered home with rooftop panels, home batteries, and an electric vehicle"
            loading="lazy"
          />
          <span className="landing-image-label"><SunMedium size={15} /> Solar energy for everyday use</span>
        </div>
        <div className="landing-workflow-copy">
          <span className="landing-kicker">The solar prediction workflow</span>
          <h2>Good decisions start with understanding the data.</h2>
          <p>
            Follow a straightforward path from your dataset to a trained model and a
            practical power-output estimate.
          </p>
          <ol className="landing-steps">
            <li><span>01</span><div><strong>Prepare</strong><small>Inspect your solar data and inputs.</small></div></li>
            <li><span>02</span><div><strong>Train</strong><small>Compare models against real metrics.</small></div></li>
            <li><span>03</span><div><strong>Predict</strong><small>Estimate output and explore performance.</small></div></li>
          </ol>
          <Link to="/dataset" className="landing-button landing-button-dark">
            Explore the workflow <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="landing-final-cta">
        <div>
          <span className="landing-kicker">Your next insight is one click away</span>
          <h2>Ready to see what the sun can do?</h2>
        </div>
        <Link to="/predict" className="landing-button landing-button-primary">
          Start a prediction <ArrowUpRight size={17} />
        </Link>
      </section>

      <footer className="landing-footer">
        <span><SunMedium size={16} /> Solar Panel Performance Prediction</span>
        <span>Clean energy. Clearer insights.</span>
      </footer>
    </div>
  );
}
