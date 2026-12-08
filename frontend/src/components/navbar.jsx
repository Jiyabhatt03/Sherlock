export default function Navbar({ title }) {
    return (
        <>

            {/* Top Bar */}
            <div className="top-bar">
                <div className="breadcrumb">
                    <i className="ti ti-home"></i>
                    <span>›</span>
                    <span>{title}</span>
                </div>

                <div className="status-badge">
                    <div className="pulse-dot"></div>
                    System Online
                </div>
            </div>


            {/* Hero Section */}
            <section className="hero">

                <div className="hero-tag">
                    POWERED BY AI
                </div>

                <h1>
                    Sherlock AI
                </h1>

                <p>
                    Investigate. Analyze. Protect.
                </p>

            </section>
        </>
    );
}