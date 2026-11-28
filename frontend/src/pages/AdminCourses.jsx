
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Plus,
  BookOpen,
  Pencil,
  Trash2,
  X,
  GraduationCap,
  RefreshCw,
  Clock,
  FileText,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  description: "",
  category: "",
  level: "Beginner",
  published: true,
  lessons: [],
};

const createEmptyLesson = () => ({
  title: "",
  content: "",
  duration: 0,
});

function AdminCourses() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchCourses() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses/admin/all");
      setCourses(response.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCourses();
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // Add a new lesson
  function addLesson() {
    setForm((previous) => ({
      ...previous,
      lessons: [...previous.lessons, createEmptyLesson()],
    }));
  }

  // Update an existing lesson
  function updateLesson(index, field, value) {
    setForm((previous) => ({
      ...previous,
      lessons: previous.lessons.map((lesson, i) =>
        i === index
          ? { ...lesson, [field]: value }
          : lesson
      ),
    }));
  }

  // Remove a lesson
  function removeLesson(index) {
    setForm((previous) => ({
      ...previous,
      lessons: previous.lessons.filter((_, i) => i !== index),
    }));
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(course) {
    setEditingId(course._id);

    setForm({
      title: course.title || "",
      description: course.description || "",
      category: course.category || "",
      level: course.level || "Beginner",
      published: course.published,
      lessons: (course.lessons || []).map((lesson) => ({
        title: lesson.title || "",
        content: lesson.content || "",
        duration: lesson.duration || 0,
      })),
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Check lesson titles before saving
    const invalidLesson = form.lessons.some(
      (lesson) => !lesson.title.trim()
    );

    if (invalidLesson) {
      setError("Please enter a title for every lesson.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const courseData = {
        ...form,
        lessons: form.lessons.map((lesson) => ({
          title: lesson.title.trim(),
          content: lesson.content,
          duration: Number(lesson.duration) || 0,
        })),
      };

      if (editingId) {
        await api.put(`/courses/${editingId}`, courseData);
        setMessage("Course and lessons updated successfully.");
      } else {
        await api.post("/courses", courseData);
        setMessage("Course and lessons created successfully.");
      }

      closeForm();
      await fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save course."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(course) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/courses/${course._id}`);

      setMessage("Course deleted successfully.");
      await fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete course."
      );
    }
  }

  return (
    <div className="admin-page">

      {/* Header */}
      <header className="admin-header">
        <div className="admin-brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <span>EduVN Admin</span>
        </div>

        <Link to="/dashboard" className="admin-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>
      </header>

      <main className="admin-content">

        {/* Page Heading */}
        <section className="admin-heading">
          <div>
            <p className="admin-eyebrow">ADMINISTRATION</p>
            <h1>Course Management</h1>
            <p>
              Create courses, organize lessons and manage
              your EduVN learning content.
            </p>
            <small>Administrator: {user?.name}</small>
          </div>

          <button
            className="admin-primary-button"
            onClick={openCreateForm}
            type="button"
          >
            <Plus size={18} />
            Create Course
          </button>
        </section>

        {/* Messages */}
        {message && (
          <div className="admin-message success-message">
            {message}
          </div>
        )}

        {error && (
          <div className="admin-message error-message" role="alert">
            {error}
          </div>
        )}

        {/* Summary */}
        <section className="admin-summary">
          <div className="admin-summary-icon">
            <BookOpen size={24} />
          </div>

          <div>
            <span>Total Courses</span>
            <h2>{courses.length}</h2>
          </div>
        </section>

        {/* Create / Edit Course Form */}
        {showForm && (
          <section className="admin-form-card">

            <div className="admin-form-heading">
              <div>
                <p className="admin-eyebrow">
                  {editingId ? "UPDATE COURSE" : "NEW COURSE"}
                </p>

                <h2>
                  {editingId ? "Edit Course" : "Create New Course"}
                </h2>
              </div>

              <button
                className="admin-close-button"
                type="button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="admin-course-form">

              {/* Course Title */}
              <label>
                Course Title

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Java Programming"
                  required
                  maxLength={120}
                />
              </label>

              {/* Description */}
              <label>
                Description

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe what students will learn..."
                  rows={4}
                  required
                  maxLength={2000}
                />
              </label>

              {/* Category and Level */}
              <div className="admin-form-row">

                <label>
                  Category

                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Computer Science"
                    required
                    maxLength={80}
                  />
                </label>

                <label>
                  Course Level

                  <select
                    name="level"
                    value={form.level}
                    onChange={handleChange}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </label>

              </div>

              {/* Publish Option */}
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  name="published"
                  checked={form.published}
                  onChange={handleChange}
                />

                Publish this course
              </label>

              {/* LESSON MANAGEMENT */}
              <section className="lesson-editor">

                <div className="lesson-editor-heading">
                  <div>
                    <p className="admin-eyebrow">COURSE CONTENT</p>
                    <h3>Manage Lessons</h3>
                    <p>
                      Add learning materials to this course.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="admin-secondary-button"
                    onClick={addLesson}
                  >
                    <Plus size={17} />
                    Add Lesson
                  </button>
                </div>

                {form.lessons.length === 0 ? (
                  <div className="lesson-empty-state">
                    <BookOpen size={32} />
                    <p>No lessons added yet.</p>
                    <small>
                      Click Add Lesson to create your first lesson.
                    </small>
                  </div>
                ) : (
                  <div className="lesson-list">

                    {form.lessons.map((lesson, index) => (
                      <article
                        className="lesson-editor-card"
                        key={index}
                      >

                        <div className="lesson-card-heading">
                          <div className="lesson-number">
                            {index + 1}
                          </div>

                          <h4>Lesson {index + 1}</h4>

                          <button
                            type="button"
                            className="lesson-remove-button"
                            onClick={() => removeLesson(index)}
                            aria-label={`Remove lesson ${index + 1}`}
                            title="Remove lesson"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>

                        {/* Lesson Title */}
                        <label>
                          Lesson Title

                          <input
                            value={lesson.title}
                            onChange={(event) =>
                              updateLesson(
                                index,
                                "title",
                                event.target.value
                              )
                            }
                            placeholder="e.g. Introduction to Java"
                            maxLength={150}
                            required
                          />
                        </label>

                        {/* Lesson Content */}
                        <label>
                          Lesson Content

                          <textarea
                            value={lesson.content}
                            onChange={(event) =>
                              updateLesson(
                                index,
                                "content",
                                event.target.value
                              )
                            }
                            placeholder="Enter lesson explanation or learning material..."
                            rows={5}
                          />
                        </label>

                        {/* Lesson Duration */}
                        <label>
                          <span className="lesson-duration-label">
                            <Clock size={15} />
                            Duration (minutes)
                          </span>

                          <input
                            type="number"
                            min="0"
                            max="10000"
                            value={lesson.duration}
                            onChange={(event) =>
                              updateLesson(
                                index,
                                "duration",
                                event.target.value
                              )
                            }
                          />
                        </label>

                      </article>
                    ))}

                  </div>
                )}

              </section>

              {/* Form Actions */}
              <div className="admin-form-actions">

                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Course and Lessons"
                      : "Create Course"}
                </button>

              </div>

            </form>
          </section>
        )}

        {/* Existing Courses */}
        <section className="admin-course-section">

          <div className="admin-list-heading">
            <div>
              <h2>All Courses</h2>
              <p>Manage your existing learning content.</p>
            </div>

            <button
              className="admin-refresh-button"
              onClick={fetchCourses}
              type="button"
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="admin-empty-state">Loading courses...</p>
          ) : courses.length === 0 ? (
            <div className="admin-empty-state">
              <BookOpen size={35} />
              <h3>No courses yet</h3>
              <p>Create your first EduVN course.</p>
            </div>
          ) : (
            <div className="admin-course-list">

              {courses.map((course) => (
                <article
                  className="admin-course-item"
                  key={course._id}
                >

                  <div className="admin-course-icon">
                    <BookOpen size={24} />
                  </div>

                  <div className="admin-course-details">
                    <h3>{course.title}</h3>

                    <p>
                      {course.category} · {course.level}
                    </p>

                    <small>
                      <BookOpen size={13} />
                      {" "}{course.lessons?.length || 0} lessons
                    </small>
                  </div>

                  <span
                    className={`admin-status ${
                      course.published ? "published" : "draft"
                    }`}
                  >
                    {course.published ? "Published" : "Draft"}
                  </span>

                  <div className="admin-course-actions">

                    <button
                      type="button"
                      onClick={() => openEditForm(course)}
                      aria-label={`Edit ${course.title}`}
                      title="Edit course and lessons"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="admin-delete-button"
                      onClick={() => handleDelete(course)}
                      aria-label={`Delete ${course.title}`}
                      title="Delete course"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default AdminCourses;
