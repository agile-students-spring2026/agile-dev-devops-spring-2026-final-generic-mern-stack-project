import "./ProjectInfo.css";
import projectImg from "./assets/projectIcon.png";
import { useNavigate } from "react-router-dom";

function ProjectInfo() {
  const navigate = useNavigate();
  const project = {
    name: "My Project",
    lastUpdated: "03/30/2026",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum euismod non lacus vel congue. Lorem ipsum dolor sit amet, consectetur.",
    genre: "Action",
    tags: ["Horror", "2D"],
    status: "PUBLISHED",
  };
  const devLogs = [
  {
    id: 23413,
    author: "@teammember",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum euismod non lacus vel congue. Lorem ipsum dolor sit amet, consectetur.",
  },
];
  const feedback = {
  title: "Form Title",
  status: "Ongoing",
  responses: 45,
};
  return (
    <div className="container">
      <nav className="nav">
        <div className="logo">[ LOGO ]</div>
      </nav>

      <div className="layout">
        <main className="projMain">
          <div className="projectPage">
            <button className="backButton" onClick={() => navigate("/devdash")}>
              Back
            </button>

            <div className="projHeader">
              <div className="headerText">
                <p className="welcome">Welcome to</p>
                <h1>{project.name}</h1>
                <p className="lastUpdated">Last updated: {project.lastUpdated}</p>
              </div>

              <img src={projectImg} alt="Project Icon" className="projIcon" />
            </div>

            <section className="projectSection">
              <h2>Project Info</h2>
              <p>
                <strong>Description:</strong> {project.description}
              </p>

              <p>
                <strong>Genre:</strong> {project.genre}
              </p>

              <p>
                <strong>Tag:</strong> {project.tags.join(", ")}
              </p>

              <p>
                <strong>Status:</strong> {project.status}
              </p>

              <button className="plainButton" onClick={() => navigate("/editProjectInfo")}>Edit project info</button>
              <button className="plainButton">Delete Project</button>
            </section>

            <section className="projectSection">
              <h2>Developer Logs</h2>
              <div className="logSection">
                {devLogs.map((log) => (
                  <div key={log.id} className="logSection">
                    <p className="logNum">
                      <strong>Dev Log</strong> #{log.id}
                    </p>
                    <p className="logAuthor">
                      <strong>Submitted by:</strong> {log.author}
                    </p>
                    <p>{log.content}</p>
                  </div>
                ))}
              </div>

              <button
                className="plainButton"
                onClick={() => navigate("/devlog")}
              >
                Create New Developer Log
              </button>
            </section>

            <section className="projectSection">
              <h2>Feedback</h2>
              <div className="feedbackSection">
                <div className="formTitle">{feedback.title}</div>

                <div className="formStats">
                  <span>Status: {feedback.status}</span>
                  <span>Responses: {feedback.responses}</span>
                </div>

                <div className="feedbackActions">
                  <button>Close</button>
                  <button>View Responses</button>
                </div>
              </div>

              <button className="plainButton" onClick={() => navigate("/createNewFeedback")}>Create New Form</button>
            </section>
          </div>
        </main>
      </div>

    </div>
  );
}

export default ProjectInfo;