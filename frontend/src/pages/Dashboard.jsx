
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BookOpen,
  Bot,
  CalendarDays,
  FileText,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  GraduationCap,
  Bell,
  Search,
  Clock,
  Target,
  Flame,
  ArrowRight,
  PlayCircle,
  Route,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [courseProgress, setCourseProgress] = useState({});
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [courseError, setCourseError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function fetchDashboardData() {
      try {
        setLoadingCourses(true);
        setLoadingProgress(true);
        setCourseError("");
        setCourseProgress({});

        const response = await api.get("/courses");
        const courseList = response.data.courses || [];

        if (!isActive) return;

        setCourses(courseList);
        setLoadingCourses(false);

        if (courseList.length === 0) {
          setCourseProgress({});
          return;
        }

        const progressResults = await Promise.allSettled(
          courseList.map((course) =>
            api.get(`/progress/${course._id}`)
          )
        );

        if (!isActive) return;

        const progressMap = {};

        progressResults.forEach((result, index) => {
          if (result.status === "fulfilled") {
            const courseId = courseList[index]._id;
            const data =
              result.value.data.progress || result.value.data;

            progressMap[courseId] = data;
          }
        });

        setCourseProgress(progressMap);
      } catch (error) {
        if (isActive) {
          setCourseError(
            error.response?.data?.message ||
              "Unable to load courses. Please try again."
          );
        }
      } finally {
        if (isActive) {
          setLoadingCourses(false);
          setLoadingProgress(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      isActive = false;
    };
  }, []);

  const completedLessonsTotal = Object.values(courseProgress).reduce(
    (total, progress) =>
      total + (Number(progress?.completedLessons) || 0),
    0
  );

  // Open the course. CourseDetails restores lastLessonId automatically.
  function continueLearning(courseId) {
    navigate(`/courses/${courseId}`);
  }

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Learning", icon: BookOpen },
    { name: "Learning Roadmap", icon: Route },
    { name: "AI Tutor", icon: Bot },
    { name: "Study Planner", icon: CalendarDays },
    { name: "My Notes", icon: FileText },
    { name: "Analytics", icon: ChartNoAxesCombined },

    ...(user?.role === "admin"
      ? [{ name: "Course Management", icon: GraduationCap }]
      : []),
  ];

  const courseColors = ["blue", "purple", "green"];

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <span>EduVN</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {navigation.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`sidebar-link ${
                  index === 0 ? "active" : ""
                }`}
                type="button"
               onClick={() => {
                  if (item.name === "Course Management") {
                    navigate("/admin/courses");
                  } else if (item.name === "Learning Roadmap") {
                    navigate("/roadmap");
                  }
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="sidebar-link" type="button">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button
            className="sidebar-link logout-link"
            onClick={logout}
            type="button"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>

            <div>
              <strong>{user?.name}</strong>
              <small>
                {user?.role === "admin"
                  ? "Administrator"
                  : "Student Account"}
              </small>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="header-date">YOUR LEARNING SPACE</p>
            <h2>Dashboard</h2>
          </div>

          <div className="header-actions">
            <button className="icon-button" type="button">
              <Search size={19} />
            </button>

            <button className="icon-button" type="button">
              <Bell size={19} />
            </button>

            <div className="header-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <p className="welcome-eyebrow">WELCOME BACK</p>

            <h1>Hello, {user?.name || "Student"}! 👋</h1>

            <p>
              Every day is an opportunity to learn something new.
              Let's continue your journey.
            </p>

            <button
              className="welcome-button"
              type="button"
              onClick={() => {
                document.querySelector(".courses-section")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              Explore Learning <ArrowRight size={17} />
            </button>
          </div>

          <div className="welcome-decoration">
            <GraduationCap size={100} />
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue-stat">
              <BookOpen size={21} />
            </div>
            <p>Available Courses</p>
            <h2>{loadingCourses ? "..." : courses.length}</h2>
            <small>Courses in EduVN</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple-stat">
              <Clock size={21} />
            </div>
            <p>Learning Hours</p>
            <h2>--</h2>
            <small>Tracking coming soon</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green-stat">
              <Target size={21} />
            </div>
            <p>Completed Lessons</p>
            <h2>
              {loadingProgress ? "..." : completedLessonsTotal}
            </h2>
            <small>Total completed across courses</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange-stat">
              <Flame size={21} />
            </div>
            <p>Learning Streak</p>
            <h2>--</h2>
            <small>Tracking coming soon</small>
          </div>
        </section>

        <section className="courses-section">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">YOUR EDUCATION</p>
              <h2>Explore Courses</h2>
            </div>

            <button
              className="view-all"
              type="button"
              onClick={() => {
                document.querySelector(".courses-grid")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              View all <ArrowRight size={16} />
            </button>
          </div>

          {loadingCourses && <p>Loading courses from EduVN...</p>}

          {!loadingCourses && courseError && (
            <p role="alert">{courseError}</p>
          )}

          {!loadingCourses && !courseError && courses.length === 0 && (
            <p>No courses are available yet.</p>
          )}

          {!loadingCourses && !courseError && courses.length > 0 && (
            <div className="courses-grid">
              {courses.map((course, index) => {
                const color = courseColors[index % courseColors.length];
                const lessonCount = course.lessons?.length || 0;
                const progress = courseProgress[course._id];

                const completedCount =
                  Number(progress?.completedLessons) || 0;

                const rawPercentage =
                  Number(progress?.completionPercentage) || 0;

                const percentage = Math.min(
                  100,
                  Math.max(0, rawPercentage)
                );

                const hasStarted =
                  Boolean(progress?.lastLessonId) ||
                  completedCount > 0;

                return (
                  <article
                    className="course-card"
                    key={course._id}
                    role="link"
                    tabIndex={0}
                    onClick={() => continueLearning(course._id)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        continueLearning(course._id);
                      }
                    }}
                  >
                    <div className={`course-icon ${color}`}>
                      <BookOpen size={25} />
                    </div>

                    <p className="course-category">
                      {course.category}
                    </p>

                    <h3>{course.title}</h3>

                    <p>{course.description}</p>

                    <div className="course-progress-info">
                      <span>Course progress</span>
                      <strong>
                        {loadingProgress ? "..." : `${percentage}%`}
                      </strong>
                    </div>

                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-label={`${course.title} completion`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percentage}
                    >
                      <div
                        className={`progress-fill ${color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="course-footer">
                      <span>
                        {course.level} ·{" "}
                        {loadingProgress
                          ? "Loading progress..."
                          : `${completedCount}/${lessonCount} completed`}
                      </span>

                      <button
                        type="button"
                        aria-label={`View ${course.title}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          continueLearning(course._id);
                        }}
                      >
                        <ArrowRight size={17} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="continue-learning-button"
                      disabled={loadingProgress}
                      onClick={(event) => {
                        event.stopPropagation();
                        continueLearning(course._id);
                      }}
                    >
                      <PlayCircle size={18} />
                      {loadingProgress
                        ? "Loading..."
                        : hasStarted
                          ? "Continue Learning"
                          : "Start Learning"}
                      <ArrowRight size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          EduVN — Learn smarter. Grow faster.
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
