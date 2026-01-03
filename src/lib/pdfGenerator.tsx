import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
import type { GeneratedResume } from '@/types/resume';

// NOTE: Use built-in PDF fonts for reliability (no remote font fetching)
// Built-in: Helvetica, Times-Roman, Courier

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#1a1a2e',
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#2563eb',
    paddingBottom: 15,
  },
  name: {
    fontSize: 24,
    fontWeight: 700,
    color: '#1a1a2e',
    marginBottom: 5,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  contactItem: {
    fontSize: 9,
    color: '#64748b',
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: '#2563eb',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summary: {
    fontSize: 10,
    lineHeight: 1.5,
    color: '#334155',
  },
  experienceItem: {
    marginBottom: 12,
  },
  experienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  jobTitle: {
    fontSize: 11,
    fontWeight: 600,
    color: '#1a1a2e',
  },
  dateRange: {
    fontSize: 9,
    color: '#64748b',
  },
  company: {
    fontSize: 10,
    color: '#475569',
    marginBottom: 4,
  },
  bulletList: {
    paddingLeft: 12,
  },
  bullet: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  bulletPoint: {
    width: 4,
    marginRight: 6,
    marginTop: 3,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.4,
    color: '#334155',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skill: {
    fontSize: 9,
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  educationItem: {
    marginBottom: 8,
  },
  degree: {
    fontSize: 10,
    fontWeight: 600,
    color: '#1a1a2e',
  },
  institution: {
    fontSize: 9,
    color: '#475569',
  },
  projectItem: {
    marginBottom: 10,
  },
  projectName: {
    fontSize: 10,
    fontWeight: 600,
    color: '#1a1a2e',
  },
  projectDesc: {
    fontSize: 9,
    color: '#475569',
    marginBottom: 3,
  },
  techStack: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 2,
  },
  tech: {
    fontSize: 8,
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
  },
});

const ResumeDocument = ({ resume }: { resume: GeneratedResume }) => {
  const { resumeData } = resume;
  const { personalInfo, summary, experience = [], education = [], skills = [], projects = [] } = resumeData || {};

  if (!personalInfo) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <Text>Error: Resume data is incomplete</Text>
        </Page>
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{personalInfo.name || 'Name'}</Text>
          <View style={styles.contactRow}>
            {personalInfo.email && <Text style={styles.contactItem}>{personalInfo.email}</Text>}
            {personalInfo.phone && <Text style={styles.contactItem}>• {personalInfo.phone}</Text>}
            {personalInfo.location && <Text style={styles.contactItem}>• {personalInfo.location}</Text>}
            {personalInfo.linkedin && <Text style={styles.contactItem}>• {personalInfo.linkedin}</Text>}
          </View>
        </View>

        {/* Summary */}
        {summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summary}>{summary}</Text>
          </View>
        )}

        {/* Experience */}
        {experience && experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            {experience.map((exp, expIdx) => (
              <View key={exp?.id || expIdx} style={styles.experienceItem}>
                <View style={styles.experienceHeader}>
                  <Text style={styles.jobTitle}>{exp?.title || ''}</Text>
                  <Text style={styles.dateRange}>{exp?.startDate || ''} - {exp?.endDate || ''}</Text>
                </View>
                <Text style={styles.company}>{exp?.company || ''} • {exp?.location || ''}</Text>
                <View style={styles.bulletList}>
                  {(exp?.bullets || []).map((bullet, idx) => (
                    <View key={idx} style={styles.bullet}>
                      <Text style={styles.bulletPoint}>•</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Skills */}
        {skills && skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsContainer}>
              {skills.map((skill, idx) => (
                <Text key={idx} style={styles.skill}>{skill}</Text>
              ))}
            </View>
          </View>
        )}

        {/* Projects */}
        {projects && projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((project, projIdx) => (
              <View key={project?.id || projIdx} style={styles.projectItem}>
                <Text style={styles.projectName}>{project?.name || ''}</Text>
                <Text style={styles.projectDesc}>{project?.description || ''}</Text>
                <View style={styles.bulletList}>
                  {(project?.bullets || []).map((bullet, idx) => (
                    <View key={idx} style={styles.bullet}>
                      <Text style={styles.bulletPoint}>•</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.techStack}>
                  {(project?.technologies || []).map((tech, idx) => (
                    <Text key={idx} style={styles.tech}>{tech}</Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {education && education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map((edu, idx) => (
              <View key={idx} style={styles.educationItem}>
                <Text style={styles.degree}>{edu?.degree || ''} in {edu?.field || ''}</Text>
                <Text style={styles.institution}>{edu?.institution || ''} • {edu?.graduationDate || ''}{edu?.gpa ? ` • GPA: ${edu.gpa}` : ''}</Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

export async function generatePdf(resume: GeneratedResume): Promise<void> {
  const blob = await pdf(<ResumeDocument resume={resume} />).toBlob();
  
  // Create download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${resume.company.replace(/\s+/g, '_')}_${resume.title.replace(/\s+/g, '_')}_Resume.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
