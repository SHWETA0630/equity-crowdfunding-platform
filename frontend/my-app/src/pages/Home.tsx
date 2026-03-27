import { useNavigate } from "react-router-dom";

/*
Home Component

This is the landing page of the website.
It introduces the platform and encourages users
to explore available investment campaigns.
*/

function Home() {

  const navigate = useNavigate();

  return (

    <>

      {/* ------------------------------------------------ */}
      {/* HERO SECTION */}
      {/* Main introduction of the platform */}
      {/* ------------------------------------------------ */}

      <div className="hero-section">

        <div className="container">

          <div className="row align-items-center">

            {/* Left Side Text */}

            <div className="col-md-6">

              <h1 className="hero-title">
                Invest in the Future of Startups
              </h1>

              <p className="hero-text mt-3">

                EquityCrowd is an equity crowdfunding platform where investors
                can discover innovative startups and support them by investing
                in their growth journey.

              </p>

              <p>

                Fundraisers can launch campaigns and raise capital while
                investors participate in exciting new business opportunities.

              </p>

              <button
                className="btn btn-primary btn-lg mt-4 px-5 pulse-glow"
                onClick={() => navigate("/campaigns")}
              >
                <i className="bi bi-rocket-takeoff me-2"></i>
                Explore Campaigns Now
              </button>

            </div>

            {/* Right Side Image */}

            <div className="col-md-6">
              <div className="hero-image-container fade-in-up">
                <img
                  src="https://images.unsplash.com/photo-1556745757-8d76bdb6984b"
                  alt="Crowdfunding Platform"
                  className="img-fluid rounded-4 shadow-lg"
                />
              </div>
            </div>

          </div>

        </div>

      </div>


      {/* ------------------------------------------------ */}
      {/* INSPIRATIONAL QUOTE */}
      {/* ------------------------------------------------ */}

      <div className="container text-center mt-5">

        <blockquote className="blockquote">

          <p className="fs-4 fst-italic">

            "Great businesses start with great ideas —
            crowdfunding gives everyone the power to invest in them."

          </p>

        </blockquote>

      </div>


      {/* ------------------------------------------------ */}
      {/* HOW THE PLATFORM WORKS */}
      {/* ------------------------------------------------ */}

      <div className="container mt-5">

        <h2 className="text-center mb-4">
          How EquityCrowd Works
        </h2>

        <div className="row text-center">

          <div className="col-md-4">

            <img
              src="https://images.unsplash.com/photo-1554224155-6726b3ff858f"
              className="img-fluid rounded mb-3"
              alt="Discover Startups"
            />

            <h5>Discover Startups</h5>

            <p>

              Investors explore innovative campaigns created by
              entrepreneurs looking to raise capital.

            </p>

          </div>

          <div className="col-md-4">

            <img
              src="https://images.unsplash.com/photo-1551836022-d5d88e9218df"
              className="img-fluid rounded mb-3"
              alt="Invest"
            />

            <h5>Invest & Support</h5>

            <p>

              Investors contribute funds to campaigns and receive
              equity shares based on their investment.

            </p>

          </div>

          <div className="col-md-4">

            <img
              src="https://images.unsplash.com/photo-1559136555-9303baea8ebd"
              className="img-fluid rounded mb-3"
              alt="Grow Together"
            />

            <h5>Grow Together</h5>

            <p>

              As the startup grows, investors become stakeholders
              and share in the company's success.

            </p>

          </div>

        </div>

      </div>


      {/* ------------------------------------------------ */}
      {/* WHO IS THIS PLATFORM FOR */}
      {/* ------------------------------------------------ */}

      <div className="container mt-5">

        <h2 className="text-center mb-4">
          Who Is EquityCrowd For?
        </h2>

        <div className="row g-4">

          <div className="col-lg-6">

            <div className="card dashboard-card card-blue p-5 text-center fade-in-up">

              <i className="bi bi-graph-up-arrow fs-1 text-primary mb-3"></i>
              <h4 className="fw-bold">For Investors</h4>

              <p className="lead">

                Discover promising startups and diversify your investment portfolio by supporting innovative businesses in their early stages.

              </p>

            </div>

          </div>

          <div className="col-lg-6">

            <div className="card dashboard-card card-green p-5 text-center fade-in-up" style={{animationDelay: '0.2s'}}>

              <i className="bi bi-lightning-charge fs-1 text-success mb-3"></i>
              <h4 className="fw-bold">For Fundraisers</h4>

              <p className="lead">

                Launch campaigns to raise funds, connect with investors and accelerate your startup growth.

              </p>

            </div>

          </div>

        </div>

      </div>


      {/* ------------------------------------------------ */}
      {/* FINAL CALL TO ACTION */}
      {/* ------------------------------------------------ */}

      <div className="container text-center mt-5 mb-5">

        <h3>
          Ready to start investing?
        </h3>

        <p>

          Explore active campaigns and become part of the next big innovation.

        </p>

        <button
          className="btn btn-success btn-lg px-4"
          onClick={() => navigate("/campaigns")}
        >
          Browse Campaigns
        </button>

      </div>


      {/* ------------------------------------------------ */}
      {/* FOOTER */}
      {/* ------------------------------------------------ */}

      <footer className="mt-5 pt-5 pb-4" style={{background: 'linear-gradient(135deg, #0c2147 0%, #6388c2 100%)', color: 'white'}}>
        <div className="container">
          <div className="row">
            <div className="col-md-6">
              <h5 className="fw-bold mb-3">EquityCrowd</h5>
              <p className="opacity-75 mb-0">
                Democratizing equity investment in startups.
              </p>
            </div>
            <div className="col-md-3">
              <h6 className="fw-bold mb-3">Platform</h6>
              <ul className="list-unstyled">
                <li><a href="/" className="text-white-50 text-decoration-none">Home</a></li>
                <li><a href="/campaigns" className="text-white-50 text-decoration-none">Campaigns</a></li>
                <li><a href="/login" className="text-white-50 text-decoration-none">Login</a></li>
              </ul>
            </div>
            <div className="col-md-3">
              <h6 className="fw-bold mb-3">Company</h6>
              <ul className="list-unstyled">
                <li><a href="#" className="text-white-50 text-decoration-none">About</a></li>
                <li><a href="#" className="text-white-50 text-decoration-none">Contact</a></li>
              </ul>
            </div>
          </div>
          <hr className="my-4 opacity-25" />
          <p className="text-center mb-0 opacity-75">
            © 2026 EquityCrowd — All rights reserved.
          </p>
        </div>
      </footer>

    </>

  );

}

export default Home;