'use client'

import { useState } from 'react'
import type { CV, Profile } from '@/lib/types/database'

export default function CVExporter({
  cv,
  cvSections,
  userProfile,
}: {
  cv: CV
  cvSections: any[]
  userProfile: Profile | null
}) {
  const [selectedFormat, setSelectedFormat] = useState<'text' | 'markdown' | 'html'>('text')
  const [copied, setCopied] = useState(false)

  const summarySections = cvSections.filter(s => s.section_type === 'summary')
  const experienceSections = cvSections.filter(s => s.section_type === 'experience')
  const educationSections = cvSections.filter(s => s.section_type === 'education')
  const skillSections = cvSections.filter(s => s.section_type === 'skill')

  function generateTextCV(): string {
    let text = ''

    // Header
    text += `${userProfile?.full_name || 'Your Name'}\n`
    text += `${userProfile?.email || 'your.email@example.com'}\n`
    if (userProfile?.phone) text += `${userProfile.phone}\n`
    if (userProfile?.location) text += `${userProfile.location}\n`
    if (userProfile?.linkedin_url) text += `LinkedIn: ${userProfile.linkedin_url}\n`
    if (userProfile?.github_url) text += `GitHub: ${userProfile.github_url}\n`
    text += '\n'

    // Summary
    if (summarySections.length > 0) {
      text += 'PROFESSIONAL SUMMARY\n'
      text += '='.repeat(50) + '\n'
      text += `${summarySections[0].custom_content}\n\n`
    }

    // Experience
    if (experienceSections.length > 0) {
      text += 'WORK EXPERIENCE\n'
      text += '='.repeat(50) + '\n'
      experienceSections.forEach(section => {
        const exp = section.work_experiences
        if (exp) {
          text += `${section.custom_title || exp.position_title}\n`
          text += `${exp.company_name} | ${exp.location || 'Remote'}\n`
          text += `${new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${exp.is_current ? 'Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}\n\n`
          if (section.custom_content) {
            text += `${section.custom_content}\n\n`
          }
        }
      })
    }

    // Education
    if (educationSections.length > 0) {
      text += 'EDUCATION\n'
      text += '='.repeat(50) + '\n'
      educationSections.forEach(section => {
        const edu = section.education
        if (edu) {
          text += `${edu.degree}`
          if (edu.field_of_study) text += ` in ${edu.field_of_study}`
          text += '\n'
          text += `${edu.institution_name}`
          if (edu.location) text += ` | ${edu.location}`
          text += '\n'
          text += `${new Date(edu.start_date).getFullYear()} - ${edu.is_current ? 'Present' : new Date(edu.end_date).getFullYear()}\n`
          if (section.custom_content) text += `${section.custom_content}\n`
          text += '\n'
        }
      })
    }

    // Skills
    if (skillSections.length > 0) {
      text += 'SKILLS\n'
      text += '='.repeat(50) + '\n'
      skillSections.forEach(section => {
        text += `${section.custom_title}:\n`
        const skills = section.custom_data?.skills || []
        text += skills.join(', ') + '\n\n'
      })
    }

    return text
  }

  function generateMarkdownCV(): string {
    let md = ''

    // Header
    md += `# ${userProfile?.full_name || 'Your Name'}\n\n`
    md += `**Email:** ${userProfile?.email || 'your.email@example.com'}  \n`
    if (userProfile?.phone) md += `**Phone:** ${userProfile.phone}  \n`
    if (userProfile?.location) md += `**Location:** ${userProfile.location}  \n`
    if (userProfile?.linkedin_url) md += `**LinkedIn:** ${userProfile.linkedin_url}  \n`
    if (userProfile?.github_url) md += `**GitHub:** ${userProfile.github_url}  \n`
    md += '\n---\n\n'

    // Summary
    if (summarySections.length > 0) {
      md += '## Professional Summary\n\n'
      md += `${summarySections[0].custom_content}\n\n`
    }

    // Experience
    if (experienceSections.length > 0) {
      md += '## Work Experience\n\n'
      experienceSections.forEach(section => {
        const exp = section.work_experiences
        if (exp) {
          md += `### ${section.custom_title || exp.position_title}\n`
          md += `**${exp.company_name}** | ${exp.location || 'Remote'}  \n`
          md += `*${new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${exp.is_current ? 'Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}*\n\n`
          if (section.custom_content) {
            md += `${section.custom_content}\n\n`
          }
        }
      })
    }

    // Education
    if (educationSections.length > 0) {
      md += '## Education\n\n'
      educationSections.forEach(section => {
        const edu = section.education
        if (edu) {
          md += `### ${edu.degree}`
          if (edu.field_of_study) md += ` in ${edu.field_of_study}`
          md += '\n'
          md += `**${edu.institution_name}**`
          if (edu.location) md += ` | ${edu.location}`
          md += '  \n'
          md += `*${new Date(edu.start_date).getFullYear()} - ${edu.is_current ? 'Present' : new Date(edu.end_date).getFullYear()}*\n\n`
          if (section.custom_content) md += `${section.custom_content}\n\n`
        }
      })
    }

    // Skills
    if (skillSections.length > 0) {
      md += '## Skills\n\n'
      skillSections.forEach(section => {
        md += `**${section.custom_title}:** `
        const skills = section.custom_data?.skills || []
        md += skills.join(', ') + '\n\n'
      })
    }

    return md
  }

  function generateHTMLCV(): string {
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${cv.name}</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; color: #333; }
        h1 { color: #2c3e50; border-bottom: 3px solid #3498db; padding-bottom: 10px; margin-bottom: 10px; }
        h2 { color: #2c3e50; border-bottom: 2px solid #ecf0f1; padding-bottom: 5px; margin-top: 30px; }
        h3 { color: #34495e; margin-bottom: 5px; }
        .header { margin-bottom: 30px; }
        .contact-info { color: #7f8c8d; font-size: 14px; margin-bottom: 5px; }
        .experience-item, .education-item { margin-bottom: 25px; }
        .meta { color: #7f8c8d; font-size: 14px; font-style: italic; margin-bottom: 10px; }
        .skills { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 15px; }
        .skill-tag { background: #3498db; color: white; padding: 5px 12px; border-radius: 4px; font-size: 13px; }
        .skill-category { font-weight: 600; margin-top: 15px; }
        @media print { body { margin: 0; padding: 20px; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>${userProfile?.full_name || 'Your Name'}</h1>
        <div class="contact-info">${userProfile?.email || 'your.email@example.com'}</div>
        ${userProfile?.phone ? `<div class="contact-info">${userProfile.phone}</div>` : ''}
        ${userProfile?.location ? `<div class="contact-info">${userProfile.location}</div>` : ''}
        ${userProfile?.linkedin_url ? `<div class="contact-info">LinkedIn: ${userProfile.linkedin_url}</div>` : ''}
        ${userProfile?.github_url ? `<div class="contact-info">GitHub: ${userProfile.github_url}</div>` : ''}
    </div>\n`

    // Summary
    if (summarySections.length > 0) {
      html += `    <h2>Professional Summary</h2>
    <p>${summarySections[0].custom_content}</p>\n\n`
    }

    // Experience
    if (experienceSections.length > 0) {
      html += `    <h2>Work Experience</h2>\n`
      experienceSections.forEach(section => {
        const exp = section.work_experiences
        if (exp) {
          html += `    <div class="experience-item">
        <h3>${section.custom_title || exp.position_title}</h3>
        <div class="meta">${exp.company_name} | ${exp.location || 'Remote'} | ${new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${exp.is_current ? 'Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</div>
        ${section.custom_content ? `<p>${section.custom_content.replace(/\n/g, '<br>')}</p>` : ''}
    </div>\n`
        }
      })
    }

    // Education
    if (educationSections.length > 0) {
      html += `    <h2>Education</h2>\n`
      educationSections.forEach(section => {
        const edu = section.education
        if (edu) {
          html += `    <div class="education-item">
        <h3>${edu.degree}${edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</h3>
        <div class="meta">${edu.institution_name}${edu.location ? ` | ${edu.location}` : ''} | ${new Date(edu.start_date).getFullYear()} - ${edu.is_current ? 'Present' : new Date(edu.end_date).getFullYear()}</div>
        ${section.custom_content ? `<p>${section.custom_content}</p>` : ''}
    </div>\n`
        }
      })
    }

    // Skills
    if (skillSections.length > 0) {
      html += `    <h2>Skills</h2>\n`
      skillSections.forEach(section => {
        html += `    <div class="skill-category">${section.custom_title}</div>
    <div class="skills">\n`
        const skills = section.custom_data?.skills || []
        skills.forEach((skill: string) => {
          html += `        <span class="skill-tag">${skill}</span>\n`
        })
        html += `    </div>\n`
      })
    }

    html += `</body>
</html>`

    return html
  }

  function getContent(): string {
    switch (selectedFormat) {
      case 'text':
        return generateTextCV()
      case 'markdown':
        return generateMarkdownCV()
      case 'html':
        return generateHTMLCV()
      default:
        return ''
    }
  }

  async function handleCopy() {
    const content = getContent()
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      alert('Failed to copy to clipboard')
    }
  }

  function handleDownload() {
    const content = getContent()
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const extension = selectedFormat === 'html' ? 'html' : selectedFormat === 'markdown' ? 'md' : 'txt'
    a.download = `${cv.name.replace(/[^a-z0-9]/gi, '_')}.${extension}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Preview */}
      <div className="lg:col-span-2">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Preview</h2>
          </div>
          <div className="px-6 py-4">
            {selectedFormat === 'html' ? (
              <div dangerouslySetInnerHTML={{ __html: getContent() }} />
            ) : (
              <pre className="whitespace-pre-wrap text-sm font-mono bg-gray-50 p-4 rounded border border-gray-200 max-h-[600px] overflow-y-auto">
                {getContent()}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">Export Format</h3>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="radio"
                checked={selectedFormat === 'text'}
                onChange={() => setSelectedFormat('text')}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                Plain Text (.txt)
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                checked={selectedFormat === 'markdown'}
                onChange={() => setSelectedFormat('markdown')}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                Markdown (.md)
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                checked={selectedFormat === 'html'}
                onChange={() => setSelectedFormat('html')}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                HTML (.html)
              </span>
            </label>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">Actions</h3>
          <div className="space-y-3">
            <button
              onClick={handleCopy}
              className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              {copied ? (
                <>
                  <svg className="w-5 h-5 mr-2 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy to Clipboard
                </>
              )}
            </button>
            <button
              onClick={handleDownload}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download File
            </button>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-green-900 mb-2">Next Steps</h4>
          <ul className="text-xs text-green-800 space-y-1">
            <li>• Copy & paste into Google Docs/Word for final formatting</li>
            <li>• HTML can be printed to PDF from your browser</li>
            <li>• Customize further as needed for each application</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
