import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { dummyResumeData } from '../assets/assets'
import { Loader, ArrowLeft } from 'lucide-react'
import ResumePreview from '../components/ResumePreview'

const Preview = () => {
  const { resumeId } = useParams()
  const [isLoading, setIsLoading] = useState(true)
  const [resumeData, setResumeData] = useState(null)

  const loadResume = async () => {
    const foundResume = dummyResumeData.find(resume => resume._id === resumeId)
    setResumeData(foundResume || null)
    setIsLoading(false)
  }

  useEffect(() => {
    loadResume()
  }, [])

  return resumeData ? (
    <div className='bg-slate-100 min-h-screen'>
      <div className='max-w-3xl mx-auto py-10 px-4'>
        <ResumePreview 
          data={resumeData} 
          template={resumeData.template} 
          accentColor={resumeData.accent_color}
          classes='py-4 bg-white'
        />
      </div>
    </div>
  ) : (
    <div className='min-h-screen bg-slate-100 flex items-center justify-center'>
      {isLoading ? (
        <div className='flex flex-col items-center gap-4'>
          <Loader className='size-12 text-blue-500 animate-spin'/>
          <p className='text-slate-600 font-medium'>Loading resume...</p>
        </div>
      ) : (
        <div className='text-center px-4'>
          <p className='text-4xl md:text-6xl text-slate-400 font-medium mb-6'>
            Resume not found
          </p>
          <a 
            href="/" 
            className='inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white rounded-full px-6 py-2.5 ring-1 ring-green-400 ring-offset-2 transition-all hover:shadow-lg active:scale-95'
          >
            <ArrowLeft className='size-4'/>
            Go to home page
          </a>
        </div>
      )}
    </div>
  )
}

export default Preview