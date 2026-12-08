export default function Footer() {
    return (
        <footer className="footer">

            <div className="footer-left">
                <div className="footer-logo">
                    <i className="ti ti-shield-lock"></i>
                    Sherlock AI
                </div>

                <p className="footer-text">
                    AI-powered crime intelligence system for detecting scams,
                    analyzing digital evidence and protecting users.
                </p>
            </div>


            <div className="footer-center">

                <div className="footer-link">
                    <i className="ti ti-file-search"></i>
                    Analyze Evidence
                </div>

                <div className="footer-link">
                    <i className="ti ti-spy"></i>
                    Consult Sherlock
                </div>

            </div>


            <div className="footer-right">

                <div className="footer-status">
                    <span className="pulse-dot"></span>
                    Secure System Online
                </div>


                <div className="footer-version">
                    Sherlock v1.0
                </div>

            </div>


        </footer>
    );
}