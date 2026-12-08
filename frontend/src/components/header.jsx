export default function Header({ activeNav, NAV_ITEMS }) {
    return (
        <header className="top-bar">
            <div className="breadcrumb">
                <i className="ti ti-home" aria-hidden="true" />
                <span>›</span>
                <span>{NAV_ITEMS[activeNav].label}</span>
            </div>

            <div className="status-badge">
                <div className="pulse-dot"></div>
                System Online
            </div>
        </header>
    );
}