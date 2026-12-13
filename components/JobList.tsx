import { MapPin, Briefcase, Clock, Mail } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import type { Job, ApiListResponse } from "@/lib/api/types";
import type { Locale } from "@/lib/i18n/routing";

/**
 * Kariyer pozisyonları: başlık, konum, bölüm, deneyim, aranan yetkinlikler.
 * Başvuru formu yoktur; başvuru e-posta ile yapılır.
 *
 * İlanlar `/api/v1/jobs` uç noktasından çözülen dile göre çekilir;
 * yalnızca aktif ilanlar döner. İstek başına tekilleştirme `apiGet`
 * (React `cache`) ve `next.revalidate` ile sağlanır.
 */
export default async function JobList({
  locale,
  labels,
}: {
  locale: Locale;
  labels: {
    location: string;
    department: string;
    experience: string;
    skills: string;
    apply: string;
    applySubject: (position: string) => string;
    applyNote: string;
    empty: string;
  };
}) {
  let jobs: Job[] = [];
  try {
    const response = await apiGet<ApiListResponse<Job>>("/jobs", {
      query: { locale, per_page: 100 },
    });
    jobs = response.data ?? [];
  } catch {
    // Backend erişilemezse boş liste ile devam
  }

  if (!jobs.length) {
    return <p className="section-desc">{labels.empty}</p>;
  }

  return (
    <div className="job-list">
      {jobs.map((job, index) => (
        <article className="job-item reveal" data-reveal="up" key={job.slug}>
          <div className="job-item__head">
            <h3>{job.title}</h3>
            <p className="job-item__meta">
              <span>
                <MapPin size={15} aria-hidden="true" /> {job.location}
              </span>
              <span>
                <Briefcase size={15} aria-hidden="true" />{" "}
                {job.department}
              </span>
              <span>
                <Clock size={15} aria-hidden="true" /> {job.experience}
              </span>
              <span>{job.type}</span>
            </p>
          </div>
          <div className="job-item__body">
            <h4 className="job-item__skills-title">{labels.skills}</h4>
            <ul className="job-item__skills">
              {job.skills.map((skill, skillIndex) => (
                <li key={`${index}-${skillIndex}`}>{skill}</li>
              ))}
            </ul>
            <a
              className="btn btn-sm btn-primary"
              href={`mailto:bilgi@mirais.com.tr?subject=${encodeURIComponent(
                labels.applySubject(job.title),
              )}&body=${encodeURIComponent(labels.applyNote)}`}
            >
              <Mail size={15} aria-hidden="true" /> {labels.apply}
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}