"use client";

import { useState, useEffect } from "react";
import { ChatInterface, FileUpload, AnalysisView, FileCard } from "@/components/AppComponents";
import { CheckCircle, AlertCircle } from "lucide-react";
import { deleteFile } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function Home() {
  const [activeTab, setActiveTab] = useState<'chat' | 'analysis'>('chat');
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  const handleDelete = async () => {
    if (uploadedFile) {
      if (confirm(`Are you sure you want to delete ${uploadedFile}?`)) {
        try {
          await deleteFile(uploadedFile);
          setUploadedFile(null);
        } catch (error) {
          alert("Failed to delete file");
        }
      }
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8 flex flex-col items-center">
      <div className="w-full max-w-5xl">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">AI Research Assistant</h1>
          <p className="text-gray-500 mt-2">Powered by Ollama (Llama 3) & RAG</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Sidebar / Upload Area */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border">
              <h2 className="text-lg font-semibold mb-4">Data Source</h2>
              <FileUpload onUploadSuccess={(file) => setUploadedFile(file)} />

              {uploadedFile && (
                <FileCard filename={uploadedFile} onDelete={handleDelete} />
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border">
              <h2 className="text-lg font-semibold mb-4">Mode</h2>
              <div className="space-y-2">
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${activeTab === 'chat' ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-gray-50'}`}
                >
                  💬 AI Chat (RAG)
                </button>
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${activeTab === 'analysis' ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-gray-50'}`}
                >
                  📊 Data Analysis
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-2">
            {activeTab === 'chat' ? (
              <ChatInterface />
            ) : (
              <div className="bg-white rounded-xl shadow-sm border p-6 min-h-[600px]">
                <h2 className="text-2xl font-bold mb-6">Data Analysis</h2>
                {uploadedFile ? (
                  <AnalysisView filename={uploadedFile} />
                ) : (
                  <div className="text-center py-20 text-gray-500">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Please upload a CSV or Excel file to analyze.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
