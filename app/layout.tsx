import type { Metadata } from 'next';
import './style.css';
import './theme.css';
import './frames.css';
import './light.css';
import './cozy.css';
import './lamp.css';
import SiteWidgets from '../components/SiteWidgets';
export const metadata: Metadata = {title:'Hypego — Minecraft проект',description:'Официальный портал Minecraft-проекта Hypego'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ru"><body>{children}<SiteWidgets/></body></html>}
