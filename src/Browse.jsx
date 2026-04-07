import { Link } from 'react-router-dom';
import DisplayedPost from './DisplayedPost.jsx';

export default function Browse(props) {
    const active = props.posts.filter((post) => {
        return post.active == true;
    });

    return (
        <main id="main" className="page">
            <div className="container">
                <header className="page-head">
                    <h1 className="page-title">Browse Listings</h1>
                </header>

                <section className="cards" aria-label="Listing results">
                    {props.posts.length === 0 ? (
                        <article className="card card-empty">
                            <h2 className="card-title">No listings yet</h2>
                            <p className="card-text">Create a new post to recruit teammates.</p>
                            <Link to="/post" className="btn btn-primary btn-small">
                                Post a Listing
                            </Link>
                        </article>
                    ) : (
                        <DisplayedPost posts={active} />
                    )}
                </section>
            </div>
        </main>
    );
}