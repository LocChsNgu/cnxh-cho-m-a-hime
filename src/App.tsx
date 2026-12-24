import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { StudyProgressProvider } from './hooks/useStudyProgress';
import { ChapterPage } from './pages/ChapterPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/chuong-1" element={<ChapterPage chapterNumber={1} />} />
        <Route path="/chuong-2" element={<ChapterPage chapterNumber={2} />} />
        <Route path="/chuong-3" element={<ChapterPage chapterNumber={3} />} />
        <Route path="/chuong-4" element={<ChapterPage chapterNumber={4} />} />
        <Route path="/chuong-5" element={<ChapterPage chapterNumber={5} />} />
        <Route path="/chuong-6" element={<ChapterPage chapterNumber={6} />} />
        <Route path="/chuong-7" element={<ChapterPage chapterNumber={7} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <StudyProgressProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppRoutes />
      </BrowserRouter>
    </StudyProgressProvider>
  );
}
