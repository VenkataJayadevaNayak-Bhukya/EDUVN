
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  CheckCircle2,
  PlayCircle,
  CheckCircle,
  RotateCcw,
} from "lucide-react";

import api from "../services/api";

function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebratedLesson, setCelebratedLesson] = useState("");
  const [error, setError] = useState("");
  const [progressError, setProgressError] = useState("");
  const [issuingCertificate, setIssuingCertificate] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function fetchCourseAndProgress() {
      try {
        setLoading(true);
        setError("");
        setProgressError("");

        const response = await api.get(`/courses/${id}`);
        const courseData = response.data.course || response.data;

        if (!isActive) return;

        setCourse(courseData);

        try {
          const progressResponse = await api.get(`/progress/${id}`);
          const progressData = progressResponse.data;

          if (isActive) {
            setProgress(progressData);

            const resumeIndex = (courseData.lessons || []).findIndex(
              (lesson) => lesson._id === progressData.lastLessonId
            );

            setActiveLessonIndex(resumeIndex >= 0 ? resumeIndex : 0);
          }
        } catch (progressErr) {
          if (isActive) {
            setProgressError(
              progressErr.response?.data?.message ||
                "Unable to load learning progress."
            );
          }
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message ||
              "Unable to load this course. It may not exist or may no longer be published."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchCourseAndProgress();

    return () => {
      isActive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="course-details-loading">
        Loading course...
      </div>
    );
  }

  if (error || !course) {
    return (
      <main className="course-details-page">
        <button
          className="course-back-button"
          type="button"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="course-details-error" role="alert">
          {error || "Course not found."}
        </div>
      </main>
    );
  }

  const lessons = course.lessons || [];
  const activeLesson = lessons[activeLessonIndex];
  const completedLessonIds = progress?.completedLessonIds || [];

  function isLessonCompleted(lessonId) {
    return completedLessonIds.some(
      (completedId) => String(completedId) === String(lessonId)
    );
  }

  async function selectLesson(index) {
    setActiveLessonIndex(index);
    setProgressError("");

    const lesson = lessons[index];

    if (!lesson?._id) return;

    try {
      const response = await api.put(
        `/progress/${id}/lessons/${lesson._id}/last-viewed`
      );

      setProgress((current) => ({
        ...current,
        lastLessonId: response.data.lastLessonId,
      }));
    } catch (err) {
      setProgressError(
        err.response?.data?.message ||
          "Unable to save your last viewed lesson."
      );
    }
  }

  function goToPreviousLesson() {
    if (activeLessonIndex > 0) {
      selectLesson(activeLessonIndex - 1);
    }
  }

  function goToNextLesson() {
    if (activeLessonIndex < lessons.length - 1) {
      selectLesson(activeLessonIndex + 1);
    }
  }


  async function markLessonCompleted() {
    if (!activeLesson?._id || completing) return;

    try {
      setCompleting(true);
      setProgressError("");

      const response = await api.post(
        `/progress/${id}/lessons/${activeLesson._id}/complete`
      );

      setProgress((current) => ({
        ...current,
        ...response.data,
        courseId: id,
      }));

      setCelebratedLesson(activeLesson.title);
      setShowCelebration(true);
    } catch (err) {
      setProgressError(
        err.response?.data?.message ||
          "Unable to mark this lesson as completed."
      );
    } finally {
      setCompleting(false);
    }
  }


  async function handleResetLesson() {
    if (!activeLesson?._id || resetting) return;

    const confirmed = window.confirm(
      `Reset "${activeLesson.title}"?\n\nOnly this lesson's completion status will be cleared. Other completed lessons will remain unchanged.`
    );

    if (!confirmed) return;

    try {
      setResetting(true);
      setProgressError("");

      const response = await api.delete(
        `/progress/${id}/lessons/${activeLesson._id}/reset`
      );

      setProgress((current) => ({
        ...current,
        ...response.data,
        courseId: id,
      }));
    } catch (err) {
      setProgressError(
        err.response?.data?.message ||
          "Unable to reset this lesson."
      );
    } finally {
      setResetting(false);
    }
  }

  async function handleResetProgress() {
    const confirmed = window.confirm(
      "Are you sure you want to reset your progress for this course?\n\nAll completed lessons and your saved lesson position will be cleared. This action cannot be undone."
    );

    if (!confirmed || resetting) return;

    try {
      setResetting(true);
      setProgressError("");

      const response = await api.delete(`/progress/${id}/reset`);

      setProgress({
        courseId: id,
        totalLessons: response.data.totalLessons,
        completedLessons: 0,
        completionPercentage: 0,
        completedLessonIds: [],
        lastLessonId: null,
      });

      setActiveLessonIndex(0);
    } catch (err) {
      setProgressError(
        err.response?.data?.message ||
          "Unable to reset course progress."
      );
    } finally {
      setResetting(false);
    }
  }

  const completionPercentage =
    progress?.completionPercentage || 0;

  return (
    <main className="course-details-page">
      <header className="course-details-header">
        <Link to="/dashboard" className="course-back-button">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="course-details-brand">
          <GraduationCap size={24} />
          <span>EduVN</span>
        </div>
      </header>

      <section className="course-hero">
        <div className="course-hero-icon">
          <BookOpen size={34} />
        </div>

        <p className="course-details-eyebrow">
          COURSE OVERVIEW
        </p>

        <h1>{course.title}</h1>

        <p className="course-hero-description">
          {course.description || "Start learning with this course."}
        </p>

        <div className="course-meta">
          <span>
            <BookOpen size={16} />
            {lessons.length} lessons
          </span>

          <span>
            <GraduationCap size={16} />
            {course.level || "Beginner"}
          </span>

          <span>
            <Clock size={16} />
            {lessons.reduce(
              (total, lesson) =>
                total + (Number(lesson.duration) || 0),
              0
            )}{" "}
            minutes total
          </span>
        </div>
      </section>

      {/* Course Progress */}
      <section
        style={{
          background: "var(--card-bg, #ffffff)",
          borderRadius: "14px",
          padding: "20px",
          margin: "20px 0",
          border: "1px solid var(--border-color, #e5e7eb)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "12px",
            flexWrap: "wrap",
          }}
        >
          <strong>Your Learning Progress</strong>
          <strong>{completionPercentage}% completed</strong>
        </div>

        <div
          style={{
            height: "10px",
            background: "#e5e7eb",
            borderRadius: "20px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${completionPercentage}%`,
              background: "#16a34a",
              borderRadius: "20px",
              transition: "width 0.3s ease",
            }}
          />
        </div>

        <p style={{ marginTop: "10px", marginBottom: 0 }}>
          {progress?.completedLessons || 0} of {lessons.length} lessons completed
        </p>

        <button
          type="button"
          className="reset-progress-button"
          onClick={handleResetProgress}
          disabled={resetting || completing}
        >
          <RotateCcw size={16} />
          {resetting ? "Resetting..." : "Reset Progress"}
        </button>

        {progressError && (
          <p role="alert" style={{ color: "#dc2626", marginTop: "10px" }}>
            {progressError}
          </p>
        )}
      </section>

      <div className="course-learning-layout">
        <aside className="course-lesson-sidebar">
          <div className="lesson-sidebar-heading">
            <div>
              <p>YOUR LEARNING PATH</p>
              <h2>Course Lessons</h2>
            </div>

            <span>{lessons.length}</span>
          </div>

          {lessons.length === 0 ? (
            <p className="no-lessons-message">
              No lessons have been added to this course yet.
            </p>
          ) : (
            <div className="course-lesson-list">
              {lessons.map((lesson, index) => {
                const completed = isLessonCompleted(lesson._id);

                return (
                  <button
                    key={lesson._id || index}
                    type="button"
                    className={`course-lesson-item ${
                      activeLessonIndex === index ? "active" : ""
                    }`}
                    onClick={() => selectLesson(index)}
                  >
                    <span className="lesson-item-number">
                      {completed ? (
                        <CheckCircle size={20} color="#16a34a" />
                      ) : activeLessonIndex === index ? (
                        <PlayCircle size={20} />
                      ) : (
                        index + 1
                      )}
                    </span>

                    <span className="lesson-item-content">
                      <strong>{lesson.title}</strong>
                      <small>
                        <Clock size={13} />
                        {lesson.duration || 0} min
                      </small>
                    </span>

                    {completed && (
                      <CheckCircle2 size={17} color="#16a34a" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        <section className="course-lesson-viewer">
          {showCelebration && (
            <div className="lesson-celebration-overlay">
              <div className="lesson-celebration-card">
                <div className="celebration-icon">ðŸŽ‰</div>

                <h2>Lesson Completed!</h2>

                <p>
                  Great work! You completed:
                </p>

                <strong>{celebratedLesson}</strong>

                <p className="celebration-message">
                  Keep learning. Every lesson brings you closer to your goal!
                </p>

                <div className="celebration-actions">
                  <button
                    type="button"
                    onClick={() => setShowCelebration(false)}
                  >
                    Continue Learning
                  </button>

                  {activeLessonIndex < lessons.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowCelebration(false);
                        selectLesson(activeLessonIndex + 1);
                      }}
                    >
                      Next Lesson â†’
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeLesson ? (
            <>
              <div className="lesson-viewer-top">
                <span>LESSON {activeLessonIndex + 1}</span>
                <span>{activeLesson.duration || 0} minutes</span>
              </div>

              <h2>{activeLesson.title}</h2>

              <div className="lesson-content">
                {activeLesson.content?.trim() ? (
                  activeLesson.content
                ) : (
                  <p>Lesson content has not been added yet.</p>
                )}
              </div>

              <button
                type="button"
                onClick={markLessonCompleted}
                disabled={
                  completing ||
                  resetting ||
                  isLessonCompleted(activeLesson._id)
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "12px 20px",
                  marginTop: "20px",
                  border: "none",
                  borderRadius: "8px",
                  background: isLessonCompleted(activeLesson._id)
                    ? "#dcfce7"
                    : "#16a34a",
                  color: isLessonCompleted(activeLesson._id)
                    ? "#166534"
                    : "#ffffff",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                <CheckCircle size={18} />
                {completing
                  ? "Saving progress..."
                  : isLessonCompleted(activeLesson._id)
                    ? "Lesson Completed"
                    : "Mark as Completed"}
              </button>

              <button
                  type="button"
                  onClick={handleResetLesson}
                  disabled={
                    resetting ||
                    completing ||
                    !isLessonCompleted(activeLesson._id)
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    padding: "12px 20px",
                    marginTop: "12px",
                    border: "1px solid #dc2626",
                    borderRadius: "8px",
                    background: "#ffffff",
                    color: "#dc2626",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  <RotateCcw size={18} />
                  {resetting ? "Resetting..." : "Reset This Lesson"}
              </button>

              <div className="lesson-navigation">
                <button
                  type="button"
                  className="lesson-nav-button previous"
                  onClick={goToPreviousLesson}
                  disabled={activeLessonIndex === 0}
                >
                  <ArrowLeft size={17} />
                  Previous
                </button>

                <span>
                  {activeLessonIndex + 1} of {lessons.length}
                </span>

                <button
                  type="button"
                  className="lesson-nav-button next"
                  onClick={goToNextLesson}
                  disabled={activeLessonIndex === lessons.length - 1}
                >
                  Next
                  <ArrowRight size={17} />
                </button>
              </div>
            </>
          ) : (
            <div className="lesson-empty-viewer">
              <BookOpen size={42} />
              <h2>Ready to start learning?</h2>
              <p>
                Lessons will appear here when they are added to this course.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default CourseDetails;
