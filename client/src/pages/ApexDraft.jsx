import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dummyResumeData } from '../assets/assets'
import { ArrowLeft, Briefcase, ChevronLeft, ChevronRight, DownloadCloud, EyeOff, Eye, FileText, Folder, GraduationCap, Share2, Sparkles, User } from 'lucide-react'
import PersonalInfoForm from '../components/PersonalInfoForm'
import ResumePreview from '../components/ResumePreview'
import TemplateSelector from '../components/TemplateSelector'
import ColorPicker from '../components/ColorPicker'
import ProfessionalSummaryForm from '../components/ProfessionalSummaryForm'
import ExperienceForm from '../components/ExperienceForm'
import EducationForm from '../components/EducationForm'
import ProjectForm from '../components/ProjectForm'
import SkillsForm from '../components/SkillsForm'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import api from '../configs/api'


const ApexDraft = () => {
  const { resumeId } = useParams()
  const {token} = useSelector(state => state.auth)
  const [resumeData, setResumeData] = useState({
    _id: '',
    title: '',
    personal_info: {},
    professional_summary: "",
    experience: [],
    education: [],
    project: [],
    skills: [],
    template: "classic",
    accent_color: "#3B82F6",
    public: false,
  })

  const loadExistingResume = async () => {
    if (!resumeId || !token) return;
    
    try{
     const {data}= await api.get('/api/resumes/get/' + resumeId, {headers: {Authorization: token}})
     if(data.resume){
      setResumeData(data.resume)
      document.title = data.resume.title;
     }
    }catch(error) {
      console.log(error.message)
      toast.error("Failed to load resume")
    }
  }
  
  const [activeSectionIndex, setActiveSectionIndex] = useState(0)
  const [removeBackground, setRemoveBackground] = useState(false)

  const sections = [
    { id: "personal", name: "Personal Info", icon: User },
    { id: "summary", name: "Summary", icon: FileText },
    { id: "experience", name: "Experience", icon: Briefcase },
    { id: "education", name: "Education", icon: GraduationCap },
    { id: "projects", name: "Projects", icon: Folder },
    { id: "skills", name: "Skills", icon: Sparkles },
  ]
  
  const activeSection = sections[activeSectionIndex]

  useEffect(() => {
    loadExistingResume()
  }, [resumeId, token])

  const changeResumeVisibility = async () => {
    try{
         const formData = new FormData()
         formData.append("resumeId", resumeId)
         formData.append("resumeData", JSON.stringify({public: !resumeData.public}))
         const {data}= await api.put('/api/resumes/update', formData,{headers: {Authorization: token}})

         setResumeData({...resumeData, public: !resumeData.public})
         toast.success(data.message)
    }catch (error){
      console.error("Error saving resume:",error)
      toast.error(error.response?.data?.message || "Failed to update visibility")
    }
  }

  const handleShare = () => {
    const frontendUrl = window.location.href.split('/app/')[0];
    const resumeUrl = frontendUrl + '/view/' + resumeId;

    if(navigator.share){
      navigator.share({url: resumeUrl, text: "My Resume"})
    } else {
      alert('Share not supported on this browser.')
    }
  }

  const downloadResume = () => {
    window.print();
  }

  const saveResume = async () => {
    try {
      // Add validation
      if (!resumeId) {
        toast.error("Resume ID is missing");
        return;
      }

      if (!token) {
        toast.error("Authentication token is missing");
        return;
      }

      let updatedResumeData = structuredClone(resumeData)
      
      // Remove fields that shouldn't be sent to backend
      delete updatedResumeData._id;
      delete updatedResumeData.__v;
      
      // Check if personal_info exists before accessing image
      if (updatedResumeData.personal_info && typeof resumeData.personal_info.image === 'object') {
        delete updatedResumeData.personal_info.image
      }
      
      const formData = new FormData();
      formData.append("resumeId", resumeId)
      formData.append('resumeData', JSON.stringify(updatedResumeData))
      
      if (removeBackground) {
        formData.append("removeBackground", "yes");
      }
      
      if (resumeData.personal_info?.image && typeof resumeData.personal_info.image === 'object') {
        formData.append("image", resumeData.personal_info.image)
      }

      console.log('Sending resumeData:', updatedResumeData)

      const {data} = await api.put('/api/resumes/update', formData, {
        headers: {Authorization: token}
      })
      
      setResumeData(data.resume)
      toast.success(data.message)
    } catch(error) {
      console.error("Full error:", error)
      console.error("Error response:", error.response)
      console.error("Error data:", error.response?.data)
      toast.error(error.response?.data?.message || error.message || "Failed to save resume")
    } 
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      <div className='max-w-7xl mx-auto px-4 pb-12'>
        {/* Back to Dashboard - Enhanced */}
        <div className='mb-6 pt-6'>
          <Link 
            to={'/app'} 
            className='group inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-blue-600 transition-all duration-200'
          >
            <div className="p-1 rounded-lg bg-white/80 backdrop-blur-sm shadow-sm group-hover:shadow-md group-hover:bg-blue-50 transition-all duration-200">
              <ArrowLeft className="size-4" />
            </div>
            Back to Dashboard
          </Link>
        </div>

        <div className='grid lg:grid-cols-12 gap-8'>
          {/* Left Panel - Modern Form Card */}
          <div className='relative lg:col-span-5'>
            <div className='bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/50 overflow-hidden hover:shadow-2xl transition-shadow duration-300'>
              {/* Gradient Progress Bar */}
              <div className="relative h-1 bg-gradient-to-r from-gray-100 to-gray-200">
                <div 
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-500 ease-out shadow-lg"
                  style={{ width: `${(activeSectionIndex / (sections.length - 1)) * 100}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md animate-pulse"></div>
                </div>
              </div>

              <div className='p-8'>
                {/* Section Navigation Header */}
                <div className="mb-8">
                  {/* Active Section Title */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                      <activeSection.icon className="size-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                        {activeSection.name}
                      </h2>
                      <p className="text-sm text-gray-500 mt-0.5">
                        Step {activeSectionIndex + 1} of {sections.length}
                      </p>
                    </div>
                  </div>

                  {/* Section Pills */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {sections.map((section, idx) => (
                      <button
                        key={section.id}
                        onClick={() => setActiveSectionIndex(idx)}
                        className={`
                          flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300
                          ${idx === activeSectionIndex 
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg scale-105' 
                            : idx < activeSectionIndex
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }
                        `}
                      >
                        <section.icon className="size-3" />
                        {section.name}
                      </button>
                    ))}
                  </div>

                  {/* Tools Bar */}
                  <div className='flex items-center justify-between gap-3 pb-6 border-b border-gray-200'>
                    <div className='flex items-center gap-2'>
                      <TemplateSelector 
                        selectedTemplate={resumeData.template} 
                        onChange={(template) => setResumeData(prev => ({...prev, template}))}
                      />
                      <ColorPicker 
                        selectedColor={resumeData.accent_color}
                        onChange={(color) => setResumeData(prev => ({...prev, accent_color: color}))} 
                      />
                    </div>
                    
                    <div className='flex items-center gap-2'>
                      {activeSectionIndex !== 0 && (
                        <button 
                          onClick={() => setActiveSectionIndex((prevIndex) => Math.max(prevIndex - 1, 0))} 
                          className='group flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-gray-700 bg-gray-50 hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-50 border border-gray-200 hover:border-gray-300 transition-all duration-200 hover:shadow-md active:scale-95'
                        >
                          <ChevronLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" /> 
                          Previous
                        </button>
                      )}
                      <button 
                        onClick={() => setActiveSectionIndex((prevIndex) => Math.min(prevIndex + 1, sections.length - 1))} 
                        className={`group flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95 ${
                          activeSectionIndex === sections.length - 1 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
                        }`}
                        disabled={activeSectionIndex === sections.length - 1}
                      >
                        Next 
                        <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" /> 
                      </button>
                    </div>
                  </div>
                </div>

                {/* Form Content with Smooth Transition */}
                <div className='animate-fadeIn'>
                  {activeSection.id === 'personal' && (
                    <PersonalInfoForm 
                      data={resumeData.personal_info} 
                      onChange={(data) => setResumeData(prev => ({...prev, personal_info: data}))} 
                      removeBackground={removeBackground} 
                      setRemoveBackground={setRemoveBackground} 
                    />
                  )}
                  {activeSection.id === 'summary' && (
                    <ProfessionalSummaryForm 
                      data={resumeData.professional_summary} 
                      onChange={(data) => setResumeData(prev => ({...prev, professional_summary: data}))} 
                      setResumeData={setResumeData}
                    />
                  )}

                  {activeSection.id === 'experience' && (
                    <ExperienceForm 
                      data={resumeData.experience} 
                      onChange={(data) => setResumeData(prev => ({...prev, experience: data}))} 
                    />
                  )}

                   {activeSection.id === 'education' && (
                    <EducationForm 
                      data={resumeData.education} 
                      onChange={(data) => setResumeData(prev => ({...prev, education: data}))} 
                    />
                  )}

                   {activeSection.id === 'projects' && (
                    <ProjectForm 
                      data={resumeData.project} 
                      onChange={(data) => setResumeData(prev => ({...prev, project: data}))} 
                    />
                  )}
                  
                   {activeSection.id === 'skills' && (
                    <SkillsForm 
                      data={resumeData.skills} 
                      onChange={(data) => setResumeData(prev => ({...prev, skills: data}))} 
                    />
                  )}
                  
                </div>

                <button onClick={()=>{toast.promise(saveResume(), {loading: 'Saving...', success: 'Saved!', error: 'Failed to save'})}} className='bg-gradient-to-br from-green-100 to-green-200 ring-1 ring-green-300 text-green-600 hover:ring-green-400 transition-all rounded-md px-6 py-2 mt-6 text-sm font-medium'>
                  Save Changes
                </button>

              </div>
            </div>
          </div>

          {/* Right Panel - Modern Preview */}
          <div className='lg:col-span-7 max-lg:mt-8'>
            <div className="relative w-full">
              {/* Action Buttons - Moved to Top Right */}
              <div className='absolute -top-14 right-0 flex items-center gap-2 z-10'>
                {resumeData.public && (
                  <button 
                    onClick={handleShare} 
                    className='flex items-center gap-2 px-4 py-2 text-xs font-medium bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-lg ring-1 ring-blue-300 hover:ring-2 hover:ring-blue-400 transition-all shadow-sm hover:shadow-md active:scale-95'
                  >
                    <Share2 className='size-4'/>
                    Share
                  </button>
                )}
                <button 
                  onClick={changeResumeVisibility} 
                  className='flex items-center gap-2 px-4 py-2 text-xs font-medium bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600 ring-1 ring-purple-300 rounded-lg hover:ring-2 hover:ring-purple-400 transition-all shadow-sm hover:shadow-md active:scale-95'
                >
                  {resumeData.public ? <Eye className="size-4"/> : <EyeOff className="size-4"/>}
                  {resumeData.public ? 'Public' : 'Private'}
                </button>
                <button 
                  onClick={downloadResume} 
                  className='flex items-center gap-2 px-4 py-2 text-xs font-medium bg-gradient-to-br from-green-100 to-green-200 text-green-600 rounded-lg ring-1 ring-green-300 hover:ring-2 hover:ring-green-400 transition-all shadow-sm hover:shadow-md active:scale-95'
                >
                  <DownloadCloud className='size-4'/> 
                  Download
                </button>
              </div>

              {/* Preview Container with Enhanced Shadow */}
              <div className="rounded-2xl shadow-2xl overflow-hidden border border-gray-200 bg-white hover:shadow-3xl transition-shadow duration-300">
                <ResumePreview 
                  data={resumeData} 
                  template={resumeData.template}
                  accentColor={resumeData.accent_color}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}

export default ApexDraft