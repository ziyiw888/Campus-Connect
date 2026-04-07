import { Link } from 'react-router-dom';

export default function DisplayedPost(props) {
    const mapped = props.posts.map((item) => (
        <article key={item.firebaseKey} className="card">
            <div className="card-top">
                <h2 className="card-title">{item.course + " - " + item.title}</h2>
            </div>

            <p className="card-meta">{item.role}</p>
            <p className="card-text">{item.desc}</p>

            <div className="card-actions">
                <Link
                    to="/messages"
                    state={{
                        selectedPost: item,
                        targetUserId: item.userId,
                        defaultMessage: "Hi! I’m interested in your project.",
                        suggestedMessages: [
                            "Hi! I’m interested in your project.",
                            "Hi! Are you still looking for teammates?",
                            "Hi! I’d love to learn more about your project and role needs."
                        ]
                    }}
                    className="btn btn-outline btn-small"
                >
                    Message
                </Link>

                <Link
                    to="/messages"
                    state={{
                        selectedPost: item,
                        targetUserId: item.userId,
                        defaultMessage: `Hi! I’m interested in joining your ${item.course} project.`,
                        suggestedMessages: [
                            `Hi! I’m interested in joining your ${item.course} project.`,
                            `Hi! Are you still looking for a ${item.role} teammate?`,
                            "Hi! I saw your listing and would love to learn more about the project."
                        ]
                    }}
                    className="btn btn-primary btn-small"
                >
                    Request to Join
                </Link>
            </div>
        </article>
    ));

    return mapped;
}