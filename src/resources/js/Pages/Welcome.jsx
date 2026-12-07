import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import Hero from '@/Components/public/sections/Hero';
import TreatmentExplorer from '@/Components/public/sections/TreatmentExplorer';
import AboutSection from '@/Components/public/sections/AboutSection';
import GallerySection from '@/Components/public/sections/GallerySection';
import TrustSection from '@/Components/public/sections/TrustSection';
import PatientJourney from '@/Components/public/sections/PatientJourney';
import SafetySection from '@/Components/public/sections/SafetySection';
import Testimonials from '@/Components/public/sections/Testimonials';
import EducationPreview from '@/Components/public/sections/EducationPreview';
import FaqSection from '@/Components/public/sections/FaqSection';
import LocationSection from '@/Components/public/sections/LocationSection';
import FinalCTA from '@/Components/public/sections/FinalCTA';
import { useSitio } from '@/data/site';

/** Componente de cada sección del CMS; el orden lo da config/sitio.php. */
const secciones = {
    hero: Hero,
    treatments: TreatmentExplorer,
    about: AboutSection,
    gallery: GallerySection,
    trust: TrustSection,
    journey: PatientJourney,
    safety: SafetySection,
    testimonials: Testimonials,
    education: EducationPreview,
    faq: FaqSection,
    contact: LocationSection,
    cta: FinalCTA,
};

export default function Welcome({ auth, contenido }) {
    const sitio = useSitio();

    // Datos estructurados para SEO (clínica médico-estética). Las meta de Google y
    // de WhatsApp van en app.blade.php, que las ve el robot sin ejecutar JS.
    const clinica = {
        '@context': 'https://schema.org',
        '@type': 'MedicalClinic',
        name: sitio.name,
        description: sitio.seoDescription,
        medicalSpecialty: 'Dermatology',
        sameAs: [sitio.instagram, sitio.facebook, sitio.tiktok].filter(Boolean),
        telephone: `+${sitio.whatsappNumber}`,
        areaServed: sitio.locations
            .filter((l) => l.active)
            .map((l) => ({ '@type': 'City', name: `${l.city}, ${l.country}` })),
    };

    return (
        <PublicLayout auth={auth}>
            <Head title={sitio.role} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clinica) }} />

            {Object.entries(contenido).map(([clave, data]) => {
                const Seccion = secciones[clave];
                return Seccion && data.visible !== false ? <Seccion key={clave} data={data} /> : null;
            })}
        </PublicLayout>
    );
}
