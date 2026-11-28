
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";

function Certificates({ publicView = false }) {
  const { certificateId } = useParams();
  const navigate = useNavigate();

  const [certificates, setCertificates] = useState([]);
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCertificates() {
      try {
        setLoading(true);
        setError("");

        if (publicView) {
          const response = await api.get(
            `/certificates/verify/${certificateId}`
          );

          if (active) {
            setCertificate(response.data.certificate);
          }
        } else {
          const response = await api.get("/certificates/my");
          const records = response.data.certificates || [];

          if (!active) return;

          setCertificates(records);

          if (certificateId) {
            const selected = records.find(
              (item) => item.certificateId === certificateId
            );

            if (!selected) {
              setError("Certificate not found in your account.");
            } else {
              setCertificate(selected);
            }
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load certificate information."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCertificates();

    return () => {
      active = false;
    };
  }, [certificateId, publicView]);

  function handlePrint() {
    window.print();
  }

  if (loading) {
    return (
      <main className="certificate-page">
        <div className="certificate-loading">
          Loading certificates...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="certificate-page">
        <Link
          to={publicView ? "/" : "/certificates"}
          className="certificate-back-link"
        >
          <ArrowLeft size={17} />
          {publicView ? "Back to EduVN" : "Back to Certificates"}
        </Link>

        <div className="certificate-error" role="alert">
          <ShieldCheck size={32} />
          <h2>Certificate Unavailable</h2>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  // Certificate collection
  if (!certificateId && !publicView) {
    return (
      <main className="certificate-page">
        <header className="certificate-header">
          <Link to="/dashboard" className="certificate-back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="certificate-brand">
            <GraduationCap size={25} />
            <strong>EduVN</strong>
          </div>
        </header>

        <section className="certificate-center-hero">
          <div className="certificate-center-icon">
            <Award size={38} />
          </div>

          <p>YOUR ACHIEVEMENTS</p>
          <h1>My Certificates</h1>
          <span>
            Your completed courses and earned certificates.
          </span>
        </section>

        {certificates.length === 0 ? (
          <section className="certificate-empty">
            <Award size={48} />
            <h2>No certificates yet</h2>
            <p>
              Complete a course to earn your first EduVN certificate.
            </p>
            <Link to="/dashboard" className="certificate-primary-button">
              Explore Courses
            </Link>
          </section>
        ) : (
          <section className="certificate-grid">
            {certificates.map((item) => (
              <article
                className="certificate-list-card"
                key={item._id}
              >
                <div className="certificate-list-icon">
                  <Award size={30} />
                </div>

                <h2>{item.courseTitle}</h2>
                <p>Completed by {item.studentName}</p>

                <small>
                  Issued:{" "}
                  {new Date(item.issuedAt).toLocaleDateString("en-IN")}
                </small>

                <Link
                  to={`/certificates/${item.certificateId}`}
                  className="certificate-primary-button"
                >
                  View Certificate
                </Link>
              </article>
            ))}
          </section>
        )}
      </main>
    );
  }

  // Individual certificate or public verification
  return (
    <main className="certificate-page certificate-detail-page">
      <header className="certificate-header no-print">
        <Link
          to={publicView ? "/" : "/certificates"}
          className="certificate-back-link"
        >
          <ArrowLeft size={17} />
          {publicView ? "EduVN Home" : "My Certificates"}
        </Link>

        <div className="certificate-brand">
          <GraduationCap size={25} />
          <strong>EduVN</strong>
        </div>
      </header>

      {publicView && (
        <div className="verification-status no-print">
          <CheckCircle2 size={20} />
          Certificate verified successfully
        </div>
      )}

      <section className="certificate-paper" id="certificate-paper">
        <div className="certificate-paper-inner">
          <div className="certificate-top-brand">
            <GraduationCap size={38} />
            <span>EduVN</span>
          </div>

          <p className="certificate-eyebrow">
            CERTIFICATE OF COMPLETION
          </p>

          <h1>Certificate</h1>
          <h2>of Achievement</h2>

          <p className="certificate-presented">
            This certificate is proudly presented to
          </p>

          <div className="certificate-student-name">
            {certificate.studentName}
          </div>

          <p className="certificate-description">
            For successfully completing the course
          </p>

          <div className="certificate-course-title">
            {certificate.courseTitle}
          </div>

          <p className="certificate-description">
            demonstrating dedication and commitment to learning.
          </p>

          <div className="certificate-bottom">
            <div className="certificate-date">
              <strong>
                {new Date(certificate.issuedAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )}
              </strong>
              <span>DATE OF COMPLETION</span>
            </div>

            <div className="certificate-seal">
              <Award size={39} />
              <span>VERIFIED</span>
            </div>

            <div className="certificate-signature">
              <strong>EduVN</strong>
              <span>LEARNING PLATFORM</span>
            </div>
          </div>

          <div className="certificate-id">
            Certificate ID: {certificate.certificateId}
          </div>

          <div className="certificate-verification-url">
            Verify at: /verify/{certificate.certificateId}
          </div>
        </div>
      </section>

      <div className="certificate-actions no-print">
        <button
          type="button"
          onClick={handlePrint}
          className="certificate-primary-button"
        >
          <Download size={18} />
          Download / Print PDF
        </button>

        {!publicView && (
          <Link
            to={`/verify/${certificate.certificateId}`}
            className="certificate-secondary-button"
          >
            <ShieldCheck size={18} />
            Public Verification
          </Link>
        )}
      </div>

      <p className="certificate-footer-note no-print">
        Use your unique certificate ID to verify the authenticity of this
        certificate.
      </p>
    </main>
  );
}

export default Certificates;
