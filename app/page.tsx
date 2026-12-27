'use client'

import { HUD } from '@/components/ui/HUD'
import { LoadingScreen } from '@/components/ui/LoadingScreen'
import { AccessibleContent } from '@/components/ui/AccessibleContent'
import { useWorldProgress } from '@/hooks/useWorldProgress'
import { useDeviceQuality } from '@/hooks/useDeviceQuality'
import { ProfessionalSection } from '@/components/professional/ProfessionalSection'
import { CertificateSection } from '@/components/certificates/CertificateSection'
import { ConnectionSection } from '@/components/connection/ConnectionSection'
import { Broadcast } from '@/components/world/BroadcastStage'
import { ProjectsShowcase } from '@/components/showcase/ProjectsShowcase'
import { Story } from '@/components/ui/Story'

export default function Home() {
  useWorldProgress()
  const quality = useDeviceQuality()
  return (
    <div
      data-quality={quality}
      className="relative min-h-screen bg-[#050608] text-neutral-100 selection:bg-cyan-500 selection:text-black"
    >
      <Broadcast />
      <Story />
      <ProfessionalSection />
      <ProjectsShowcase />
      <CertificateSection />
      <ConnectionSection />
      <HUD />
      <AccessibleContent />
      <LoadingScreen />
    </div>
  )
}
