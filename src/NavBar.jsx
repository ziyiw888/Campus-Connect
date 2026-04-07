import { NavLink, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';

export default function NavBar({ currentUser }) {
    const navigate = useNavigate();

    const tabs = [
        { id: 'browse', label: 'Browse', icon: 'bi-search' },
        { id: 'post', label: 'Post', icon: 'bi-sticky-fill' },
        { id: 'messages', label: 'Messages', icon: 'bi-chat-fill' },
        { id: 'my-posts', label: 'My Posts', icon: 'bi-stickies-fill' },
        { id: 'discover', label: 'Discover', icon: 'bi-search-heart', requiresAuth: true },
        { id: 'friends', label: 'Friends', icon: 'bi-people-fill' },
    ];

    const visibleTabs = tabs.filter((tab) => {
        return !tab.requiresAuth || currentUser;
    });

    const tabLinks = visibleTabs.map((tab) => {
        return (
            <li key={tab.id} className="nav-item">
                <NavLink
                    className={({ isActive }) => {
                        return 'nav-link cc-tab' + (isActive ? ' active' : '');
                    }}
                    to={'/' + tab.id}
                >
                    <span className={'bi ' + tab.icon} aria-hidden="true" /> {tab.label}
                </NavLink>
            </li>
        );
    });

    function handleSignOut() {
        signOut(auth)
            .then(() => {
                navigate('/');
            })
            .catch((error) => {
                console.log(error);
            });
    }

    return (
        <nav className="cc-navbar">
            <div className="container d-flex justify-content-between align-items-center">
                <NavLink className="cc-brand" to="/">CampusConnect</NavLink>

                <ul className="nav cc-tabs">
                    {tabLinks}

                    {!currentUser && (
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    'nav-link cc-tab' + (isActive ? ' active' : '')
                                }
                                to="/sign-in"
                            >
                                <span className="bi bi-box-arrow-in-right" aria-hidden="true" /> Sign In
                            </NavLink>
                        </li>
                    )}

                    {currentUser && (
                        <li className="nav-item">
                            <button
                                type="button"
                                className="nav-link cc-tab border-0 bg-transparent"
                                onClick={handleSignOut}
                            >
                                <span className="bi bi-box-arrow-right" aria-hidden="true" /> Sign Out
                            </button>
                        </li>
                    )}
                </ul>
            </div>
        </nav>
    );
}