export default function PostElement(props) {
    const { post, deletePostFunc } = props;

    const handleDeleteClick = () => {
        deletePostFunc(post.firebaseKey);
    };

    const formattedDate = post.date
        ? new Date(post.date).toLocaleDateString()
        : 'No date';

    return (
        <article className="card">
            <div className="card-top">
                <h2 className="card-title">
                    {post.course + ' - ' + post.title}
                </h2>
                <span className="pill">
                    {post.active ? "Active" : "Inactive"}
                </span>
            </div>

            <p className="card-meta">
                {"Posted: " + formattedDate + " • Contact: " + post.contact}
            </p>

            <p className="card-text">
                {post.desc}
            </p>

            <div className="card-actions">
                {post.active && (
                    <button
                        onClick={handleDeleteClick}
                        className="btn btn-ghost btn-small"
                        type="button"
                    >
                        Delete
                    </button>
                )}
            </div>
        </article>
    );
}