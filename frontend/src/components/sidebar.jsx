export default function Sidebar({
    isDark,
    setIsDark,
    activeNav,
    setActiveNav,
    NAV_ITEMS,
    guestMode,
    user,
    logout
}) {

    return (

        <aside className="sidebar">

            {/* Logo */}

            <div className="logo">

                <div className="logo-icon">
                    <i className="ti ti-shield-lock" />
                </div>

                <div className="logo-name">
                    SHERLOCK
                </div>

            </div>


            {/* Profile */}

            <div className="profile-card">

                <div className="profile-avatar">
                    <i className="ti ti-user-circle" />
                </div>

                <div className="profile-name">
                    {guestMode ? "Guest Detective" : user?.username}
                </div>

                <div className="profile-role">
                    {guestMode ? "Explore Mode" : "Welcome back, Detective"}
                </div>

                {guestMode ? (

                    <div className="profile-status guest">

                        <i className="ti ti-lock" />

                        Limited Access

                    </div>

                ) : (

                    <div className="profile-status online">

                        <i className="ti ti-circle-filled" />

                        Secure Session

                    </div>

                )}

            </div>


            {/* Login / Logout */}

            {guestMode ? (

                <button
                    className="login-btn"
                    onClick={logout}
                >

                    <i className="ti ti-login-2" />

                    Login

                </button>

            ) : (

                <button
                    className="logout-btn"
                    onClick={logout}
                >

                    <i className="ti ti-logout" />

                    Logout

                </button>

            )}


            {/* Navigation */}

            <div className="nav-label">
                Workspace
            </div>

            {NAV_ITEMS.map((item, index) => (

                <div
                    key={item.label}
                    className={`menu-item ${activeNav === index ? "active" : ""}`}
                    onClick={() => setActiveNav(index)}
                >

                    <i className={`ti ${item.icon}`} />

                    <span>{item.label}</span>

                </div>

            ))}


            {/* Theme */}

            <div className="sidebar-footer">

                <button
                    className="theme-btn"
                    onClick={() => setIsDark(!isDark)}
                >

                    <i className={`ti ${isDark ? "ti-sun" : "ti-moon"}`} />

                    <span>
                        {isDark ? "Light Mode" : "Dark Mode"}
                    </span>

                </button>

            </div>

        </aside>

    );

}