import { Link } from 'react-router-dom';
import PostElement from './PostElement.jsx';

export default function MyPosts(props) {
    const { myPostsArray, deletePostFunc } = props;

    console.log('myPostsArray:', myPostsArray);

    const activePosts = myPostsArray.filter((post) => post.active === true);
    const inactivePosts = myPostsArray.filter((post) => post.active !== true);

    const allPosts = [...activePosts, ...inactivePosts];
    const mapped = allPosts.map((post) => (
                            <PostElement
                                key={post.firebaseKey}
                                post={post}
                                deletePostFunc={() => deletePostFunc(post.firebaseKey)}
                            />
                        ))
    return (
        <main id="main" className="page">
            <div className="container">
                <header className="page-head">
                    <h1 className="page-title">My Posts</h1>
                    <p className="page-subtitle">Manage your listings</p>
                </header>

                <section className="cards" aria-label="My listings">
                    {allPosts.length === 0 ? (
                        <article className="card card-empty">
                            <h2 className="card-title">No listings yet</h2>
                            <p className="card-text">Create a new post to recruit teammates.</p>
                            <Link to="/post" className="btn btn-primary btn-small">
                                Post a Listing
                            </Link>
                        </article>
                    ) : (
                        mapped
                    )}
                </section>
            </div>
        </main>
    );
}