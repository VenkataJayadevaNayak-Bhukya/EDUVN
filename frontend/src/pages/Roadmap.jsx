
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  LockKeyhole,
  RefreshCw,
  Target,
  CalendarDays
} from "lucide-react";

import api from "../services/api";
import "./Roadmap.css";

function Roadmap() {
  const navigate = useNavigate();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTask, setUpdatingTask] = useState("");

  async function fetchRoadmap() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/roadmaps");

      const roadmaps = response.data.roadmaps || [];

      const activeRoadmap =
        roadmaps.find((item) => item.status === "active") ||
        roadmaps.find((item) => item.track === "Software Development");

      setRoadmap(activeRoadmap || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your learning roadmap."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRoadmap();
  }, []);

  async function completeTask(taskId) {
    if (!roadmap) return;

    try {
      setUpdatingTask(taskId);
      setError("");

      const response = await api.patch(
        `/roadmaps/${roadmap._id}/tasks/${taskId}/complete`
      );

      setRoadmap(response.data.roadmap);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to complete this task."
      );
    } finally {
      setUpdatingTask("");
    }
  }

  function isTaskLocked(task) {
    return task.prerequisites?.some((prerequisite) => {
      return !roadmap.tasks.some(
        (item) =>
          item.topic === prerequisite &&
          item.status === "completed"
      );
    });
  }

  const completedCount =
    roadmap?.tasks.filter(
      (task) => task.status === "completed"
    ).length || 0;

  const totalTasks = roadmap?.tasks.length || 0;

  const groupedTasks = roadmap
    ? roadmap.tasks.reduce((groups, task) => {
        const day = task.dayNumber;

        if (!groups[day]) {
          groups[day] = [];
        }

        groups[day].push(task);
        return groups;
      }, {})
    : {};

  if (loading) {
    return (
      <div className="roadmap-page roadmap-message">
        <RefreshCw className="roadmap-spin" />
        <p>Loading your learning roadmap...</p>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="roadmap-page roadmap-message">
        <BookOpen size={42} />
        <h2>No learning roadmap found</h2>
        <p>
          Generate your Software Development roadmap to begin.
        </p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="roadmap-page">
      <header className="roadmap-header">
        <button
          className="roadmap-back"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <button
          className="roadmap-refresh"
          onClick={fetchRoadmap}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      <section className="roadmap-hero">
        <div>
          <span className="roadmap-eyebrow">
            YOUR PERSONALIZED LEARNING PATH
          </span>

          <h1>{roadmap.title}</h1>

          <p>{roadmap.description}</p>

          <div className="roadmap-meta">
            <span>
              <CalendarDays size={16} />
              {totalTasks} learning tasks
            </span>

            <span>
              <Clock size={16} />
              120-minute daily target
            </span>

            <span>
              <Target size={16} />
              {roadmap.startingLevel}
            </span>
          </div>
        </div>
      </section>

      <section className="roadmap-progress-card">
        <div className="roadmap-progress-heading">
          <div>
            <span>OVERALL PROGRESS</span>
            <h2>{roadmap.progressPercentage}% completed</h2>
          </div>

          <div className="roadmap-progress-icon">
            <Target size={25} />
          </div>
        </div>

        <div
          className="roadmap-progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={roadmap.progressPercentage}
          aria-label="Roadmap completion"
        >
          <div
            className="roadmap-progress-fill"
            style={{
              width: `${roadmap.progressPercentage}%`
            }}
          />
        </div>

        <p>
          {completedCount} of {totalTasks} tasks completed
        </p>
      </section>

      {error && (
        <div className="roadmap-error" role="alert">
          {error}
        </div>
      )}

      <section className="roadmap-section">
        <div className="roadmap-section-heading">
          <div>
            <span>YOUR STUDY PLAN</span>
            <h2>Daily Learning Schedule</h2>
          </div>
        </div>

        {Object.entries(groupedTasks).map(([day, tasks]) => (
          <article className="roadmap-day-card" key={day}>
            <div className="roadmap-day-heading">
              <div className="roadmap-day-number">
                DAY {day}
              </div>

              <span>
                {tasks.reduce(
                  (sum, task) => sum + task.durationMinutes,
                  0
                )}{" "}
                minutes
              </span>
            </div>

            <div className="roadmap-task-list">
              {tasks.map((task) => {
                const locked =
                  task.status !== "completed" &&
                  isTaskLocked(task);

                const completed =
                  task.status === "completed";

                const busy = updatingTask === task._id;

                return (
                  <div
                    className={`roadmap-task ${
                      completed ? "task-completed" : ""
                    }`}
                    key={task._id}
                  >
                    <div className="roadmap-task-icon">
                      {completed ? (
                        <CheckCircle2 size={23} />
                      ) : locked ? (
                        <LockKeyhole size={22} />
                      ) : (
                        <Circle size={23} />
                      )}
                    </div>

                    <div className="roadmap-task-content">
                      <div className="roadmap-task-topline">
                        <span className="roadmap-task-type">
                          {task.activityType}
                        </span>

                        <span className="roadmap-task-duration">
                          <Clock size={14} />
                          {task.durationMinutes} min
                        </span>
                      </div>

                      <h3>{task.title}</h3>

                      <p>{task.description}</p>

                      {locked && (
                        <small className="roadmap-locked-message">
                          Complete: {task.prerequisites.join(", ")}
                        </small>
                      )}

                      {completed && (
                        <small className="roadmap-completed-message">
                          Task completed
                        </small>
                      )}

                      {!completed && (
                        <button
                          className="roadmap-complete-button"
                          disabled={locked || busy}
                          onClick={() => completeTask(task._id)}
                        >
                          {busy
                            ? "Saving..."
                            : locked
                              ? "Locked"
                              : "Mark as completed"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export default Roadmap;
