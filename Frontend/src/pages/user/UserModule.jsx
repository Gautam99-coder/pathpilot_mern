import { apiFetch } from '@/api';
import { useSearchParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import PathPilotLoader from "../../components/shared/PathPilotLoader";
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function ModulePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const title = searchParams.get("title") || "Course";
  const pathId = searchParams.get("pathId");
  const phaseIndex = parseInt(searchParams.get("phaseIndex") || "0");

  const [phaseData, setPhaseData] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(pathId));
  const [completed, setCompleted] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!pathId) return;
    const fetchPath = async () => {
      try {
        const res = await apiFetch(`/api/paths/${pathId}`);
        if (res.ok) {
          const data = await res.json();
          setPhaseData(data.phases?.[phaseIndex]);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchPath();
  }, [pathId, phaseIndex]);

  const handleToggleComplete = async () => {
    if (completed || updating) return;
    setUpdating(true);
    const token = localStorage.getItem('token');
    try {
      const res = await apiFetch(`/api/user/progress/${pathId}/complete-phase`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ phaseId: phaseIndex.toString(), contentHours: 1 })
      });
      if (res.ok) {
        setCompleted(true);
      }
    } catch (err) {
      console.error(err);
    }
    setUpdating(false);
  };

  if (loading) {
    return <PathPilotLoader label="Preparing your learning journey..." />;
  }

  const sectionTitle = phaseData?.title || "Module Section";
  const sectionDesc = phaseData?.description || phaseData?.content || "Review the study materials below.";

  const rawVideo = phaseData?.links?.[0]?.url || phaseData?.videoUrl;
  const videoUrl = rawVideo?.includes("watch?v=")
    ? rawVideo.replace("watch?v=", "embed/")
    : rawVideo?.includes("youtu.be/")
      ? rawVideo.replace("youtu.be/", "www.youtube.com/embed/")
      : rawVideo;

  return (
    <div className="min-h-screen bg-background-light flex flex-col">
      <UserNavbar />
      <main className="w-full max-w-4xl mx-auto flex-1 py-8 px-5 sm:px-8 lg:py-10">
        {/* HEADER */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/workspace/progress/${pathId}`)}
            className="text-sm text-gray-500 hover:text-green-600 mb-3"
          >
            ← Back to Roadmap
          </button>

          <h1 className="text-3xl font-bold text-gray-900">
            {title}
          </h1>

          <p className="text-gray-500 mt-2 font-semibold">
            {sectionTitle}
          </p>
        </div>

        {/* MAIN CARD */}
        <div className="bg-white rounded-3xl shadow-lg p-6 space-y-6">
          <p className="text-gray-600">{sectionDesc}</p>

          {phaseData?.files?.length > 0 && <div className="space-y-3">
          {phaseData.files.map((file, index) => <a
            key={`${file.url}-${index}`}
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-2xl border p-5 transition hover:bg-gray-50"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 text-red-500 flex items-center justify-center rounded-xl text-xl">
                📄
              </div>
              <div>
                <p className="font-semibold">{file.title || 'Study Material (PDF/Docs)'}</p>
                <p className="text-xs text-gray-400">
                  Click to open document
                </p>
              </div>
            </div>

            <span className="text-sm text-green-600 font-semibold">
              Open →
            </span>
          </a>)}
          </div>}

          {videoUrl?.includes('youtube.com/embed/') || videoUrl?.includes('youtube-nocookie.com/embed/') ? <div className="overflow-hidden rounded-2xl border shadow-sm">
            <iframe
              className="w-full h-[300px]"
              src={videoUrl}
              title="video"
              allowFullScreen
            ></iframe>
            <div className="p-4 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Watch the full video to understand concepts
              </p>
              <span className="text-xs bg-green-100 text-green-600 px-3 py-1 rounded-full">
                Video Lesson
              </span>
            </div>
          </div> : rawVideo ? <a href={rawVideo} target="_blank" rel="noreferrer" className="block rounded-xl border p-4 font-semibold text-green-700 underline">Open learning resource ↗</a> : null}

          <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl">
            <div>
              <p className="font-semibold text-gray-800">
                Mark as Completed
              </p>
              <p className="text-xs text-gray-400">
                Tick after finishing content
              </p>
            </div>
            <input
              type="checkbox"
              disabled={completed || updating}
              checked={completed}
              onChange={handleToggleComplete}
              className="w-5 h-5 accent-green-600 cursor-pointer disabled:opacity-50"
            />
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <button
            onClick={() => navigate(`/workspace/progress/${pathId}`)}
            className="px-6 py-3 bg-white border rounded-xl"
          >
            ← Back
          </button>
          <button
            onClick={() => navigate(`/workspace/quiz?title=${encodeURIComponent(title)}&pathId=${pathId}&phaseIndex=${phaseIndex}`)}
            className="px-8 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700"
          >
            Take Quiz →
          </button>
        </div>
      </main>
      <UserFooter />
    </div>
  );
}
